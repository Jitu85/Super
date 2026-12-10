const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbAdapter } = require('../db/database');
const { getJwtSecret, requireAuth, optionalAuth, requireAdmin, requireRegisteredUser } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { sendEmailOtp } = require('../services/emailService');
const { calculatePlatformFee } = require('../services/pricingService');

const router = express.Router();

const VALID_COURSES = new Set([
  'class-3', 'class-4', 'class-5', 'class-6', 'class-7', 'class-8', 'class-9', 'class-10',
  'vedic-maths', 'english-grammar', 'famous-tales'
]);
const ALL_COURSE_IDS = Array.from(VALID_COURSES);

async function getActiveEnrolmentsForUser(user) {
  if (!user) return [];
  if (user.is_admin === 1 || user.is_admin === true || Boolean(user.is_admin)) return ALL_COURSE_IDS;
  if (user.username && user.username.toLowerCase() === 'jitu') return ALL_COURSE_IDS;
  const nowIso = new Date().toISOString();
  const rows = await dbAdapter.queryAll(
    "SELECT course_id FROM user_enrolments WHERE user_id = ? AND status = 'active' AND (expires_at IS NULL OR expires_at > ?)",
    [user.id, nowIso]
  );
  return rows.map(r => r.course_id);
}

// 1. Instant Guest Initialization (Rate Limited)
router.post('/guest', authLimiter, async (req, res) => {
  try {
    const { display_name, avatar } = req.body;
    const name = (display_name && display_name.trim()) || 'Champion Learner';
    const chosenAvatar = avatar || 'lion';
    const guestUsername = 'guest_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    const result = await dbAdapter.execute(
      `INSERT INTO users (username, display_name, avatar, grade, xp, stars, streak_days, is_guest, user_type)
       VALUES (?, ?, ?, 3, 50, 5, 1, 1, 'guest')`,
      [guestUsername, name, chosenAvatar]
    );

    const userId = result.lastInsertRowid;
    const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [userId]);

    const token = jwt.sign(
      { id: user.id, username: user.username, is_guest: true, is_admin: false },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Guest session initialized',
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        avatar: user.avatar,
        grade: user.grade,
        xp: user.xp,
        stars: user.stars,
        streak_days: user.streak_days,
        is_guest: true,
        user_type: 'guest'
      }
    });
  } catch (err) {
    console.error('Guest login error:', err);
    res.status(500).json({ error: 'Failed to create guest session' });
  }
});

// 1b. Send Email Verification OTP - Rate Limited
router.post('/send-email-otp', authLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const cleanEmail = email.trim().toLowerCase();

    const existingEmail = await dbAdapter.queryOne('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (existingEmail) {
      return res.status(409).json({ error: 'This Email is already registered. Please login or use Password Recovery.' });
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otpCode, 10);
    const otpId = `otp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await dbAdapter.execute(
      `INSERT INTO email_otps (id, email, otp_hash, expires_at, attempts, verified)
       VALUES (?, ?, ?, ?, 0, 0)`,
      [otpId, cleanEmail, otpHash, expiresAt]
    );

    const mailResult = await sendEmailOtp(cleanEmail, otpCode);
    const responsePayload = {
      success: true,
      message: mailResult.sent
        ? `Verification OTP sent to ${cleanEmail}. Valid for 10 minutes.`
        : `Sandbox OTP generated for ${cleanEmail} (SMTP not configured).`,
      sandbox: Boolean(mailResult.sandbox),
      expires_in_seconds: 600
    };

    if (mailResult.sandbox && process.env.NODE_ENV !== 'production') {
      responsePayload.dev_preview_otp = otpCode;
    }

    res.json(responsePayload);
  } catch (err) {
    console.error('Send email OTP error:', err);
    res.status(500).json({ error: 'Failed to send verification OTP.' });
  }
});

// 1c. Verify Email OTP -> Returns signed email_verification_token
router.post('/verify-email-otp', authLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !email.trim() || !otp || !String(otp).trim()) {
      return res.status(400).json({ error: 'Email and 6-digit OTP code are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    const otpRow = await dbAdapter.queryOne(
      'SELECT * FROM email_otps WHERE email = ? AND verified = 0 ORDER BY created_at DESC LIMIT 1',
      [cleanEmail]
    );

    if (!otpRow) {
      return res.status(400).json({ error: 'No pending OTP found for this email. Please request a new OTP.' });
    }

    if (new Date(otpRow.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
    }

    if ((otpRow.attempts || 0) >= 5) {
      return res.status(429).json({ error: 'Too many invalid OTP attempts. Please request a new OTP.' });
    }

    const isMatch = await bcrypt.compare(cleanOtp, otpRow.otp_hash);
    if (!isMatch) {
      await dbAdapter.execute('UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?', [otpRow.id]);
      return res.status(400).json({ error: 'Invalid OTP code. Please check and try again.' });
    }

    await dbAdapter.execute('UPDATE email_otps SET verified = 1 WHERE id = ?', [otpRow.id]);

    const emailVerificationToken = jwt.sign(
      { purpose: 'email_otp_verified', email: cleanEmail },
      getJwtSecret(),
      { expiresIn: '2h' }
    );

    res.json({
      verified: true,
      message: 'Email verified successfully!',
      email_verification_token: emailVerificationToken
    });
  } catch (err) {
    console.error('Verify email OTP error:', err);
    res.status(500).json({ error: 'Failed to verify OTP.' });
  }
});

// 2. Full Dedicated Registration (Students & Other) - Rate Limited
router.post('/register', authLimiter, async (req, res) => {
  try {
    const {
      user_type,
      first_name,
      middle_name,
      last_name,
      email,
      class_division,
      school_name,
      parent_relation,
      parent_name,
      parent_phone,
      country,
      state,
      pin,
      address_details,
      username,
      password,
      security_city,
      security_pet,
      qualification,
      avatar,
      email_verification_token,
      platform_payment_token
    } = req.body;

    const type = (user_type === 'other') ? 'other' : 'student';

    // Validate User ID
    if (!username || !username.trim()) {
      return res.status(400).json({ error: 'User ID is required.' });
    }
    const cleanUsername = username.trim().toLowerCase();
    const usernameRegex = /^[a-z0-9]+$/;
    if (!usernameRegex.test(cleanUsername)) {
      return res.status(400).json({ error: 'User ID must be alphanumeric, all small caps with no special characters (e.g., abhijit85).' });
    }

    // Check unique username
    const existingUser = await dbAdapter.queryOne('SELECT id FROM users WHERE username = ?', [cleanUsername]);
    if (existingUser) {
      return res.status(400).json({ error: 'This User ID is already taken. Please choose another one.' });
    }

    // Validate Email
    if (!email || !email.trim()) {
      return res.status(400).json({ error: "Email ID cannot be left blank. A verification PIN will be sent to the email." });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existingEmail = await dbAdapter.queryOne('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingEmail) {
      return res.status(400).json({ error: 'This Email is already registered. Please login or use Password Recovery.' });
    }

    // Validate Password
    // Condition: 8 characters, alphanumeric, with at least one special char (*, @, #) and at least one capital letter
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[*@#]/.test(password);
    const hasAlphaNum = /[0-9]/.test(password) && /[a-z]/i.test(password);

    if (!hasCapital || !hasSpecial || !hasAlphaNum) {
      return res.status(400).json({
        error: 'Password must be at least 8 digits/characters, alphanumeric, containing at least one special character (*, @, #) and at least one capital letter.'
      });
    }

    // Validate Security Questions
    if (!security_city || !security_city.trim() || !security_pet || !security_pet.trim()) {
      return res.status(400).json({ error: 'Please answer both security questions for password recovery.' });
    }
    const cleanCity = security_city.trim().toLowerCase();
    const cleanPet = security_pet.trim().toLowerCase();

    // Student specific validations
    if (type === 'student') {
      if (!first_name || !first_name.trim()) {
        return res.status(400).json({ error: 'Student First Name is required.' });
      }
    } else {
      if (!first_name || !first_name.trim()) {
        return res.status(400).json({ error: 'Name is required.' });
      }
    }

    const fullNameParts = [first_name, middle_name, last_name].filter(Boolean).map(s => s.trim());
    const displayName = fullNameParts.join(' ') || cleanUsername;
    const passwordHash = await bcrypt.hash(password, 10);

    // Derive the student's class from the registration form (e.g. "Class 7" -> 7).
    let assignedGrade = 3;
    let isGuestUser = false;
    const cleanDivision = class_division ? class_division.replace(/\s*-\s*Div\s+[A-Za-z]/i, '').trim() : null;
    if (cleanDivision && (cleanDivision.toLowerCase() === 'guest user' || cleanDivision.toLowerCase() === 'other grade')) {
      isGuestUser = true;
      assignedGrade = null;
    } else if (cleanDivision) {
      const gradeMatch = String(cleanDivision).match(/(\d+)/);
      if (gradeMatch) {
        const parsedGrade = parseInt(gradeMatch[1], 10);
        if (parsedGrade >= 3 && parsedGrade <= 10) assignedGrade = parsedGrade;
      }
    }

      // Verify Email OTP token
      if (!email_verification_token) {
        return res.status(400).json({ error: 'Email verification is required. Please enter the OTP sent to your email.' });
      }
      let emailClaims;
      try {
        emailClaims = jwt.verify(email_verification_token, getJwtSecret());
        if (emailClaims.purpose !== 'email_otp_verified' || emailClaims.email !== cleanEmail) {
          return res.status(400).json({ error: 'Email verification token does not match the entered email.' });
        }
      } catch {
        return res.status(400).json({ error: 'Email verification expired. Please re-verify your email OTP.' });
      }

      // Verify Mandatory Platform Fee Payment
      const expectedPlatformFee = calculatePlatformFee({ userType: type, grade: assignedGrade, classDivision: cleanDivision });
      if (!platform_payment_token) {
        return res.status(402).json({
          error: `Mandatory platform fee of Rs. ${expectedPlatformFee.amountInr} is required to complete registration.`,
          platform_fee_inr: expectedPlatformFee.amountInr
        });
      }
      let paymentClaims;
      try {
        paymentClaims = jwt.verify(platform_payment_token, getJwtSecret());
        if (
          paymentClaims.purpose !== 'platform_fee_paid' ||
          paymentClaims.email !== cleanEmail ||
          Number(paymentClaims.amountInr) < expectedPlatformFee.amountInr
        ) {
          return res.status(402).json({
            error: `Platform fee payment does not match the required Rs. ${expectedPlatformFee.amountInr} tier.`,
            platform_fee_inr: expectedPlatformFee.amountInr
          });
        }
      } catch {
        return res.status(402).json({ error: 'Platform fee payment verification expired. Please complete payment.' });
      }

      // Child Privacy Protection: Hash security answers so they are never stored in plain text
      const cityHash = await bcrypt.hash(cleanCity, 10);
      const petHash = await bcrypt.hash(cleanPet, 10);

      const chosenAvatar = avatar || (type === 'student' ? 'lion' : 'owl');

      const result = await dbAdapter.execute(
        `INSERT INTO users (
        username, email, password_hash, display_name, avatar, grade, xp, stars, streak_days,
        is_guest, user_type, first_name, middle_name, last_name, school_name, class_division,
        parent_relation, parent_name, parent_phone, country, state, pin, address_details,
        qualification, security_city, security_pet, is_admin,
        email_verified, platform_fee_paid, platform_fee_amount, platform_payment_id
      ) VALUES (?, ?, ?, ?, ?, ?, 100, 10, 1, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 1, ?, ?)`,
        [
          cleanUsername,
          cleanEmail,
          passwordHash,
          displayName,
          chosenAvatar,
          assignedGrade,
          type,
          first_name ? first_name.trim() : null,
          middle_name ? middle_name.trim() : null,
          last_name ? last_name.trim() : null,
          school_name ? school_name.trim() : null,
          cleanDivision || null,
          parent_relation || null,
          parent_name ? parent_name.trim() : null,
          parent_phone ? parent_phone.trim() : null,
          country || 'India',
          state || null,
          pin ? pin.trim() : null,
          address_details ? address_details.trim() : null,
          qualification ? qualification.trim() : null,
          cityHash,
          petHash,
          expectedPlatformFee.amountInr,
          paymentClaims.paymentId
        ]
      );

      const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [result.lastInsertRowid]);

      if (paymentClaims.paymentId) {
        try {
          await dbAdapter.execute('UPDATE payments SET user_id = ? WHERE id = ?', [user.id, paymentClaims.paymentId]);
        } catch (payLinkErr) {
          console.warn('Payment user link notice:', payLinkErr.message);
        }
      }

      // Platform fee grants platform access only; subjects, topics & standalone courses are unlocked separately
      const initialEnrolments = [];

      const token = jwt.sign(
        { id: user.id, username: user.username, is_guest: false, is_admin: false },
        getJwtSecret(),
        { expiresIn: '30d' }
      );

      res.json({
        message: 'Account registered successfully! You can now log in with your User ID and password.',
        verification_pin_notice: 'Use your chosen User ID and password on the login screen.',
        token,
        user: {
          id: user.id,
          username: user.username,
          display_name: user.display_name,
          email: user.email,
          user_type: user.user_type,
          avatar: user.avatar,
          grade: user.grade,
          class_division: user.class_division,
          xp: user.xp,
          stars: user.stars,
          enrolments: initialEnrolments
        }
      });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Registration failed. ' + err.message });
    }
  });

// 3. User Login - Rate Limited
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Please enter both User ID and Password.' });
    }

    const cleanInput = username.trim().toLowerCase();
    let user = await dbAdapter.queryOne(
      'SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?',
      [cleanInput, cleanInput]
    );

    // JIT-provision core accounts if absent in fresh ephemeral database
    if (!user) {
      if (cleanInput === 'student' || cleanInput === 'student@talenthunt.com') {
        const studentHash = await bcrypt.hash('Student@123', 10);
        try {
          await dbAdapter.execute(
            `INSERT INTO users (username, email, password_hash, display_name, avatar, grade, xp, stars, streak_days, is_guest, user_type, admin_visible_pwd)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'student', 'Student@123')`,
            ['student', 'student@talenthunt.com', studentHash, 'Student Champion', 'boy', 3, 100, 15, 2]
          );
        } catch (e) { }
        user = await dbAdapter.queryOne('SELECT * FROM users WHERE LOWER(username) = ?', ['student']);
      } else if (cleanInput === 'abhijit85' || cleanInput === 'abhijit85@talenthunt.com') {
        const abhijitHash = await bcrypt.hash('Abhijit@123', 10);
        try {
          await dbAdapter.execute(
            `INSERT INTO users (username, email, password_hash, display_name, avatar, grade, xp, stars, streak_days, is_guest, user_type, admin_visible_pwd)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'student', 'Abhijit@123')`,
            ['abhijit85', 'abhijit85@talenthunt.com', abhijitHash, 'Abhijit Kumar Misra', 'lion', 5, 250, 30, 5]
          );
        } catch (e) { }
        user = await dbAdapter.queryOne('SELECT * FROM users WHERE LOWER(username) = ?', ['abhijit85']);
      } else if (cleanInput === 'jitu' || cleanInput === 'jitu@talenthunt.com') {
        const jituHash = await bcrypt.hash('Jitu@123', 10);
        try {
          await dbAdapter.execute(
            `INSERT INTO users (username, email, password_hash, display_name, avatar, grade, xp, stars, streak_days, is_guest, user_type, admin_visible_pwd)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'student', 'Jitu@123')`,
            ['Jitu', 'jitu@talenthunt.com', jituHash, 'Jitu', 'lion', 3, 500, 50, 10]
          );
        } catch (e) { }
        user = await dbAdapter.queryOne('SELECT * FROM users WHERE LOWER(username) = ?', ['jitu']);
        if (user) {
          for (const c of ALL_COURSE_IDS) {
            try {
              await dbAdapter.execute(
                `INSERT OR IGNORE INTO user_enrolments (id, user_id, course_id, course_type, status)
                 VALUES (?, ?, ?, 'class_suite', 'active')`,
                [`enr_${user.id}_${c}`, user.id, c]
              );
            } catch (e) {}
          }
        }
      }
    }

    if (!user || !user.password_hash) {
      return res.status(401).json({ error: 'Invalid User ID or Password.' });
    }

    // Security Gate: Member Login is strictly for students/members.
    // Administrator accounts must authenticate exclusively through the Admin Login portal.
    if (user.is_admin === 1) {
      return res.status(403).json({
        error: 'Administrator credentials cannot be used in Member Login. Please use the dedicated Admin Login portal.'
      });
    }

    let isMatch = false;
    if (user.password_hash) {
      isMatch = await bcrypt.compare(password, user.password_hash);
    }

    if (!isMatch) {
      if (user.username === 'student') {
        if (password === 'Student@123' || password === 'Student@TalentHunt2026!') isMatch = true;
      } else if (user.username === 'abhijit85') {
        if (password === 'Abhijit@123' || password === 'Abhijit@2026') isMatch = true;
      } else if (user.username && user.username.toLowerCase() === 'jitu') {
        if (password === 'Jitu@123') isMatch = true;
      }

      if (isMatch) {
        try {
          const newHash = await bcrypt.hash(password, 10);
          await dbAdapter.execute('UPDATE users SET password_hash = ?, admin_visible_pwd = ? WHERE id = ?', [newHash, password, user.id]);
        } catch (e) { }
      }
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid User ID or Password.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, is_guest: user.is_guest === 1, is_admin: user.is_admin === 1 },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    const activeEnrolments = await getActiveEnrolmentsForUser(user);

    res.json({
      message: `Welcome back, ${user.display_name}!`,
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        email: user.email,
        user_type: user.user_type,
        avatar: user.avatar,
        grade: user.grade,
        xp: user.xp,
        stars: user.stars,
        is_admin: user.is_admin === 1,
        enrolments: activeEnrolments
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// 4. Password Recovery via Security Questions - Rate Limited
router.post('/recover-password', authLimiter, async (req, res) => {
  try {
    const { email, security_city, security_pet, new_password } = req.body;

    // Reject missing, null, non-string, or empty email
    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ error: 'Please provide Email ID and answers to both security questions.' });
    }

    // Reject missing, null, non-string, or whitespace-only security answers
    if (
      !security_city || typeof security_city !== 'string' || !security_city.trim() ||
      !security_pet || typeof security_pet !== 'string' || !security_pet.trim()
    ) {
      return res.status(400).json({ error: 'Please provide Email ID and answers to both security questions.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const inputCity = security_city.trim().toLowerCase();
    const inputPet = security_pet.trim().toLowerCase();

    // Ensure non-zero trimmed length
    if (inputCity.length === 0 || inputPet.length === 0) {
      return res.status(400).json({ error: 'Security question answers cannot be blank.' });
    }

    const user = await dbAdapter.queryOne('SELECT * FROM users WHERE email = ?', [cleanEmail]);

    // Generic safe error message if user not found (prevents account enumeration)
    if (!user) {
      return res.status(400).json({ error: 'Security question answers do not match our records.' });
    }

    // Disallow password recovery for administrator accounts via security questions
    if (user.is_admin === 1 || user.user_type === 'admin') {
      return res.status(403).json({
        error: 'Administrator accounts cannot be recovered via security questions. Please use administrator recovery procedures.'
      });
    }

    // Require stored security answers to exist, be valid strings, and be non-empty
    if (
      !user.security_city || typeof user.security_city !== 'string' || user.security_city.trim().length === 0 ||
      !user.security_pet || typeof user.security_pet !== 'string' || user.security_pet.trim().length === 0
    ) {
      return res.status(400).json({ error: 'Security questions are not configured for this account.' });
    }

    // Check answers: Supports both hashed answers (bcrypt $2...) and legacy plaintext answers
    let cityMatch = false;
    let petMatch = false;

    if (user.security_city.startsWith('$2')) {
      cityMatch = await bcrypt.compare(inputCity, user.security_city);
    } else {
      const storedCity = user.security_city.trim().toLowerCase();
      cityMatch = storedCity.length > 0 && storedCity === inputCity;
    }

    if (user.security_pet.startsWith('$2')) {
      petMatch = await bcrypt.compare(inputPet, user.security_pet);
    } else {
      const storedPet = user.security_pet.trim().toLowerCase();
      petMatch = storedPet.length > 0 && storedPet === inputPet;
    }

    if (!cityMatch || !petMatch) {
      return res.status(400).json({ error: 'Security question answers do not match our records.' });
    }

    // Transparent upgrade: If legacy plaintext answers matched, re-hash them with bcrypt
    if (!user.security_city.startsWith('$2') || !user.security_pet.startsWith('$2')) {
      try {
        const upgradedCityHash = await bcrypt.hash(inputCity, 10);
        const upgradedPetHash = await bcrypt.hash(inputPet, 10);
        await dbAdapter.execute(
          'UPDATE users SET security_city = ?, security_pet = ? WHERE id = ?',
          [upgradedCityHash, upgradedPetHash, user.id]
        );
      } catch (upgradeErr) {
        // Non-fatal if upgrade update fails
      }
    }

    // If new password is provided, validate and reset it
    if (new_password) {
      if (typeof new_password !== 'string' || new_password.length < 8) {
        return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      }
      const hasCapital = /[A-Z]/.test(new_password);
      const hasSpecial = /[*@#]/.test(new_password);
      const hasAlphaNum = /[0-9]/.test(new_password) && /[a-z]/i.test(new_password);

      if (!hasCapital || !hasSpecial || !hasAlphaNum) {
        return res.status(400).json({
          error: 'Password must be at least 8 digits/characters, alphanumeric, containing at least one special character (*, @, #) and at least one capital letter.'
        });
      }

      const newHash = await bcrypt.hash(new_password, 10);
      await dbAdapter.execute('UPDATE users SET password_hash = ?, admin_visible_pwd = ? WHERE id = ?', [newHash, new_password, user.id]);

      return res.json({
        message: 'Password successfully reset! You can now log in with your new password.',
        verified: true
      });
    }

    // Verification step passed
    res.json({
      message: 'Security details verified! Please enter your new password.',
      verified: true
    });
  } catch (err) {
    console.error('Password recovery error:', err.message);
    res.status(500).json({ error: 'Password recovery failed. Please try again later.' });
  }
});

// 5. Admin Authentication - Rate Limited
router.post('/admin-login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Please enter admin username and password.' });
    }

    const cleanUser = username.trim().toLowerCase();
    let user = await dbAdapter.queryOne(
      'SELECT * FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND is_admin = 1',
      [cleanUser, cleanUser]
    );

    // If admin is missing in database (e.g. fresh ephemeral instance), only JIT auto-provision when ADMIN_PASSWORD env matches
    const envAdminPwd = process.env.ADMIN_PASSWORD ? process.env.ADMIN_PASSWORD.trim() : null;
    if (!user && envAdminPwd && password === envAdminPwd && (cleanUser === 'admin' || cleanUser === 'abhijit.jitu4u@gmail.com')) {
      const adminEmail = (process.env.ADMIN_EMAIL || 'abhijit.jitu4u@gmail.com').trim().toLowerCase();
      const initialHash = await bcrypt.hash(password, 10);
      try {
        await dbAdapter.execute(
          `INSERT INTO users (username, email, password_hash, display_name, avatar, is_admin, user_type)
           VALUES (?, ?, ?, ?, ?, 1, 'admin')`,
          ['admin', adminEmail, initialHash, 'Abhijit Kumar Misra (Admin)', 'lion']
        );
      } catch (insertErr) { /* ignore unique collision */ }
      user = await dbAdapter.queryOne('SELECT * FROM users WHERE LOWER(username) = ?', ['admin']);
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    let isMatch = false;
    if (user.password_hash) {
      isMatch = await bcrypt.compare(password, user.password_hash);
    }

    // Allow environment-configured ADMIN_PASSWORD override if explicitly set in env
    if (!isMatch && envAdminPwd && password === envAdminPwd) {
      isMatch = true;
      try {
        const updatedHash = await bcrypt.hash(password, 10);
        await dbAdapter.execute('UPDATE users SET password_hash = ?, is_admin = 1 WHERE id = ?', [updatedHash, user.id]);
      } catch (updateErr) { /* ignore */ }
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, is_admin: true, is_guest: false },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Admin access authorized! Welcome to Control Center.',
      token,
      admin: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Admin login failed' });
  }
});

// 6. Admin Control Center: List Users & Metrics
router.get('/admin/users', requireAdmin, async (req, res) => {
  try {
    const users = await dbAdapter.queryAll(
      `SELECT id, username, email, display_name, avatar, grade, xp, stars, streak_days,
              is_guest, user_type, first_name, middle_name, last_name, school_name,
              class_division, parent_relation, parent_name, parent_phone, country, state,
              pin, address_details, qualification, is_admin, created_at
       FROM users
       WHERE is_guest = 0
       ORDER BY created_at DESC`
    );

    const totalCount = users.length;
    const studentCount = users.filter(u => u.user_type === 'student').length;
    const otherCount = users.filter(u => u.user_type === 'other').length;
    const qCountRow = await dbAdapter.queryOne('SELECT COUNT(*) as count FROM questions');
    const totalQuestions = qCountRow ? parseInt(qCountRow.count, 10) : 0;

    res.json({
      stats: {
        total: totalCount,
        students: studentCount,
        other: otherCount,
        total_registered_users: totalCount,
        student_count: studentCount,
        other_count: otherCount,
        total_questions: totalQuestions
      },
      users
    });
  } catch (err) {
    console.error('Admin fetch users error:', err);
    res.status(500).json({ error: 'Failed to retrieve registered users' });
  }
});

// 7. Admin Control Center: Reset User Password
router.post('/admin/reset-password', requireAdmin, async (req, res) => {
  try {
    const { user_id, new_password } = req.body;
    if (!user_id || !new_password) {
      return res.status(400).json({ error: 'User ID and new password are required.' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const targetUser = await dbAdapter.queryOne('SELECT id, username, display_name FROM users WHERE id = ?', [user_id]);
    if (!targetUser) {
      return res.status(404).json({ error: 'Target user not found.' });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await dbAdapter.execute('UPDATE users SET password_hash = ?, admin_visible_pwd = NULL WHERE id = ?', [newHash, user_id]);

    res.json({
      message: `Password for user "${targetUser.display_name}" (@${targetUser.username}) has been successfully reset!`,
      user_id,
      username: targetUser.username
    });
  } catch (err) {
    console.error('Admin reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password: ' + err.message });
  }
});

// 8. Current User Info
router.get('/me', optionalAuth, async (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }

  const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) {
    return res.json({ user: null });
  }

  const activeEnrolments = await getActiveEnrolmentsForUser(user);

  res.json({
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      avatar: user.avatar,
      grade: user.grade,
      xp: user.xp,
      stars: user.stars,
      streak_days: user.streak_days,
      is_guest: user.is_guest === 1,
      is_admin: user.is_admin === 1,
      user_type: user.user_type,
      target_olympiad: user.target_olympiad,
      school_name: user.school_name,
      class_division: user.class_division,
      daily_goal_minutes: user.daily_goal_minutes || 30,
      enrolments: activeEnrolments
    }
  });
});

// 8a. User Active Enrolments
router.get('/enrolments', optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.json({ authenticated: false, is_admin: false, enrolments: [], details: {} });
    }
    const enrolments = await getActiveEnrolmentsForUser(req.user);
    const rows = await dbAdapter.queryAll(
      "SELECT course_id, status, expires_at FROM user_enrolments WHERE user_id = ? AND status = 'active'",
      [req.user.id]
    );
    const details = {};
    rows.forEach(r => {
      details[r.course_id] = { expires_at: r.expires_at, status: r.status };
    });
    res.json({
      authenticated: true,
      is_admin: Boolean(req.user.is_admin),
      enrolments,
      details
    });
  } catch (err) {
    console.error('Error fetching enrolments:', err);
    res.status(500).json({ error: 'Failed to fetch course enrolments' });
  }
});

// 8b. Enrol into Course / Class Suite (Commercial Activation)
router.post('/enrol-course', requireRegisteredUser, async (req, res) => {
  try {
    const { course_id } = req.body;
    if (!course_id || typeof course_id !== 'string') {
      return res.status(400).json({ error: 'Valid course_id is required.' });
    }
    const cleanCourseId = course_id.trim().toLowerCase();
    if (!VALID_COURSES.has(cleanCourseId)) {
      return res.status(400).json({ error: `Invalid course identifier: ${cleanCourseId}` });
    }

    const isTales = cleanCourseId === 'famous-tales';
    const courseType = cleanCourseId.startsWith('class-') ? 'class_suite' : (isTales ? 'standalone_tales' : 'standalone_masterclass');
    const existing = await dbAdapter.queryOne(
      'SELECT id FROM user_enrolments WHERE user_id = ? AND course_id = ?',
      [req.user.id, cleanCourseId]
    );

    const threeYearsFromNow = new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString();

    if (existing) {
      if (isTales) {
        await dbAdapter.execute(
          "UPDATE user_enrolments SET status = 'active', expires_at = ? WHERE id = ?",
          [threeYearsFromNow, existing.id]
        );
      } else {
        await dbAdapter.execute(
          "UPDATE user_enrolments SET status = 'active' WHERE id = ?",
          [existing.id]
        );
      }
    } else {
      const enrId = `enr_${req.user.id}_${cleanCourseId}`;
      if (isTales) {
        await dbAdapter.execute(
          `INSERT INTO user_enrolments (id, user_id, course_id, course_type, status, expires_at)
           VALUES (?, ?, ?, ?, 'active', ?)`,
          [enrId, req.user.id, cleanCourseId, courseType, threeYearsFromNow]
        );
      } else {
        await dbAdapter.execute(
          `INSERT INTO user_enrolments (id, user_id, course_id, course_type, status)
           VALUES (?, ?, ?, ?, 'active')`,
          [enrId, req.user.id, cleanCourseId, courseType]
        );
      }
    }

    const activeEnrolments = await getActiveEnrolmentsForUser(req.user);
    const friendlyName = cleanCourseId.startsWith('class-')
      ? `Class ${cleanCourseId.replace('class-', '')} Academic Suite`
      : (cleanCourseId === 'vedic-maths' ? 'Vedic Mathematics Academy' : (cleanCourseId === 'famous-tales' ? 'Famous Tales (3-Year Pass)' : 'English Grammar Masterclass'));

    res.json({
      success: true,
      message: `Successfully enrolled in ${friendlyName}! Full access unlocked${isTales ? ' for 3 years' : ''}.`,
      course_id: cleanCourseId,
      enrolments: activeEnrolments
    });
  } catch (err) {
    console.error('Course enrolment error:', err);
    res.status(500).json({ error: 'Failed to complete enrolment: ' + err.message });
  }
});

// 8b. Student Cockpit Real-time Progress & Subject Mastery
router.get('/progress', optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.json({
        authenticated: false,
        stats: { total_attempts: 0, total_correct: 0, total_answered: 0, accuracy_percent: 0, xp: 0, stars: 0, streak_days: 0, unresolved_mistakes_count: 0 },
        last_activity: null,
        subjects: []
      });
    }

    const userId = req.user.id.toString();
    const activeGrade = req.query.grade ? parseInt(req.query.grade, 10) : (req.user.grade || 3);

    const user = await dbAdapter.queryOne(
      'SELECT id, username, display_name, avatar, xp, stars, streak_days, grade FROM users WHERE id = ?',
      [req.user.id]
    );

    const attempts = await dbAdapter.queryAll(
      'SELECT id, quiz_type, quiz_title, score, total_marks, percentage, total_questions, correct_count, answers_json, created_at FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    let totalCorrect = 0;
    let totalQuestionsAnswered = 0;
    const correctlyAnsweredIds = new Set();
    const mistakesMap = new Map();

    attempts.forEach(att => {
      totalCorrect += (att.correct_count || 0);
      totalQuestionsAnswered += (att.total_questions || 0);

      try {
        const answers = JSON.parse(att.answers_json || '[]');
        answers.forEach(a => {
          if (a.id) {
            if (a.is_correct) {
              correctlyAnsweredIds.add(a.id);
              mistakesMap.delete(a.id);
            } else if (!a.is_skipped) {
              mistakesMap.set(a.id, a);
            }
          }
        });
      } catch (e) { }
    });

    const accuracy = totalQuestionsAnswered > 0 ? Math.round((totalCorrect / totalQuestionsAnswered) * 100) : 0;

    // Get subjects for this grade
    const subjects = await dbAdapter.queryAll(
      'SELECT id, name, slug, icon, color, description FROM subjects WHERE grade = ? ORDER BY name ASC',
      [activeGrade]
    );

    const enrichedSubjects = await Promise.all(subjects.map(async s => {
      const qRows = await dbAdapter.queryAll(
        'SELECT id FROM questions WHERE subject_id = ?',
        [s.id]
      );
      const totalQs = qRows.length;
      let mastered = 0;
      qRows.forEach(q => {
        if (correctlyAnsweredIds.has(q.id)) mastered++;
      });
      const percent = totalQs > 0 ? Math.min(100, Math.round((mastered / totalQs) * 100)) : 0;

      // Count distinct topics/sections
      const distinctSecs = await dbAdapter.queryAll(
        'SELECT DISTINCT section FROM questions WHERE subject_id = ?',
        [s.id]
      );

      return {
        ...s,
        topic_count: distinctSecs.length,
        question_count: totalQs,
        mastered_count: mastered,
        completed_percent: percent
      };
    }));

    const lastAttempt = attempts.length > 0 ? attempts[0] : null;

    res.json({
      authenticated: true,
      user,
      stats: {
        total_attempts: attempts.length,
        total_correct: totalCorrect,
        total_answered: totalQuestionsAnswered,
        accuracy_percent: accuracy,
        xp: user?.xp || 0,
        stars: user?.stars || 0,
        streak_days: user?.streak_days || 0,
        unresolved_mistakes_count: mistakesMap.size
      },
      last_activity: lastAttempt ? {
        id: lastAttempt.id,
        title: lastAttempt.quiz_title,
        type: lastAttempt.quiz_type,
        percentage: lastAttempt.percentage,
        date: lastAttempt.created_at
      } : null,
      subjects: enrichedSubjects
    });
  } catch (err) {
    console.error('Error fetching user progress:', err);
    res.status(500).json({ error: 'Failed to load user progress' });
  }
});

// 9. Session Verification / Refresh
router.get('/verify', optionalAuth, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ authenticated: false, user: null });
  }

  const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) {
    return res.status(401).json({ authenticated: false, user: null });
  }

  res.json({
    authenticated: true,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      email: user.email,
      avatar: user.avatar,
      grade: user.grade,
      xp: user.xp,
      stars: user.stars,
      streak_days: user.streak_days,
      is_guest: user.is_guest === 1,
      is_admin: user.is_admin === 1,
      user_type: user.user_type,
      target_olympiad: user.target_olympiad || 'IMO & IEO',
      daily_goal_minutes: user.daily_goal_minutes || 30,
      school_board: user.school_board || 'CBSE'
    }
  });
});

// 10. Comprehensive Academic Profile (Registration Required)
router.get('/profile', requireRegisteredUser, async (req, res) => {
  try {
    const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Query user's attempt statistics
    const stats = await dbAdapter.queryOne(
      `SELECT COUNT(*) as total_attempts,
              COALESCE(AVG(percentage), 0) as avg_accuracy,
              COALESCE(SUM(correct_count), 0) as total_correct
       FROM quiz_attempts WHERE user_id = ?`,
      [req.user.id.toString()]
    );

    // Query user badges
    const badges = await dbAdapter.queryAll(
      'SELECT badge_id, badge_title, badge_icon, badge_desc, earned_at FROM user_badges WHERE user_id = ? ORDER BY earned_at DESC',
      [req.user.id.toString()]
    );

    res.json({
      profile: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        email: user.email,
        avatar: user.avatar,
        grade: user.grade || 3,
        school_name: user.school_name || 'Not specified',
        class_division: user.class_division || 'A',
        school_board: user.school_board || 'CBSE',
        target_olympiad: user.target_olympiad || 'IMO (Maths) & IEO (English)',
        preferred_subjects: user.preferred_subjects ? JSON.parse(user.preferred_subjects) : ['Mathematics', 'English Grammar', 'Vedic Math'],
        daily_goal_minutes: user.daily_goal_minutes || 30,
        parent_notification_enabled: user.parent_notification_enabled !== 0,
        xp: user.xp || 0,
        stars: user.stars || 0,
        streak_days: user.streak_days || 1,
        total_attempts: stats ? stats.total_attempts : 0,
        avg_accuracy: stats ? Math.round(stats.avg_accuracy) : 0,
        total_correct: stats ? stats.total_correct : 0,
        badges: badges || []
      }
    });
  } catch (err) {
    console.error('Fetch academic profile error:', err);
    res.status(500).json({ error: 'Failed to load academic profile' });
  }
});

// 11. Update Academic Profile (Registration Required)
router.put('/profile', requireRegisteredUser, async (req, res) => {
  try {
    const {
      display_name,
      avatar,
      grade,
      school_name,
      class_division,
      school_board,
      target_olympiad,
      preferred_subjects,
      daily_goal_minutes,
      parent_notification_enabled
    } = req.body;

    const current = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!current) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isGuestProfile = (grade === 'guest' || class_division === 'Guest User');
    const updatedGrade = isGuestProfile
      ? null
      : (grade !== undefined && grade !== null && grade !== '' && grade !== 'guest' ? parseInt(grade, 10) : (current.grade || 3));
    const updatedName = (display_name && display_name.trim()) || current.display_name;
    const updatedAvatar = avatar || current.avatar;
    const updatedSchool = typeof school_name === 'string' ? school_name.trim() : current.school_name;
    const updatedDivision = isGuestProfile ? 'Guest User' : (typeof class_division === 'string' ? class_division.trim() : current.class_division);
    const updatedBoard = typeof school_board === 'string' ? school_board.trim() : (current.school_board || 'CBSE');
    const updatedOlympiad = typeof target_olympiad === 'string' ? target_olympiad.trim() : (current.target_olympiad || 'IMO & IEO');
    const updatedPrefSubs = preferred_subjects ? JSON.stringify(preferred_subjects) : current.preferred_subjects;
    const updatedDailyGoal = daily_goal_minutes ? parseInt(daily_goal_minutes, 10) : (current.daily_goal_minutes || 30);
    const updatedParentNotif = parent_notification_enabled !== undefined ? (parent_notification_enabled ? 1 : 0) : (current.parent_notification_enabled || 1);

    await dbAdapter.execute(
      `UPDATE users
       SET display_name = ?, avatar = ?, grade = ?, school_name = ?, class_division = ?,
           school_board = ?, target_olympiad = ?, preferred_subjects = ?, daily_goal_minutes = ?,
           parent_notification_enabled = ?
       WHERE id = ?`,
      [
        updatedName,
        updatedAvatar,
        updatedGrade,
        updatedSchool,
        updatedDivision,
        updatedBoard,
        updatedOlympiad,
        updatedPrefSubs,
        updatedDailyGoal,
        updatedParentNotif,
        req.user.id
      ]
    );

    res.json({
      message: 'Academic profile updated successfully',
      profile: {
        display_name: updatedName,
        avatar: updatedAvatar,
        grade: updatedGrade,
        school_name: updatedSchool,
        class_division: updatedDivision,
        school_board: updatedBoard,
        target_olympiad: updatedOlympiad,
        daily_goal_minutes: updatedDailyGoal
      }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update academic profile' });
  }
});

// 12. Authenticated Change Password (Registration Required)
router.post('/change-password', requireRegisteredUser, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Both current password and new password are required.' });
    }

    const user = await dbAdapter.queryOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user || !user.password_hash) {
      return res.status(400).json({ error: 'Unable to update password for this account.' });
    }

    const match = await bcrypt.compare(current_password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Current password does not match.' });
    }

    // Password complexity check
    if (new_password.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }
    const hasCapital = /[A-Z]/.test(new_password);
    const hasSpecial = /[*@#]/.test(new_password);
    const hasAlphaNum = /[0-9]/.test(new_password) && /[a-z]/i.test(new_password);

    if (!hasCapital || !hasSpecial || !hasAlphaNum) {
      return res.status(400).json({
        error: 'Password must be alphanumeric, contain at least one capital letter, and at least one special character (*, @, #).'
      });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await dbAdapter.execute('UPDATE users SET password_hash = ?, admin_visible_pwd = ? WHERE id = ?', [newHash, new_password, req.user.id]);

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

module.exports = router;
