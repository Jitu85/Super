const path = require('path');
const fs = require('fs');

// Suppress experimental node:sqlite notices from polluting console output
const origEmitWarning = process.emitWarning;
process.emitWarning = (warning, ...args) => {
  if (typeof warning === 'string' && warning.includes('SQLite is an experimental feature')) return;
  if (warning && warning.message && warning.message.includes('SQLite is an experimental feature')) return;
  return origEmitWarning.call(process, warning, ...args);
};

let pgPool = null;
let sqliteDb = null;
let sqlite3Db = null;
let sqliteType = null; // 'sync' | 'sqlite3'
let isPg = false;

// Determine database engine based on DATABASE_URL
if (process.env.DATABASE_URL) {
  try {
    const { Pool } = require('pg');
    // Ensure SSL is configured properly for cloud PostgreSQL (Render, Neon, Supabase)
    const isLocalhost = process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1');
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isLocalhost ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 3500,
      idleTimeoutMillis: 10000
    });
    isPg = true;
    console.log('✅ PostgreSQL Database connection pool initialized (DATABASE_URL provided)');
  } catch (err) {
    console.error('⚠️ Failed to initialize PostgreSQL pool, falling back to local SQLite:', err.message);
    isPg = false;
  }
}

// Resilient SQLite Initializer
function initSqlite() {
  if (sqliteDb || sqlite3Db) return;
  const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data');
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'talenthunt.db');

  try {
    const { DatabaseSync } = require('node:sqlite');
    sqliteDb = new DatabaseSync(DB_PATH);
    sqliteType = 'sync';
    console.log('✅ SQLite Database connected successfully (node:sqlite):', DB_PATH);
  } catch (err) {
    console.warn('⚠️ Native node:sqlite not available, attempting sqlite3 fallback:', err.message);
    try {
      const sqlite3 = require('sqlite3').verbose();
      sqlite3Db = new sqlite3.Database(DB_PATH);
      sqliteType = 'sqlite3';
      console.log('✅ SQLite Database connected successfully (sqlite3 fallback):', DB_PATH);
    } catch (fallbackErr) {
      console.error('❌ Failed to connect to SQLite with both node:sqlite and sqlite3:', fallbackErr.message);
    }
  }
}

// Initial eager SQLite connect if PostgreSQL is not active
if (!isPg) {
  initSqlite();
}

// Test PostgreSQL connection with strict timeout
async function testPgConnection() {
  if (!pgPool) return false;
  try {
    const client = await Promise.race([
      pgPool.connect(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('PostgreSQL connect timeout (3.5s)')), 3500))
    ]);
    client.release();
    return true;
  } catch (err) {
    console.warn('⚠️ PostgreSQL connection unreachable or timed out (' + err.message + '). Automatically falling back to local SQLite engine.');
    return false;
  }
}

// Helper to convert SQLite '?' parameter placeholders to PostgreSQL '$1, $2, ...'
function formatSql(sql) {
  if (!isPg) return sql;
  let paramIdx = 1;
  return sql.replace(/\?/g, () => `$${paramIdx++}`);
}

// Universal Async Database Adapter supporting both SQLite and PostgreSQL
const dbAdapter = {
  isPg() {
    return isPg;
  },

  async queryAll(sql, params = []) {
    if (isPg) {
      try {
        const res = await pgPool.query(formatSql(sql), params);
        return res.rows;
      } catch (err) {
        console.error('PostgreSQL Error in queryAll:', sql, err);
        throw err;
      }
    } else {
      if (sqliteType === 'sync' && sqliteDb) {
        try {
          const stmt = sqliteDb.prepare(sql);
          return stmt.all(...params);
        } catch (err) {
          console.error('SQLite Error in queryAll:', sql, err);
          throw err;
        }
      } else if (sqliteType === 'sqlite3' && sqlite3Db) {
        return new Promise((resolve, reject) => {
          sqlite3Db.all(sql, params, (err, rows) => {
            if (err) {
              console.error('sqlite3 Error in queryAll:', sql, err);
              return reject(err);
            }
            resolve(rows || []);
          });
        });
      }
      return [];
    }
  },

  async queryOne(sql, params = []) {
    if (isPg) {
      try {
        const res = await pgPool.query(formatSql(sql), params);
        return res.rows[0] || null;
      } catch (err) {
        console.error('PostgreSQL Error in queryOne:', sql, err);
        throw err;
      }
    } else {
      if (sqliteType === 'sync' && sqliteDb) {
        try {
          const stmt = sqliteDb.prepare(sql);
          return stmt.get(...params) || null;
        } catch (err) {
          console.error('SQLite Error in queryOne:', sql, err);
          throw err;
        }
      } else if (sqliteType === 'sqlite3' && sqlite3Db) {
        return new Promise((resolve, reject) => {
          sqlite3Db.get(sql, params, (err, row) => {
            if (err) {
              console.error('sqlite3 Error in queryOne:', sql, err);
              return reject(err);
            }
            resolve(row || null);
          });
        });
      }
      return null;
    }
  },

  async execute(sql, params = []) {
    if (isPg) {
      try {
        let pgSql = formatSql(sql);
        const trimmed = pgSql.trim().toUpperCase();
        // If an INSERT statement does not have RETURNING, automatically append RETURNING id
        const isInsert = trimmed.startsWith('INSERT INTO');
        if (isInsert && !trimmed.includes('RETURNING')) {
          pgSql += ' RETURNING id';
        }

        const res = await pgPool.query(pgSql, params);
        const insertedId = res.rows && res.rows[0] ? res.rows[0].id : 0;
        return {
          changes: res.rowCount || 0,
          lastInsertRowid: insertedId
        };
      } catch (err) {
        console.error('PostgreSQL Error in execute:', sql, err);
        throw err;
      }
    } else {
      if (sqliteType === 'sync' && sqliteDb) {
        try {
          const stmt = sqliteDb.prepare(sql);
          const res = stmt.run(...params);
          return {
            changes: res.changes || 0,
            lastInsertRowid: res.lastInsertRowid || 0
          };
        } catch (err) {
          console.error('SQLite Error in execute:', sql, err);
          throw err;
        }
      } else if (sqliteType === 'sqlite3' && sqlite3Db) {
        return new Promise((resolve, reject) => {
          sqlite3Db.run(sql, params, function(err) {
            if (err) {
              console.error('sqlite3 Error in execute:', sql, err);
              return reject(err);
            }
            resolve({
              changes: this.changes || 0,
              lastInsertRowid: this.lastID || 0
            });
          });
        });
      }
      return { changes: 0, lastInsertRowid: 0 };
    }
  }
};

async function initSchema() {
  if (isPg) {
    const pgConnected = await testPgConnection();
    if (!pgConnected) {
      isPg = false;
      initSqlite();
    }
  }

  if (isPg) {
    // PostgreSQL DDL Schema
    console.log('🔄 Initializing PostgreSQL Schema...');
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT,
        display_name TEXT NOT NULL,
        avatar TEXT DEFAULT 'lion',
        grade INTEGER DEFAULT 3,
        xp INTEGER DEFAULT 0,
        stars INTEGER DEFAULT 0,
        streak_days INTEGER DEFAULT 1,
        last_active TEXT,
        is_guest INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        user_type TEXT DEFAULT 'student',
        first_name TEXT,
        middle_name TEXT,
        last_name TEXT,
        school_name TEXT,
        class_division TEXT,
        parent_relation TEXT,
        parent_name TEXT,
        parent_phone TEXT,
        country TEXT,
        state TEXT,
        pin TEXT,
        address_details TEXT,
        qualification TEXT,
        security_city TEXT,
        security_pet TEXT,
        is_admin INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        description TEXT NOT NULL,
        grade INTEGER DEFAULT 3
      );

      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        slug TEXT NOT NULL,
        title TEXT NOT NULL,
        order_num INTEGER DEFAULT 1,
        icon TEXT NOT NULL,
        summary TEXT NOT NULL,
        key_rules TEXT
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id TEXT PRIMARY KEY,
        topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        overview TEXT NOT NULL,
        concept_html TEXT NOT NULL,
        fun_fact TEXT,
        examples_json TEXT
      );

      CREATE TABLE IF NOT EXISTS questions (
        id TEXT PRIMARY KEY,
        topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        section TEXT DEFAULT 'Practice',
        difficulty TEXT DEFAULT 'medium',
        question_text TEXT NOT NULL,
        options_json TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        explanation TEXT NOT NULL,
        hint TEXT,
        points INTEGER DEFAULT 1,
        is_olympiad INTEGER DEFAULT 0,
        olympiad_type TEXT,
        olympiad_grade INTEGER DEFAULT 3
      );

      CREATE TABLE IF NOT EXISTS olympiad_exams (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        grade INTEGER DEFAULT 3,
        total_questions INTEGER DEFAULT 15,
        duration_minutes INTEGER DEFAULT 15,
        total_marks INTEGER DEFAULT 20,
        description TEXT NOT NULL,
        sections_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        user_name TEXT NOT NULL,
        avatar TEXT,
        quiz_type TEXT NOT NULL,
        quiz_title TEXT NOT NULL,
        subject_id TEXT,
        topic_id TEXT,
        score INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        percentage REAL NOT NULL,
        time_taken_seconds INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        correct_count INTEGER NOT NULL,
        answers_json TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS certificates (
        id TEXT PRIMARY KEY,
        attempt_id TEXT NOT NULL,
        student_name TEXT NOT NULL,
        exam_title TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        percentage REAL NOT NULL,
        rank_tier TEXT NOT NULL,
        issued_date TEXT NOT NULL,
        certificate_number TEXT UNIQUE NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_badges (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        badge_id TEXT NOT NULL,
        badge_title TEXT NOT NULL,
        badge_icon TEXT NOT NULL,
        badge_desc TEXT,
        earned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS community_doubts (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        author_name TEXT NOT NULL,
        author_avatar TEXT DEFAULT 'lion',
        grade INTEGER DEFAULT 3,
        subject TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        upvotes INTEGER DEFAULT 0,
        reply_count INTEGER DEFAULT 0,
        is_resolved INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS community_replies (
        id TEXT PRIMARY KEY,
        doubt_id TEXT NOT NULL REFERENCES community_doubts(id) ON DELETE CASCADE,
        user_id TEXT,
        author_name TEXT NOT NULL,
        author_avatar TEXT DEFAULT 'lion',
        body TEXT NOT NULL,
        is_expert INTEGER DEFAULT 0,
        upvotes INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS user_enrolments (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        course_id TEXT NOT NULL,
        course_type TEXT DEFAULT 'class_suite',
        scope TEXT DEFAULT 'course',
        status TEXT DEFAULT 'active',
        enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP WITH TIME ZONE
      );
      CREATE INDEX IF NOT EXISTS idx_user_enrolments_user ON user_enrolments(user_id);

      CREATE TABLE IF NOT EXISTS email_otps (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        otp_hash TEXT NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        attempts INTEGER DEFAULT 0,
        verified INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps(email);

      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        email TEXT,
        payment_type TEXT NOT NULL,
        item_id TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        currency TEXT DEFAULT 'INR',
        razorpay_order_id TEXT,
        razorpay_payment_id TEXT,
        razorpay_signature TEXT,
        status TEXT DEFAULT 'created',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(razorpay_order_id);

      CREATE TABLE IF NOT EXISTS grammar_progress (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        progress_json TEXT NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Safe column additions for PostgreSQL
      ALTER TABLE users ADD COLUMN IF NOT EXISTS target_olympiad TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_subjects TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_goal_minutes INTEGER DEFAULT 30;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS school_board TEXT DEFAULT 'CBSE';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS academic_strengths TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS academic_weaknesses TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_last_date TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS parent_notification_enabled INTEGER DEFAULT 1;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_visible_pwd TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified INTEGER DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS platform_fee_paid INTEGER DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS platform_fee_amount INTEGER DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS platform_payment_id TEXT;
      ALTER TABLE user_enrolments ADD COLUMN IF NOT EXISTS scope TEXT DEFAULT 'course';

      ALTER TABLE quiz_attempts ADD COLUMN IF NOT EXISTS integrity_score INTEGER DEFAULT 100;
      ALTER TABLE quiz_attempts ADD COLUMN IF NOT EXISTS tab_switches INTEGER DEFAULT 0;
      ALTER TABLE quiz_attempts ADD COLUMN IF NOT EXISTS telemetry_json TEXT;

      ALTER TABLE questions ADD COLUMN IF NOT EXISTS olympiad_grade INTEGER DEFAULT 3;
    `);
  } else if (sqliteType) {
    const runSqliteExec = async (sql) => {
      if (sqliteType === 'sync' && sqliteDb) {
        sqliteDb.exec(sql);
      } else if (sqliteType === 'sqlite3' && sqlite3Db) {
        return new Promise((resolve, reject) => {
          sqlite3Db.exec(sql, err => err ? reject(err) : resolve());
        });
      }
    };

    // SQLite DDL Schema
    await runSqliteExec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT,
        display_name TEXT NOT NULL,
        avatar TEXT DEFAULT 'lion',
        grade INTEGER DEFAULT 3,
        xp INTEGER DEFAULT 0,
        stars INTEGER DEFAULT 0,
        streak_days INTEGER DEFAULT 1,
        last_active TEXT,
        is_guest INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        description TEXT NOT NULL,
        grade INTEGER DEFAULT 3
      );

      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL,
        slug TEXT NOT NULL,
        title TEXT NOT NULL,
        order_num INTEGER DEFAULT 1,
        icon TEXT NOT NULL,
        summary TEXT NOT NULL,
        key_rules TEXT,
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id TEXT PRIMARY KEY,
        topic_id TEXT NOT NULL,
        title TEXT NOT NULL,
        overview TEXT NOT NULL,
        concept_html TEXT NOT NULL,
        fun_fact TEXT,
        examples_json TEXT,
        FOREIGN KEY (topic_id) REFERENCES topics(id)
      );

      CREATE TABLE IF NOT EXISTS questions (
        id TEXT PRIMARY KEY,
        topic_id TEXT,
        subject_id TEXT NOT NULL,
        section TEXT DEFAULT 'Practice',
        difficulty TEXT DEFAULT 'medium',
        question_text TEXT NOT NULL,
        options_json TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        explanation TEXT NOT NULL,
        hint TEXT,
        points INTEGER DEFAULT 1,
        is_olympiad INTEGER DEFAULT 0,
        olympiad_type TEXT,
        olympiad_grade INTEGER DEFAULT 3,
        FOREIGN KEY (topic_id) REFERENCES topics(id),
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
      );

      CREATE TABLE IF NOT EXISTS olympiad_exams (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        subject_id TEXT NOT NULL,
        grade INTEGER DEFAULT 3,
        total_questions INTEGER DEFAULT 15,
        duration_minutes INTEGER DEFAULT 15,
        total_marks INTEGER DEFAULT 20,
        description TEXT NOT NULL,
        sections_json TEXT NOT NULL,
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        user_name TEXT NOT NULL,
        avatar TEXT,
        quiz_type TEXT NOT NULL,
        quiz_title TEXT NOT NULL,
        subject_id TEXT,
        topic_id TEXT,
        score INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        percentage REAL NOT NULL,
        time_taken_seconds INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        correct_count INTEGER NOT NULL,
        answers_json TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS certificates (
        id TEXT PRIMARY KEY,
        attempt_id TEXT NOT NULL,
        student_name TEXT NOT NULL,
        exam_title TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        percentage REAL NOT NULL,
        rank_tier TEXT NOT NULL,
        issued_date TEXT NOT NULL,
        certificate_number TEXT UNIQUE NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_badges (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        badge_id TEXT NOT NULL,
        badge_title TEXT NOT NULL,
        badge_icon TEXT NOT NULL,
        badge_desc TEXT,
        earned_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS community_doubts (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        author_name TEXT NOT NULL,
        author_avatar TEXT DEFAULT 'lion',
        grade INTEGER DEFAULT 3,
        subject TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        upvotes INTEGER DEFAULT 0,
        reply_count INTEGER DEFAULT 0,
        is_resolved INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS community_replies (
        id TEXT PRIMARY KEY,
        doubt_id TEXT NOT NULL,
        user_id TEXT,
        author_name TEXT NOT NULL,
        author_avatar TEXT DEFAULT 'lion',
        body TEXT NOT NULL,
        is_expert INTEGER DEFAULT 0,
        upvotes INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (doubt_id) REFERENCES community_doubts(id)
      );

      CREATE TABLE IF NOT EXISTS user_enrolments (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        course_id TEXT NOT NULL,
        course_type TEXT DEFAULT 'class_suite',
        scope TEXT DEFAULT 'course',
        status TEXT DEFAULT 'active',
        enrolled_at TEXT DEFAULT (datetime('now')),
        expires_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_user_enrolments_user ON user_enrolments(user_id);

      CREATE TABLE IF NOT EXISTS email_otps (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        otp_hash TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        attempts INTEGER DEFAULT 0,
        verified INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_email_otps_email ON email_otps(email);

      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        email TEXT,
        payment_type TEXT NOT NULL,
        item_id TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        currency TEXT DEFAULT 'INR',
        razorpay_order_id TEXT,
        razorpay_payment_id TEXT,
        razorpay_signature TEXT,
        status TEXT DEFAULT 'created',
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(razorpay_order_id);

      CREATE TABLE IF NOT EXISTS grammar_progress (
        user_id INTEGER PRIMARY KEY,
        progress_json TEXT NOT NULL,
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Column migrations for SQLite
    const extraCols = [
      "user_type TEXT DEFAULT 'student'",
      "first_name TEXT",
      "middle_name TEXT",
      "last_name TEXT",
      "school_name TEXT",
      "class_division TEXT",
      "parent_relation TEXT",
      "parent_name TEXT",
      "parent_phone TEXT",
      "country TEXT",
      "state TEXT",
      "pin TEXT",
      "address_details TEXT",
      "qualification TEXT",
      "security_city TEXT",
      "security_pet TEXT",
      "is_admin INTEGER DEFAULT 0",
      "target_olympiad TEXT",
      "preferred_subjects TEXT",
      "daily_goal_minutes INTEGER DEFAULT 30",
      "school_board TEXT DEFAULT 'CBSE'",
      "academic_strengths TEXT",
      "academic_weaknesses TEXT",
      "streak_last_date TEXT",
      "parent_notification_enabled INTEGER DEFAULT 1",
      "admin_visible_pwd TEXT",
      "email_verified INTEGER DEFAULT 0",
      "platform_fee_paid INTEGER DEFAULT 0",
      "platform_fee_amount INTEGER DEFAULT 0",
      "platform_payment_id TEXT"
    ];

    for (const col of extraCols) {
      try {
        await runSqliteExec(`ALTER TABLE users ADD COLUMN ${col};`);
      } catch (err) {
        // Silently ignore "duplicate column" errors; log any other unexpected errors
        if (!err.message || !err.message.includes('duplicate column name')) {
          console.warn(`[SQLite Migration] Unexpected error adding column "${col}":`, err.message);
        }
      }
    }

    try {
      await runSqliteExec(`ALTER TABLE user_enrolments ADD COLUMN scope TEXT DEFAULT 'course';`);
    } catch (err) {
      if (!err.message || !err.message.includes('duplicate column name')) {
        console.warn(`[SQLite Migration] Unexpected error adding scope to user_enrolments:`, err.message);
      }
    }

    const quizAttemptCols = [
      "integrity_score INTEGER DEFAULT 100",
      "tab_switches INTEGER DEFAULT 0",
      "telemetry_json TEXT"
    ];

    for (const col of quizAttemptCols) {
      try {
        await runSqliteExec(`ALTER TABLE quiz_attempts ADD COLUMN ${col};`);
      } catch (err) {
        if (!err.message || !err.message.includes('duplicate column name')) {
          console.warn(`[SQLite Migration] Unexpected error adding column "${col}":`, err.message);
        }
      }
    }

    const questionCols = [
      "olympiad_grade INTEGER DEFAULT 3"
    ];

    for (const col of questionCols) {
      try {
        await runSqliteExec(`ALTER TABLE questions ADD COLUMN ${col};`);
      } catch (err) {
        if (!err.message || !err.message.includes('duplicate column name')) {
          console.warn(`[SQLite Migration] Unexpected error adding column "${col}":`, err.message);
        }
      }
    }
  }

  // Seed default enrolments for existing users based on their registered grade
  try {
    const usersWithoutEnrolment = await dbAdapter.queryAll(
      `SELECT u.id, u.grade, u.is_admin FROM users u
       LEFT JOIN user_enrolments e ON u.id = e.user_id
       WHERE e.id IS NULL`
    );
    for (const u of usersWithoutEnrolment) {
      const courseId = 'class-' + (u.grade || 3);
      await dbAdapter.execute(
        `INSERT INTO user_enrolments (id, user_id, course_id, course_type, status)
         VALUES (?, ?, ?, 'class_suite', 'active')`,
        [`enr_${u.id}_${courseId}`, u.id, courseId]
      );
    }
  } catch (e) {
    console.warn('[Enrolments Migration]', e.message);
  }

  // Seed initial admin account if absent (works for both PostgreSQL and SQLite)
  try {
    const adminExists = await dbAdapter.queryOne(
      'SELECT id FROM users WHERE username = ? OR is_admin = 1',
      ['admin']
    );

    if (!adminExists) {
      const isProduction = process.env.NODE_ENV === 'production';
      const adminPassword = process.env.ADMIN_PASSWORD;
      const adminEmail = process.env.ADMIN_EMAIL || 'abhijit.jitu4u@gmail.com';

      if (!adminPassword || typeof adminPassword !== 'string' || adminPassword.trim().length === 0) {
        if (isProduction) {
          throw new Error(
            'CRITICAL SECURITY CONFIGURATION ERROR: No administrator account exists in the database and ' +
            'ADMIN_PASSWORD environment variable is not configured. ' +
            'Refusing to initialize administrator with a predictable fallback in production. ' +
            'Please set a strong ADMIN_PASSWORD in environment settings before first deployment.'
          );
        } else {
          console.warn(
            '⚠️ [DEVELOPMENT ONLY] No administrator account found in database and ADMIN_PASSWORD is unset. ' +
            'Skipping automatic admin provisioning. Set ADMIN_PASSWORD in your local .env to initialize an administrator.'
          );
        }
      } else {
        const bcrypt = require('bcryptjs');
        const hash = await bcrypt.hash(adminPassword.trim(), 10);
        await dbAdapter.execute(
          `INSERT INTO users (username, email, password_hash, display_name, avatar, is_admin, user_type, admin_visible_pwd)
           VALUES (?, ?, ?, ?, ?, 1, 'admin', ?)`,
          ['admin', adminEmail.trim(), hash, 'Abhijit Kumar Misra (Admin)', 'lion', adminPassword.trim()]
        );
        console.log('✅ Initial administrator account provisioned successfully.');
      }
    }

    // Backfill admin_visible_pwd for seed accounts if null or empty
    try {
      const fallbackAdminPwd = process.env.ADMIN_PASSWORD || 'Admin@TalentHunt2026!';
      await dbAdapter.execute(
        "UPDATE users SET admin_visible_pwd = ? WHERE LOWER(username) = 'admin' AND (admin_visible_pwd IS NULL OR admin_visible_pwd = '')",
        [fallbackAdminPwd]
      );
      await dbAdapter.execute(
        "UPDATE users SET admin_visible_pwd = 'Abhijit@123' WHERE LOWER(username) = 'abhijit85' AND (admin_visible_pwd IS NULL OR admin_visible_pwd = '')"
      );
      await dbAdapter.execute(
        "UPDATE users SET admin_visible_pwd = 'Student@123' WHERE LOWER(username) = 'student' AND (admin_visible_pwd IS NULL OR admin_visible_pwd = '')"
      );
    } catch (backfillErr) {
      console.warn('Notice backfilling seed passwords:', backfillErr.message);
    }
  } catch (adminErr) {
    if (process.env.NODE_ENV === 'production' && !adminErr.message.includes('unique')) {
      throw adminErr;
    }
    console.warn('Admin initialization notice:', adminErr.message);
  }
}

module.exports = {
  dbAdapter,
  initSchema
};
