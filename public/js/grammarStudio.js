/**
 * TalentHunt Interactive English Grammar & Composition Studio
 * Implements Parts I, II, and IV of "Student's English Grammar and Composition"
 * with 5-step lesson rhythm, 7 interactive exercise types, visual learning path,
 * mastery unlocking (>=60%), badges, daily challenges, and Parent/Teacher PDF reports.
 * CSP-Strict: uses delegated data-gs-action listeners (no inline onclick).
 */
class GrammarStudio {
  constructor() {
    this.book = null;
    this.subPage = 'hub'; // 'hub' | 'part1' | 'chapter' | 'part2' | 'part4' | 'dashboard' | 'parent'
    this.activeChapterId = 'ch-1';
    this.activeStep = 'learn'; // 'learn' | 'see' | 'try' | 'remember' | 'check' | 'test'
    this.activePart2Id = 'ch-17';
    this.activeAppendixKey = 'A';
    this.appendixSearch = '';
    this.ruleCardFlipped = false;

    // Quiz/Exercise state
    this.activeExerciseSet = [];
    this.exerciseIndex = 0;
    this.exerciseAnswers = {};
    this.exerciseFeedback = null;
    this.testResult = null;
    this.testTimerSec = 0;
    this.testTimerInterval = null;
    this.useTestTimer = false;
    this.isFinalAssessment = false;

    // Interactive widget state for drag-sort / match-columns / error-spot
    this.sortOrder = [];
    this.matchLeftSelected = null;
    this.matchPairs = {};
    this.spotWrongSelected = null;

    // Part IV Random Free Quiz state
    this.part4Quiz = null;
    this.part4QuizIdx = 0;
    this.part4QuizScore = 0;
    this.part4QuizAnswered = null;

    // Session timing
    this.sessionStartMs = Date.now();
    this.progress = this.loadLocalProgress();
    this._eventsBound = false;
    this.drawerOpen = false;
    this.theme = localStorage.getItem('gs_theme') || 'auto';
  }

  getStorageKey() {
    const uid = window.api?.currentUser?.id || 'guest';
    return `talenthunt_grammar_progress_${uid}`;
  }

  loadLocalProgress() {
    try {
      const raw = localStorage.getItem(this.getStorageKey());
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return {
      unlockedChapters: ['ch-1'],
      chapterScores: {},
      chapterStars: {},
      lessonStepsDone: {},
      weakChapters: [],
      savedRuleCards: [],
      badges: [],
      streakDays: 1,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      timeSpentSeconds: 0,
      finalAssessmentScore: null
    };
  }

  saveProgress() {
    const elapsed = Math.floor((Date.now() - this.sessionStartMs) / 1000);
    if (elapsed > 0) {
      this.progress.timeSpentSeconds = (this.progress.timeSpentSeconds || 0) + elapsed;
      this.sessionStartMs = Date.now();
    }
    const today = new Date().toISOString().slice(0, 10);
    if (this.progress.lastActiveDate !== today) {
      this.progress.streakDays = (this.progress.streakDays || 1) + 1;
      this.progress.lastActiveDate = today;
    }
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(this.progress));
    } catch { /* ignore */ }

    if (window.api?.token && !window.api?.currentUser?.is_guest) {
      window.api.saveGrammarProgress(this.progress).catch(() => {});
    }
  }

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async init() {
    this.bindEvents();
    this.progress = this.loadLocalProgress();
    const root = document.getElementById('grammar-studio-root');
    if (!root) return;

    if (!this.book) {
      try {
        const data = await window.api.getGrammarBook();
        this.book = data.book;
      } catch (err) {
        root.innerHTML = `<div class="gs-road-unit"><p style="color:#dc2626;">Unable to load Grammar Studio: ${this.escapeHtml(err.message)}</p></div>`;
        return;
      }
    }

    if (window.api?.token && !window.api?.currentUser?.is_guest) {
      try {
        const remote = await window.api.getGrammarProgress();
        if (remote && remote.progress) {
          this.progress = { ...this.progress, ...remote.progress };
          localStorage.setItem(this.getStorageKey(), JSON.stringify(this.progress));
        }
      } catch { /* offline fallback */ }
    }

    this.render();
  }

  bindEvents() {
    if (this._eventsBound) return;
    this._eventsBound = true;
    const root = document.getElementById('grammar-studio-root');
    if (!root) return;

    root.addEventListener('click', (e) => {
      const target = e.target.closest('[data-gs-action]');
      if (!target) return;
      const action = target.getAttribute('data-gs-action');
      const val = target.getAttribute('data-gs-val');
      const val2 = target.getAttribute('data-gs-val2');
      this.handleAction(action, val, val2, target);
    });

    root.addEventListener('input', (e) => {
      if (e.target.id === 'gs-appendix-search') {
        this.appendixSearch = e.target.value;
        this.renderAppendixTableOnly();
      }
    });
  }

  handleAction(action, val, val2) {
    if (window.soundFX) window.soundFX.playClick();
    switch (action) {
      case 'nav':
        this.clearTestTimer();
        this.drawerOpen = false;
        this.subPage = val;
        this.render();
        break;
      case 'toggle-drawer':
        this.drawerOpen = !this.drawerOpen;
        this.render();
        break;
      case 'close-drawer':
        this.drawerOpen = false;
        this.render();
        break;
      case 'toggle-theme': {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('gs_theme', this.theme); } catch { /* ignore */ }
        this.render();
        break;
      }
      case 'open-chapter':
        this.drawerOpen = false;
        if (!this.isChapterUnlocked(val)) {
          alert('Complete the previous chapter test with 60% or more to unlock this chapter!');
          return;
        }
        this.activeChapterId = val;
        this.activeStep = 'learn';
        this.ruleCardFlipped = false;
        this.testResult = null;
        this.subPage = 'chapter';
        this.render();
        break;
      case 'step':
        this.clearTestTimer();
        this.activeStep = val;
        this.exerciseFeedback = null;
        this.testResult = null;
        if (val === 'try') this.loadExerciseSet(this.getActiveChapter().try, false);
        else if (val === 'check') this.loadExerciseSet(this.getActiveChapter().check, false);
        else if (val === 'test') this.loadExerciseSet(this.getActiveChapter().test, true);
        this.render();
        break;
      case 'flip-card':
        this.ruleCardFlipped = !this.ruleCardFlipped;
        this.render();
        break;
      case 'save-card': {
        const ch = this.getActiveChapter();
        if (!this.progress.savedRuleCards.some(c => c.id === ch.id)) {
          this.progress.savedRuleCards.push({ id: ch.id, title: ch.title, back: ch.remember.back });
          this.saveProgress();
        }
        this.render();
        break;
      }
      case 'toggle-timer':
        this.useTestTimer = !this.useTestTimer;
        this.render();
        break;
      case 'answer-choice':
        this.submitExerciseAnswer(val);
        break;
      case 'submit-fill-typed': {
        const inp = document.getElementById('gs-fill-input');
        if (inp && inp.value.trim()) this.submitExerciseAnswer(inp.value.trim());
        break;
      }
      case 'sort-pick': {
        const idx = parseInt(val, 10);
        if (!this.sortOrder.includes(idx)) this.sortOrder.push(idx);
        this.render();
        break;
      }
      case 'sort-reset':
        this.sortOrder = [];
        this.render();
        break;
      case 'sort-submit': {
        const ex = this.activeExerciseSet[this.exerciseIndex];
        const built = this.sortOrder.map(i => ex.words[i]).join(' ');
        this.submitExerciseAnswer(built);
        break;
      }
      case 'spot-word':
        this.spotWrongSelected = val;
        this.render();
        break;
      case 'match-left':
        this.matchLeftSelected = val;
        this.render();
        break;
      case 'match-right':
        if (this.matchLeftSelected) {
          this.matchPairs[this.matchLeftSelected] = val;
          this.matchLeftSelected = null;
          this.render();
        }
        break;
      case 'match-submit': {
        const ex = this.activeExerciseSet[this.exerciseIndex];
        const allCorrect = ex.pairs.every(p => this.matchPairs[p.left] === p.right);
        this.submitExerciseAnswer(allCorrect ? '__MATCH_OK__' : '__MATCH_ERR__', allCorrect);
        break;
      }
      case 'next-ex':
        this.nextExercise();
        break;
      case 'retry-weak':
        this.retryWeakOnly();
        break;
      case 'start-final-test':
        this.startFinalAssessment();
        break;
      case 'print-grammar-cert':
        this.printGrammarCertificate();
        break;
      case 'open-part2-ch':
        this.activePart2Id = val;
        this.loadExerciseSet(this.getActivePart2Chapter().exercise || [], false);
        this.render();
        break;
      case 'speak-text':
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(val || '');
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        }
        break;
      case 'open-appendix':
        this.activeAppendixKey = val;
        this.appendixSearch = '';
        this.render();
        break;
      case 'start-part4-quiz':
        this.startPart4RandomQuiz();
        break;
      case 'answer-part4':
        this.answerPart4Question(val);
        break;
      case 'next-part4':
        this.part4QuizIdx++;
        this.part4QuizAnswered = null;
        this.render();
        break;
      case 'reveal-daily-fix': {
        const box = document.getElementById('gs-daily-fix-answer');
        if (box) box.style.display = 'block';
        break;
      }
      case 'export-pdf':
        window.print();
        break;
    }
  }

  isChapterUnlocked(chId) {
    if (window.api?.currentUser?.is_admin || window.api?.adminToken) return true;
    if (chId === 'ch-1') return true;
    return (this.progress.unlockedChapters || ['ch-1']).includes(chId);
  }

  getActiveChapter() {
    return this.book.part1.chapters.find(c => c.id === this.activeChapterId) || this.book.part1.chapters[0];
  }

  getActivePart2Chapter() {
    return this.book.part2.chapters.find(c => c.id === this.activePart2Id) || this.book.part2.chapters[0];
  }

  loadExerciseSet(list, isTimedTest) {
    this.activeExerciseSet = Array.isArray(list) ? list : [];
    this.exerciseIndex = 0;
    this.exerciseAnswers = {};
    this.exerciseFeedback = null;
    this.testResult = null;
    this.sortOrder = [];
    this.matchLeftSelected = null;
    this.matchPairs = {};
    this.spotWrongSelected = null;
    this.isFinalAssessment = false;

    this.clearTestTimer();
    if (isTimedTest && this.useTestTimer && this.activeExerciseSet.length > 0) {
      this.testTimerSec = this.activeExerciseSet.length * 45;
      this.testTimerInterval = setInterval(() => {
        this.testTimerSec--;
        const tEl = document.getElementById('gs-test-timer');
        if (tEl) {
          const m = Math.floor(this.testTimerSec / 60);
          const s = String(this.testTimerSec % 60).padStart(2, '0');
          tEl.textContent = `⏱️ ${m}:${s}`;
        }
        if (this.testTimerSec <= 0) {
          this.clearTestTimer();
          this.finishExerciseSet();
        }
      }, 1000);
    }
  }

  clearTestTimer() {
    if (this.testTimerInterval) {
      clearInterval(this.testTimerInterval);
      this.testTimerInterval = null;
    }
  }

  submitExerciseAnswer(userAns, explicitBool = null) {
    const ex = this.activeExerciseSet[this.exerciseIndex];
    if (!ex || this.exerciseFeedback) return;

    let isCorrect = false;
    if (explicitBool !== null) {
      isCorrect = explicitBool;
    } else if (ex.type === 'error-spot') {
      const pickedWordOk = !ex.wrongWord || !this.spotWrongSelected || this.spotWrongSelected.toLowerCase().includes(ex.wrongWord.toLowerCase().replace(/[.,?]/g, ''));
      isCorrect = pickedWordOk && String(userAns).trim().toLowerCase() === String(ex.correction).trim().toLowerCase();
    } else {
      isCorrect = String(userAns).trim().toLowerCase() === String(ex.answer).trim().toLowerCase();
    }

    if (window.soundFX) {
      if (isCorrect) window.soundFX.playCorrect();
      else window.soundFX.playWrong();
    }

    this.exerciseAnswers[this.exerciseIndex] = { userAns, isCorrect, ex };
    this.exerciseFeedback = {
      isCorrect,
      correctText: ex.correction || ex.answer || 'Matched',
      explanation: ex.explanation || ''
    };
    this.render();
  }

  nextExercise() {
    this.exerciseFeedback = null;
    this.sortOrder = [];
    this.matchLeftSelected = null;
    this.matchPairs = {};
    this.spotWrongSelected = null;

    if (this.exerciseIndex + 1 < this.activeExerciseSet.length) {
      this.exerciseIndex++;
      this.render();
    } else {
      this.finishExerciseSet();
    }
  }

  finishExerciseSet() {
    this.clearTestTimer();
    const total = this.activeExerciseSet.length || 1;
    const entries = Object.values(this.exerciseAnswers);
    const correctCount = entries.filter(e => e.isCorrect).length;
    const pct = Math.round((correctCount / total) * 100);
    const weakItems = entries.filter(e => !e.isCorrect).map(e => e.ex);

    const ch = this.getActiveChapter();
    if (this.isFinalAssessment) {
      this.progress.finalAssessmentScore = Math.max(this.progress.finalAssessmentScore || 0, pct);
      if (pct >= 60 && !this.progress.badges.includes('Grammar Champion')) {
        this.progress.badges.push('Grammar Champion');
      }
      this.saveProgress();
    } else if (this.subPage === 'chapter' && (this.activeStep === 'test' || this.activeStep === 'check')) {
      const prev = this.progress.chapterScores[ch.id] || 0;
      this.progress.chapterScores[ch.id] = Math.max(prev, pct);
      const stars = pct >= 90 ? 3 : (pct >= 80 ? 2 : (pct >= 60 ? 1 : 0));
      this.progress.chapterStars[ch.id] = Math.max(this.progress.chapterStars[ch.id] || 0, stars);

      if (pct >= 60) {
        const allChs = this.book.part1.chapters;
        const idx = allChs.findIndex(c => c.id === ch.id);
        if (idx >= 0 && idx + 1 < allChs.length) {
          const nextId = allChs[idx + 1].id;
          if (!this.progress.unlockedChapters.includes(nextId)) {
            this.progress.unlockedChapters.push(nextId);
          }
        }
        if (ch.badgeName && !this.progress.badges.includes(ch.badgeName)) {
          this.progress.badges.push(ch.badgeName);
        }
        this.progress.weakChapters = (this.progress.weakChapters || []).filter(w => w !== ch.id);
        if (window.soundFX) window.soundFX.playFanfare();
      } else if (!this.progress.weakChapters.includes(ch.id)) {
        this.progress.weakChapters.push(ch.id);
      }
      this.saveProgress();
    }

    this.testResult = { total, correctCount, pct, weakItems };
    this.render();
  }

  retryWeakOnly() {
    if (!this.testResult || !this.testResult.weakItems.length) return;
    this.loadExerciseSet(this.testResult.weakItems, false);
    this.render();
  }

  startFinalAssessment() {
    const allQs = this.book.part1.chapters.map(ch => ({ ...ch.test[0], chapterTitle: ch.title }));
    this.subPage = 'chapter';
    this.activeStep = 'test';
    this.loadExerciseSet(allQs, true);
    this.isFinalAssessment = true;
    this.render();
  }

  printGrammarCertificate() {
    const name = window.api?.currentUser?.display_name || 'Champion Learner';
    const score = this.progress.finalAssessmentScore || 80;
    if (window.certRenderer && typeof window.certRenderer.openCertificate === 'function') {
      window.certRenderer.openCertificate({
        studentName: name,
        examTitle: "Student's English Grammar & Composition — Final Assessment",
        scorePercent: score,
        dateStr: new Date().toLocaleDateString()
      });
    } else {
      window.print();
    }
  }

  async startPart4RandomQuiz() {
    this.subPage = 'part4';
    try {
      const data = await window.api.getGrammarRandomQuiz(10);
      this.part4Quiz = data.questions || [];
      this.part4QuizIdx = 0;
      this.part4QuizScore = 0;
      this.part4QuizAnswered = null;
      this.render();
    } catch (err) {
      alert('Could not generate Appendices quiz: ' + err.message);
    }
  }

  answerPart4Question(choice) {
    if (this.part4QuizAnswered) return;
    const q = this.part4Quiz[this.part4QuizIdx];
    const ok = String(choice) === String(q.answer);
    if (ok) this.part4QuizScore++;
    if (window.soundFX) ok ? window.soundFX.playCorrect() : window.soundFX.playWrong();
    this.part4QuizAnswered = { ok, choice, answer: q.answer, explanation: q.explanation };
    this.render();
  }

  render() {
    const root = document.getElementById('grammar-studio-root');
    if (!root || !this.book) return;

    if (this.theme === 'dark' || this.theme === 'light') {
      root.setAttribute('data-theme', this.theme);
    } else {
      root.removeAttribute('data-theme');
    }

    const chapters = this.book.part1.chapters;
    const totalStars = Object.values(this.progress.chapterStars || {}).reduce((a, b) => a + b, 0);
    const masteredCount = chapters.filter(c => (this.progress.chapterScores[c.id] || 0) >= 60).length;
    const overallPct = Math.round((masteredCount / chapters.length) * 100);
    const userAvatar = window.api?.currentUser?.avatar || '🦁';

    const headerHtml = `
      <header class="gs-header gs-no-print">
        <div class="gs-logo">
          <button type="button" class="gs-btn gs-btn-outline gs-drawer-btn" style="min-height:40px;padding:6px 10px;" data-gs-action="toggle-drawer" aria-label="Open chapter menu">☰</button>
          <span>✍️ Grammar Studio</span>
        </div>
        <div class="gs-header-actions">
          <span class="gs-star-pill" title="Total Stars Earned">⭐ ${totalStars}</span>
          <button type="button" class="gs-btn gs-btn-outline" style="min-height:40px;padding:6px 10px;" data-gs-action="toggle-theme" aria-label="Toggle light or dark theme">${this.theme === 'dark' ? '☀️' : '🌙'}</button>
          <button type="button" class="gs-btn gs-btn-outline" style="min-height:40px;padding:6px 10px;" data-gs-action="nav" data-gs-val="dashboard" aria-label="Learner profile and progress">👤</button>
        </div>
      </header>
    `;

    const sidebarHtml = `
      <div class="gs-drawer-backdrop ${this.drawerOpen ? 'open' : ''}" data-gs-action="close-drawer"></div>
      <aside class="gs-sidebar ${this.drawerOpen ? 'drawer-open' : ''} gs-no-print" aria-label="Chapters navigation">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:0.9rem;color:var(--ink-soft);text-transform:uppercase;letter-spacing:0.5px;">Navigation</strong>
          ${this.drawerOpen ? `<button type="button" class="gs-btn gs-btn-outline" style="min-height:36px;padding:4px 10px;" data-gs-action="close-drawer">✕</button>` : ''}
        </div>
        <button type="button" class="gs-chapter-link ${this.subPage === 'hub' ? 'active' : ''}" data-gs-action="nav" data-gs-val="hub"><span>🏠 Grammar Hub</span></button>
        <button type="button" class="gs-chapter-link ${this.subPage === 'part1' ? 'active' : ''}" data-gs-action="nav" data-gs-val="part1"><span>🗺️ Learning Path</span></button>
        <button type="button" class="gs-chapter-link ${this.subPage === 'part2' ? 'active' : ''}" data-gs-action="nav" data-gs-val="part2"><span>✍️ Part II: Composition</span></button>
        <button type="button" class="gs-chapter-link ${this.subPage === 'part4' ? 'active' : ''}" data-gs-action="nav" data-gs-val="part4"><span>📚 Part III: Appendices (A–E)</span></button>
        <button type="button" class="gs-chapter-link ${this.subPage === 'parent' ? 'active' : ''}" data-gs-action="nav" data-gs-val="parent"><span>👩‍🏫 Parent Report</span></button>
        <hr style="border:none;border-top:1px dotted var(--border);margin:12px 0;">
        <strong style="font-size:0.82rem;color:var(--ink-soft);display:block;margin-bottom:8px;">PART I CHAPTERS</strong>
        ${chapters.map(ch => {
          const unlocked = this.isChapterUnlocked(ch.id);
          const isActive = this.subPage === 'chapter' && this.activeChapterId === ch.id;
          return `
            <button type="button" class="gs-chapter-link ${isActive ? 'active' : ''} ${!unlocked ? 'locked' : ''}" data-gs-action="open-chapter" data-gs-val="${ch.id}">
              <span>${ch.number}. ${this.escapeHtml(ch.title)}</span>
              <span>${unlocked ? ((this.progress.chapterStars[ch.id] || 0) > 0 ? '⭐' + this.progress.chapterStars[ch.id] : '→') : '🔒'}</span>
            </button>
          `;
        }).join('')}
      </aside>
    `;

    const rightPanelHtml = `
      <aside class="gs-progress gs-no-print" aria-label="Progress summary">
        <div class="gs-panel gs-panel--result" style="text-align:center;">
          <div class="gs-progress-ring" data-label="${overallPct}%" style="margin:0 auto 10px;background:conic-gradient(var(--success) calc(${overallPct} * 1%), var(--surface-2) 0);">
            <div class="gs-progress-ring-inner">${overallPct}%</div>
          </div>
          <h4 style="margin:0 0 4px;">Mastery Progress</h4>
          <p style="font-size:var(--fs-sm);color:var(--ink-soft);margin:0;">${masteredCount} of ${chapters.length} Chapters Mastered</p>
        </div>
        <div class="gs-panel gs-panel--practice">
          <h4 style="margin-top:0;">🔥 Streak &amp; Badges</h4>
          <p style="margin:0 0 8px;font-weight:700;">Streak: ${this.progress.streakDays || 1} Day(s) &bull; ⭐ ${totalStars} Stars</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${(this.progress.badges || []).length ? this.progress.badges.map(b => `<span class="gs-badge-pill">🏅 ${this.escapeHtml(b)}</span>`).join('') : '<span style="font-size:0.84rem;color:var(--ink-soft);">Pass a Chapter Test (≥60%) to unlock badges!</span>'}
          </div>
        </div>
        <div class="gs-panel gs-panel--rule">
          <h4 style="margin-top:0;">🧠 Saved Rule Cards (${(this.progress.savedRuleCards || []).length})</h4>
          ${(this.progress.savedRuleCards || []).length ? this.progress.savedRuleCards.slice(0, 3).map(c => `
            <div class="gs-rule-card-dashed" style="margin-bottom:8px;padding:10px;text-align:left;font-size:0.82rem;">
              <strong>${this.escapeHtml(c.title)}</strong>
              <div style="white-space:pre-line;margin-top:4px;">${this.escapeHtml(c.back)}</div>
            </div>
          `).join('') : '<p style="font-size:0.84rem;color:var(--ink-soft);margin:0;">Save Rule Cards inside lessons for quick revision.</p>'}
        </div>
      </aside>
    `;

    const bottomNavHtml = `
      <nav class="gs-bottom-nav gs-no-print" aria-label="Mobile grammar navigation">
        <button type="button" class="${this.subPage === 'hub' ? 'active' : ''}" data-gs-action="nav" data-gs-val="hub"><span>🏠</span><span>Home</span></button>
        <button type="button" class="${this.subPage === 'part1' || this.subPage === 'chapter' ? 'active' : ''}" data-gs-action="nav" data-gs-val="part1"><span>📘</span><span>Chapters</span></button>
        <button type="button" class="${this.subPage === 'part4' ? 'active' : ''}" data-gs-action="start-part4-quiz"><span>⚡</span><span>Practice</span></button>
        <button type="button" class="${this.subPage === 'dashboard' ? 'active' : ''}" data-gs-action="nav" data-gs-val="dashboard"><span>📊</span><span>Progress</span></button>
      </nav>
    `;

    let bodyHtml = '';
    if (this.subPage === 'hub') bodyHtml = this.renderHub();
    else if (this.subPage === 'part1') bodyHtml = this.renderPart1Road();
    else if (this.subPage === 'chapter') bodyHtml = this.renderChapterWorkspace();
    else if (this.subPage === 'part2') bodyHtml = this.renderPart2();
    else if (this.subPage === 'part4') bodyHtml = this.renderPart4();
    else if (this.subPage === 'dashboard') bodyHtml = this.renderDashboard();
    else if (this.subPage === 'parent') bodyHtml = this.renderParentReport();

    root.innerHTML = `
      <div class="gs-app">
        ${headerHtml}
        ${sidebarHtml}
        <main class="gs-main">${bodyHtml}</main>
        ${rightPanelHtml}
        ${bottomNavHtml}
      </div>
    `;
  }

  renderHub() {
    const daily = this.book.daily;
    return `
      <!-- Two Square Cards: Part I & Part II -->
      <div class="gs-square-grid">
        <div class="gs-square-card" data-gs-action="nav" data-gs-val="part1" style="background: linear-gradient(135deg, #fffdf7 0%, #eff6ff 100%);">
          <div>
            <span class="book-badge" style="background:#17477f;color:#fff;">Part I &bull; 16 Chapters &bull; 4 Units</span>
            <h3 style="font-family:Georgia,serif;color:var(--navy);font-size:1.55rem;margin:14px 0 8px;">📘 English Grammar</h3>
            <p style="color:#475569;font-size:0.94rem;line-height:1.55;">
              Travel the Visual Learning Path from <em>The Sentence</em> to <em>Direct &amp; Indirect Speech</em> with colour-coded examples, 5-step lessons, 7 exercise types, and chapter tests.
            </p>
          </div>
          <div style="font-weight:800;color:var(--navy);">Open Part I Learning Path &rarr;</div>
        </div>

        <div class="gs-square-card" data-gs-action="nav" data-gs-val="part2" style="background: linear-gradient(135deg, #fffdf7 0%, #fef3c7 100%);">
          <div>
            <span class="book-badge" style="background:#b45309;color:#fff;">Part II &bull; 5 Chapters (Ch. 17–21)</span>
            <h3 style="font-family:Georgia,serif;color:var(--navy);font-size:1.55rem;margin:14px 0 8px;">✍️ English Writing &amp; Composition</h3>
            <p style="color:#475569;font-size:0.94rem;line-height:1.55;">
              Master Paragraph Writing, Applications &amp; Letters, Moral Short Stories, Dialogues, and General English Structural Spelling Patterns.
            </p>
          </div>
          <div style="font-weight:800;color:#92400e;">Open Part II Composition Studio &rarr;</div>
        </div>
      </div>

      <!-- Third Clickable Topic: Part III — Appendices (A–E) + Free Random Quiz -->
      <div class="champion-bundle-card" style="margin-bottom:24px;">
        <div class="bundle-info">
          <span class="stage-badge" style="background:#25a78b;color:#fff;margin-bottom:6px;">Part III &bull; Appendices A–E &bull; Free Quiz</span>
          <h3>📚 Appendices Reference &amp; Free Random Quiz Generator</h3>
          <p>Explore Punctuation Marks, 26 Idioms &amp; Phrases, 28 One-Word Substitutes, 41 Commonly Misspelt Words, and the Grammar Glossary—or launch a random free quiz right now!</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" data-gs-action="nav" data-gs-val="part4">📖 Browse Appendices A–E</button>
          <button type="button" class="btn-amazon-kdp" style="width:auto;padding:10px 20px;" data-gs-action="start-part4-quiz">🎲 Take Free Appendices Quiz &rarr;</button>
        </div>
      </div>

      <!-- Daily Motivation: Word of the Day & Sentence Fix -->
      <div class="gs-daily-grid">
        <div class="gs-daily-card">
          <span class="book-badge">🌟 Word &amp; Idiom of the Day</span>
          <h4 style="font-family:Georgia,serif;color:var(--navy);margin:10px 0 4px;font-size:1.2rem;">${this.escapeHtml(daily.word_of_the_day.word)}</h4>
          <p style="color:#334155;font-size:0.9rem;margin:0 0 10px;"><em>Meaning:</em> ${this.escapeHtml(daily.word_of_the_day.meaning)}</p>
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;font-size:0.86rem;">
            <strong>Idiom:</strong> "${this.escapeHtml(daily.word_of_the_day.idiom)}" — ${this.escapeHtml(daily.word_of_the_day.idiom_meaning)}<br>
            <span style="color:#64748b;">Example: ${this.escapeHtml(daily.word_of_the_day.idiom_example)}</span>
          </div>
        </div>
        <div class="gs-daily-card">
          <span class="book-badge" style="background:#fee2e2;color:#b91c1c;">🩺 Daily Sentence Fix</span>
          <p style="color:#b91c1c;font-weight:700;margin:10px 0 8px;">✗ "${this.escapeHtml(daily.sentence_fix.wrong)}"</p>
          <button type="button" class="btn btn-sm btn-gold" data-gs-action="reveal-daily-fix">Reveal Correction</button>
          <div id="gs-daily-fix-answer" style="display:none;margin-top:10px;background:#ecfdf5;border:1px solid #a7f3d0;padding:10px;border-radius:10px;font-size:0.88rem;color:#065f46;">
            <strong>✓ ${this.escapeHtml(daily.sentence_fix.right)}</strong><br>
            <span>${this.escapeHtml(daily.sentence_fix.hint)}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderPart1Road() {
    const units = this.book.part1.units;
    const chapters = this.book.part1.chapters;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
        <div>
          <h3 style="font-family:Georgia,serif;color:var(--navy);margin:0;">Visual Learning Path (Chapters 1–16)</h3>
          <p style="color:#64748b;margin:4px 0 0;font-size:0.9rem;">Score <strong>60% or more</strong> on each Chapter Test to unlock the next level and earn 1–3 Stars!</p>
        </div>
        <button type="button" class="btn btn-gold btn-sm" data-gs-action="start-final-test">🏆 Take Final Assessment (All 16 Chapters)</button>
      </div>
      ${units.map(u => `
        <div class="gs-road-unit">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="font-size:1.1rem;color:var(--navy);">${u.icon} ${this.escapeHtml(u.title)}</strong>
            <span class="book-badge">🏅 Unit Badge: ${this.escapeHtml(u.badge)}</span>
          </div>
          <div class="gs-road-nodes">
            ${u.chapters.map(num => {
              const ch = chapters.find(c => c.number === num);
              if (!ch) return '';
              const unlocked = this.isChapterUnlocked(ch.id);
              const score = this.progress.chapterScores[ch.id] || 0;
              const stars = this.progress.chapterStars[ch.id] || 0;
              const starStr = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
              return `
                <div class="gs-level-node ${unlocked ? 'unlocked' : 'locked'}" data-gs-action="open-chapter" data-gs-val="${ch.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="book-badge">Level ${ch.number}</span>
                    <span style="color:#f59e0b;font-weight:800;">${unlocked ? starStr : '🔒 Locked'}</span>
                  </div>
                  <div style="font-weight:800;color:var(--navy);font-size:1rem;">${ch.icon} ${this.escapeHtml(ch.title)}</div>
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#64748b;">
                    <span>Best: ${score}%</span>
                    <span>${unlocked ? 'Open Lesson →' : 'Pass prev ≥60%'}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `).join('')}
    `;
  }

  renderChapterWorkspace() {
    const ch = this.getActiveChapter();
    const steps = [
      { id: 'learn', label: '1. 📖 Learn' },
      { id: 'see', label: '2. 🎨 See' },
      { id: 'try', label: '3. ⚡ Try' },
      { id: 'remember', label: '4. 🧠 Remember' },
      { id: 'check', label: '5. ✅ Check' },
      { id: 'test', label: '🏆 Chapter Test' }
    ];

    let content = '';
    if (this.activeStep === 'learn') {
      content = `
        <div class="gs-panel">
          <h3 style="margin-top:0;">${ch.icon} Chapter ${ch.number}: ${this.escapeHtml(ch.title)}</h3>
          <p style="font-size:var(--fs-base);line-height:1.7;">${this.escapeHtml(ch.learn.summary)}</p>
          <div class="gs-rule-card-dashed" style="text-align:left;margin:16px 0;cursor:default;">
            <strong>📌 Core Rule:</strong> ${this.escapeHtml(ch.learn.rule)}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="gs-btn gs-btn-outline" data-gs-action="speak-text" data-gs-val="${this.escapeHtml(ch.learn.summary + ' ' + ch.learn.rule)}">🎙️ Listen</button>
            <button type="button" class="gs-btn gs-btn-primary" data-gs-action="step" data-gs-val="see">Next: Colour-Coded Examples →</button>
          </div>
        </div>
      `;
    } else if (this.activeStep === 'see') {
      content = `
        <div class="gs-panel">
          <h3 style="margin-top:0;">🎨 Colour-Coded Examples</h3>
          <div style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:10px;">
            <span class="pos pos-noun">Noun</span>
            <span class="pos pos-verb">Verb</span>
            <span class="pos pos-adjective">Adjective</span>
            <span class="pos pos-adverb">Adverb</span>
            <span class="pos pos-preposition">Preposition</span>
            <span class="pos pos-conjunction">Conjunction</span>
            <span class="pos pos-pronoun">Pronoun</span>
          </div>
          ${ch.see.map(ex => `
            <div class="gs-example">
              <div>${ex.tokens.map(t => `<span class="pos pos-${t.pos || 'plain'}">${this.escapeHtml(t.text)}</span> `).join('')}</div>
              <div style="font-size:var(--fs-sm);color:var(--ink-soft);margin-top:6px;">💡 ${this.escapeHtml(ex.note)}</div>
            </div>
          `).join('')}
          <button type="button" class="gs-btn gs-btn-primary" data-gs-action="step" data-gs-val="try">Next: Try Mini-Exercises →</button>
        </div>
      `;
    } else if (this.activeStep === 'remember') {
      const saved = this.progress.savedRuleCards.some(c => c.id === ch.id);
      content = `
        <div class="gs-panel gs-panel--rule">
          <h3 style="margin-top:0;">🧠 Rule Card (Click to Flip)</h3>
          <div class="gs-rule-card-dashed" data-gs-action="flip-card">
            <div style="font-size:0.8rem;text-transform:uppercase;letter-spacing:1px;color:var(--info);font-weight:800;margin-bottom:8px;">
              ${this.ruleCardFlipped ? 'Answer / Summary' : 'Rule Question — Tap to Flip'}
            </div>
            <div style="font-size:1.15rem;font-weight:700;white-space:pre-line;">
              ${this.escapeHtml(this.ruleCardFlipped ? ch.remember.back : ch.remember.front)}
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
            <button type="button" class="gs-btn gs-btn-outline" data-gs-action="save-card">${saved ? '✓ Saved to Revision Deck' : '💾 Save Rule Card'}</button>
            <button type="button" class="gs-btn gs-btn-primary" data-gs-action="step" data-gs-val="check">Next: Lesson Check →</button>
          </div>
        </div>
      `;
    } else {
      content = this.renderExerciseRunner(ch);
    }

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">
        <button type="button" class="gs-btn gs-btn-outline" style="min-height:42px;padding:6px 14px;" data-gs-action="nav" data-gs-val="part1">← Learning Path</button>
        <strong>${this.isFinalAssessment ? '🏆 Final Assessment (All Chapters)' : `Chapter ${ch.number}: ${this.escapeHtml(ch.title)}`}</strong>
      </div>
      ${!this.isFinalAssessment ? `
        <div class="gs-tabs" role="tablist" aria-label="Lesson steps">
          ${steps.map(s => `<button type="button" class="gs-tab" role="tab" aria-selected="${this.activeStep === s.id ? 'true' : 'false'}" data-gs-action="step" data-gs-val="${s.id}">${s.label}</button>`).join('')}
        </div>
      ` : ''}
      ${content}
    `;
  }

  renderExerciseRunner(ch) {
    if (this.testResult) {
      const r = this.testResult;
      const passed = r.pct >= 60;
      return `
        <div class="gs-road-unit" style="text-align:center;">
          <div style="font-size:2.6rem;">${passed ? '🏆' : '💪'}</div>
          <h3 style="font-family:Georgia,serif;color:var(--navy);margin:8px 0;">Score: ${r.correctCount} / ${r.total} (${r.pct}%)</h3>
          <p style="color:${passed ? '#15803d' : '#b45309'};font-weight:700;">
            ${passed ? 'Great job! 60%+ achieved — next level & badge unlocked!' : 'Score below 60%. Practise your weak questions and try again!'}
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:16px 0;">
            ${r.weakItems.length > 0 ? `<button type="button" class="btn btn-gold btn-sm" data-gs-action="retry-weak">🎯 Practise Weak Areas Only (${r.weakItems.length})</button>` : ''}
            ${this.isFinalAssessment && passed ? `<button type="button" class="btn btn-primary btn-sm" data-gs-action="print-grammar-cert">🖨️ Print Certificate</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" data-gs-action="nav" data-gs-val="part1">← Back to Learning Path</button>
          </div>
          <div style="text-align:left;margin-top:16px;">
            ${Object.values(this.exerciseAnswers).map((a, idx) => `
              <div style="padding:10px;border-radius:10px;margin-bottom:8px;background:${a.isCorrect ? '#f0fdf4' : '#fef2f2'};border:1px solid ${a.isCorrect ? '#bbf7d0' : '#fecaca'};font-size:0.88rem;">
                <strong>Q${idx + 1}:</strong> ${this.escapeHtml(a.ex.prompt)}<br>
                <span>Your answer: <strong>${this.escapeHtml(a.userAns)}</strong> ${a.isCorrect ? '✓' : `✗ (Correct: ${this.escapeHtml(a.ex.correction || a.ex.answer || 'Matched')})`}</span><br>
                <span style="color:#475569;">${this.escapeHtml(a.ex.explanation || '')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    const ex = this.activeExerciseSet[this.exerciseIndex];
    if (!ex) return '<div class="gs-road-unit">No exercises loaded.</div>';

    let interactiveHtml = '';
    if (ex.type === 'true-false') {
      interactiveHtml = ['True', 'False'].map(opt =>
        `<button type="button" class="gs-word-chip" data-gs-action="answer-choice" data-gs-val="${opt}">${opt}</button>`
      ).join('');
    } else if (ex.type === 'fill-blank' || ex.type === 'transform') {
      if (ex.options && ex.options.length) {
        interactiveHtml = ex.options.map(opt =>
          `<button type="button" class="gs-word-chip" data-gs-action="answer-choice" data-gs-val="${this.escapeHtml(opt)}">${this.escapeHtml(opt)}</button>`
        ).join('');
      } else {
        interactiveHtml = `
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" id="gs-fill-input" class="form-control" style="max-width:260px;" placeholder="Type your answer...">
            <button type="button" class="btn btn-gold btn-sm" data-gs-action="submit-fill-typed">Check</button>
          </div>
        `;
      }
    } else if (ex.type === 'tap-select') {
      interactiveHtml = `<p style="font-size:0.84rem;color:#64748b;">Tap the target word:</p>` +
        ex.words.map(w => `<button type="button" class="gs-word-chip" data-gs-action="answer-choice" data-gs-val="${this.escapeHtml(w)}">${this.escapeHtml(w)}</button>`).join('');
    } else if (ex.type === 'error-spot') {
      interactiveHtml = `
        <p style="font-size:0.84rem;color:#64748b;">Step 1: Tap the wrong word in the sentence:</p>
        <div style="margin-bottom:10px;">
          ${ex.words.map(w => `<button type="button" class="gs-word-chip ${this.spotWrongSelected === w ? 'selected' : ''}" data-gs-action="spot-word" data-gs-val="${this.escapeHtml(w)}">${this.escapeHtml(w)}</button>`).join('')}
        </div>
        ${this.spotWrongSelected ? `
          <p style="font-size:0.84rem;color:#64748b;">Step 2: Choose the correct replacement:</p>
          <div>${ex.options.map(opt => `<button type="button" class="gs-word-chip" data-gs-action="answer-choice" data-gs-val="${this.escapeHtml(opt)}">${this.escapeHtml(opt)}</button>`).join('')}</div>
        ` : ''}
      `;
    } else if (ex.type === 'drag-sort') {
      const built = this.sortOrder.map(i => ex.words[i]).join(' ');
      interactiveHtml = `
        <div style="min-height:42px;padding:10px;background:#f8fafc;border:1.5px dashed #94a3b8;border-radius:10px;margin-bottom:10px;font-weight:700;color:var(--navy);">
          ${built ? this.escapeHtml(built) : '<span style="color:#94a3b8;">Tap words below in order...</span>'}
        </div>
        <div style="margin-bottom:10px;">
          ${ex.words.map((w, i) => `<button type="button" class="gs-word-chip ${this.sortOrder.includes(i) ? 'selected' : ''}" data-gs-action="sort-pick" data-gs-val="${i}">${this.escapeHtml(w)}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" data-gs-action="sort-reset">Reset</button>
          <button type="button" class="btn btn-gold btn-sm" data-gs-action="sort-submit">Submit Order</button>
        </div>
      `;
    } else if (ex.type === 'match-columns') {
      const rights = ex.pairs.map(p => p.right);
      interactiveHtml = `
        <p style="font-size:0.84rem;color:#64748b;">Tap a left item, then tap its matching right item:</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
          <div>
            ${ex.pairs.map(p => `<button type="button" class="gs-word-chip ${this.matchLeftSelected === p.left ? 'selected' : ''}" style="display:block;width:100%;text-align:left;" data-gs-action="match-left" data-gs-val="${this.escapeHtml(p.left)}">${this.escapeHtml(p.left)} ${this.matchPairs[p.left] ? `→ <em>${this.escapeHtml(this.matchPairs[p.left])}</em>` : ''}</button>`).join('')}
          </div>
          <div>
            ${rights.map(r => `<button type="button" class="gs-word-chip" style="display:block;width:100%;text-align:left;" data-gs-action="match-right" data-gs-val="${this.escapeHtml(r)}">${this.escapeHtml(r)}</button>`).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-gold btn-sm" data-gs-action="match-submit">Check Matches</button>
      `;
    }

    const fb = this.exerciseFeedback;
    return `
      <div class="gs-road-unit">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <span class="book-badge">Question ${this.exerciseIndex + 1} of ${this.activeExerciseSet.length} &bull; ${this.escapeHtml(ex.type)}</span>
          <div style="display:flex;gap:8px;align-items:center;">
            ${this.activeStep === 'test' && this.exerciseIndex === 0 ? `<button type="button" class="btn btn-outline btn-sm" data-gs-action="toggle-timer">${this.useTestTimer ? '⏱️ Timer: ON' : '⏱️ Timer: OFF'}</button>` : ''}
            ${this.useTestTimer ? `<span id="gs-test-timer" class="book-badge" style="background:#fef3c7;color:#92400e;">⏱️ ${Math.floor(this.testTimerSec / 60)}:${String(this.testTimerSec % 60).padStart(2, '0')}</span>` : ''}
          </div>
        </div>
        <h4 style="color:var(--navy);font-size:1.08rem;margin:0 0 14px;">${this.escapeHtml(ex.prompt)}</h4>
        <div>${interactiveHtml}</div>
        ${fb ? `
          <div style="margin-top:16px;padding:12px 16px;border-radius:12px;background:${fb.isCorrect ? '#ecfdf5' : '#fef2f2'};border:1.5px solid ${fb.isCorrect ? '#6ee7b7' : '#fca5a5'};">
            <strong>${fb.isCorrect ? '✓ Correct!' : `✗ Not quite. Correct answer: ${this.escapeHtml(fb.correctText)}`}</strong>
            <p style="margin:6px 0 10px;font-size:0.9rem;color:#334155;">${this.escapeHtml(fb.explanation)}</p>
            <button type="button" class="btn btn-primary btn-sm" data-gs-action="next-ex">
              ${this.exerciseIndex + 1 < this.activeExerciseSet.length ? 'Next Question →' : 'See Results →'}
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  renderPart2() {
    const chapters = this.book.part2.chapters;
    const ch = this.getActivePart2Chapter();
    if (this.activeExerciseSet.length === 0 && ch.exercise) {
      this.activeExerciseSet = ch.exercise;
      this.exerciseIndex = 0;
    }
    return `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">
        ${chapters.map(c => `<button type="button" class="gs-step-pill ${c.id === ch.id ? 'active' : ''}" data-gs-action="open-part2-ch" data-gs-val="${c.id}">${c.icon} Ch. ${c.number}: ${this.escapeHtml(c.title)}</button>`).join('')}
      </div>
      <div class="gs-road-unit">
        <h3 style="font-family:Georgia,serif;color:var(--navy);margin-top:0;">${ch.icon} Chapter ${ch.number}: ${this.escapeHtml(ch.title)}</h3>
        <p style="color:#334155;">${this.escapeHtml(ch.summary)}</p>
        <ul style="color:#475569;font-size:0.92rem;padding-left:20px;">
          ${ch.rules.map(r => `<li>${this.escapeHtml(r)}</li>`).join('')}
        </ul>
        <div style="display:grid;gap:14px;margin-top:16px;">
          ${ch.models.map(m => `
            <div style="background:#fffdf7;border:1.5px solid var(--border-gold);border-radius:14px;padding:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <strong style="color:var(--navy);font-size:1.02rem;">${this.escapeHtml(m.title)}</strong>
                <button type="button" class="btn btn-outline btn-sm" data-gs-action="speak-text" data-gs-val="${this.escapeHtml(m.text)}">🎙️ Listen</button>
              </div>
              <p style="white-space:pre-line;margin:0;color:#1e293b;line-height:1.65;font-size:0.93rem;">${this.escapeHtml(m.text)}</p>
            </div>
          `).join('')}
        </div>
      </div>
      ${this.renderExerciseRunner({ title: ch.title })}
    `;
  }

  renderPart4() {
    const apps = this.book.part4.appendices;
    const keys = ['A', 'B', 'C', 'D', 'E'];

    let quizHtml = '';
    if (this.part4Quiz && this.part4Quiz.length > 0) {
      if (this.part4QuizIdx >= this.part4Quiz.length) {
        quizHtml = `
          <div class="gs-road-unit" style="text-align:center;">
            <h3>🎉 Appendices Free Quiz Complete!</h3>
            <p style="font-size:1.1rem;font-weight:700;color:var(--navy);">Score: ${this.part4QuizScore} / ${this.part4Quiz.length}</p>
            <button type="button" class="btn btn-gold btn-sm" data-gs-action="start-part4-quiz">🎲 Generate Another Random Quiz</button>
          </div>
        `;
      } else {
        const q = this.part4Quiz[this.part4QuizIdx];
        const ans = this.part4QuizAnswered;
        quizHtml = `
          <div class="gs-road-unit" style="border-color:var(--gold);background:#fffdf7;">
            <span class="book-badge">Free Random Quiz &bull; Q${this.part4QuizIdx + 1}/${this.part4Quiz.length} &bull; ${this.escapeHtml(q.appendix)}</span>
            <h4 style="color:var(--navy);margin:10px 0;">${this.escapeHtml(q.prompt)}</h4>
            <div>
              ${q.options.map(opt => `<button type="button" class="gs-word-chip" data-gs-action="answer-part4" data-gs-val="${this.escapeHtml(opt)}">${this.escapeHtml(opt)}</button>`).join('')}
            </div>
            ${ans ? `
              <div style="margin-top:12px;padding:10px 14px;border-radius:10px;background:${ans.ok ? '#ecfdf5' : '#fef2f2'};">
                <strong>${ans.ok ? '✓ Correct!' : `✗ Answer: ${this.escapeHtml(ans.answer)}`}</strong>
                <p style="margin:4px 0 8px;font-size:0.88rem;">${this.escapeHtml(ans.explanation)}</p>
                <button type="button" class="btn btn-primary btn-sm" data-gs-action="next-part4">Next →</button>
              </div>
            ` : ''}
          </div>
        `;
      }
    }

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${keys.map(k => `<button type="button" class="gs-step-pill ${this.activeAppendixKey === k ? 'active' : ''}" data-gs-action="open-appendix" data-gs-val="${k}">${apps[k].icon} ${apps[k].code}: ${this.escapeHtml(apps[k].title)}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-gold btn-sm" data-gs-action="start-part4-quiz">🎲 Start Free Random Quiz (10 Qs)</button>
      </div>
      ${quizHtml}
      <div class="gs-road-unit">
        <input type="text" id="gs-appendix-search" class="form-control" style="max-width:340px;margin-bottom:14px;" value="${this.escapeHtml(this.appendixSearch)}" placeholder="🔍 Search ${this.escapeHtml(apps[this.activeAppendixKey].title)}...">
        <div id="gs-appendix-table-wrap">${this.buildAppendixTableHtml()}</div>
      </div>
    `;
  }

  renderAppendixTableOnly() {
    const el = document.getElementById('gs-appendix-table-wrap');
    if (el) el.innerHTML = this.buildAppendixTableHtml();
  }

  buildAppendixTableHtml() {
    const app = this.book.part4.appendices[this.activeAppendixKey];
    const q = (this.appendixSearch || '').toLowerCase().trim();
    const rows = app.items.filter(item => !q || JSON.stringify(item).toLowerCase().includes(q));
    return `
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
          <tbody>
            ${rows.map(item => `
              <tr style="border-bottom:1px solid #e2e8f0;">
                ${Object.values(item).map(v => `<td style="padding:10px 12px;">${this.escapeHtml(v)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  renderDashboard() {
    const chapters = this.book.part1.chapters;
    const totalStars = Object.values(this.progress.chapterStars || {}).reduce((a, b) => a + b, 0);
    return `
      <div class="gs-daily-grid">
        <div class="gs-daily-card"><strong>🔥 Streak</strong><div style="font-size:1.6rem;font-weight:800;color:var(--navy);">${this.progress.streakDays || 1} Day(s)</div></div>
        <div class="gs-daily-card"><strong>⭐ Total Stars</strong><div style="font-size:1.6rem;font-weight:800;color:#d97706;">${totalStars} / ${chapters.length * 3}</div></div>
        <div class="gs-daily-card"><strong>🏅 Badges Earned</strong><div style="font-size:0.95rem;font-weight:700;color:#0f766e;margin-top:6px;">${(this.progress.badges || []).length ? this.progress.badges.map(b => `<span class="book-badge" style="margin:2px;">${this.escapeHtml(b)}</span>`).join('') : 'Pass a Chapter Test (≥60%) to earn badges!'}</div></div>
      </div>
      <div class="gs-road-unit">
        <h3 style="font-family:Georgia,serif;color:var(--navy);margin-top:0;">Chapter-Wise Progress Rings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;">
          ${chapters.map(ch => {
            const pct = this.progress.chapterScores[ch.id] || 0;
            return `
              <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #e2e8f0;border-radius:12px;">
                <div class="gs-ring" style="background:conic-gradient(#f59e0b ${pct}%, #e2e8f0 0);">${pct}%</div>
                <div>
                  <strong style="font-size:0.86rem;color:var(--navy);display:block;">Ch. ${ch.number}: ${this.escapeHtml(ch.title)}</strong>
                  <span style="font-size:0.78rem;color:#64748b;">${'★'.repeat(this.progress.chapterStars[ch.id] || 0)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  renderParentReport() {
    const chapters = this.book.part1.chapters;
    const mins = Math.max(1, Math.round((this.progress.timeSpentSeconds || 60) / 60));
    const userName = window.api?.currentUser?.display_name || 'Learner';
    return `
      <div class="gs-road-unit">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h3 style="font-family:Georgia,serif;color:var(--navy);margin:0;">👩‍🏫 Parent &amp; Teacher Progress Report</h3>
            <p style="color:#64748b;margin:4px 0 0;">Learner: <strong>${this.escapeHtml(userName)}</strong> &bull; Time Spent: <strong>${mins} min(s)</strong> &bull; Streak: <strong>${this.progress.streakDays || 1} day(s)</strong></p>
          </div>
          <button type="button" class="btn btn-gold btn-sm gs-no-print" data-gs-action="export-pdf">🖨️ Export Report as PDF</button>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
          <thead>
            <tr style="background:#f8fafc;text-align:left;border-bottom:2px solid #cbd5e1;">
              <th style="padding:10px;">Chapter</th>
              <th style="padding:10px;">Best Score</th>
              <th style="padding:10px;">Stars</th>
              <th style="padding:10px;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${chapters.map(ch => {
              const sc = this.progress.chapterScores[ch.id] || 0;
              const st = this.progress.chapterStars[ch.id] || 0;
              const weak = (this.progress.weakChapters || []).includes(ch.id);
              return `
                <tr style="border-bottom:1px solid #e2e8f0;">
                  <td style="padding:8px 10px;">Ch. ${ch.number}: ${this.escapeHtml(ch.title)}</td>
                  <td style="padding:8px 10px;">${sc}%</td>
                  <td style="padding:8px 10px;">${'★'.repeat(st) || '—'}</td>
                  <td style="padding:8px 10px;">${sc >= 60 ? '✅ Mastered' : (weak ? '⚠️ Needs Practice' : '⏳ Pending')}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
}

window.grammarStudio = new GrammarStudio();
