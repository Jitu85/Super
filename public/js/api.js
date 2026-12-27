/**
 * TalentHunt API Client
 */
class ApiClient {
  constructor() {
    this.token = localStorage.getItem('talenthunt_token') || null;
    this.adminToken = localStorage.getItem('talenthunt_admin_token') || null;
    this.currentUser = JSON.parse(localStorage.getItem('talenthunt_user') || 'null');
    this.currentAdmin = JSON.parse(localStorage.getItem('talenthunt_admin') || 'null');
  }

  setSession(token, user) {
    this.token = token;
    this.currentUser = user;
    if (token && user && !user.is_admin) {
      // Never retain a stale admin session when signing in as a student
      this.setAdminSession(null, null);
    }
    if (token) {
      localStorage.setItem('talenthunt_token', token);
    } else {
      localStorage.removeItem('talenthunt_token');
    }
    if (user) {
      localStorage.setItem('talenthunt_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('talenthunt_user');
    }
  }

  setAdminSession(token, admin) {
    this.adminToken = token;
    this.currentAdmin = admin;
    if (token) {
      localStorage.setItem('talenthunt_admin_token', token);
    } else {
      localStorage.removeItem('talenthunt_admin_token');
    }
    if (admin) {
      localStorage.setItem('talenthunt_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('talenthunt_admin');
    }
  }

  logout() {
    this.setSession(null, null);
  }

  adminLogout() {
    this.setAdminSession(null, null);
  }

  async request(endpoint, options = {}, useAdmin = false) {
    let targetUrl = endpoint;
    if (!targetUrl.startsWith('/api/') && !targetUrl.startsWith('http')) {
      targetUrl = targetUrl.startsWith('/') ? `/api${targetUrl}` : `/api/${targetUrl}`;
    }

    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const authToken = useAdmin ? (this.adminToken || this.token) : this.token;
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
      const response = await fetch(targetUrl, {
        ...options,
        headers
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401 && (authToken || this.token)) {
          console.warn(`[Auth] Session invalid or expired on ${targetUrl}. Resetting stored token.`);
          if (useAdmin) {
            this.setAdminSession(null, null);
          } else {
            this.setSession(null, null);
          }
        }
        const err = new Error(data.message || data.error || 'Server request failed');
        err.status = response.status;
        err.data = data;
        throw err;
      }
      return data;
    } catch (err) {
      console.error(`API Error on ${targetUrl}:`, err);
      throw err;
    }
  }

  // Auth Methods
  async getMe() {
    if (!this.token) return null;
    try {
      const data = await this.request('/api/auth/me');
      if (data.user) {
        this.currentUser = data.user;
        localStorage.setItem('talenthunt_user', JSON.stringify(data.user));
      }
      return data.user;
    } catch (e) {
      this.logout();
      return null;
    }
  }

  async guestLogin(displayName, avatar) {
    const data = await this.request('/api/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ display_name: displayName, avatar })
    });
    this.setSession(data.token, data.user);
    return data;
  }

  async register(userData) {
    const data = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    this.setSession(data.token, data.user);
    return data;
  }

  async login(credentials) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    this.setSession(data.token, data.user);
    if (data.user && data.user.is_admin) {
      this.setAdminSession(data.token, data.user);
    }
    return data;
  }

  async getEnrolments() {
    return this.request('/api/auth/enrolments');
  }

  async enrolCourse(courseId) {
    return this.request('/api/auth/enrol-course', {
      method: 'POST',
      body: JSON.stringify({ course_id: courseId })
    });
  }

  async recoverPassword(payload) {
    return this.request('/api/auth/recover-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async updateProfile(profileData) {
    const data = await this.request('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    const updated = data.user || data.profile;
    if (updated) {
      this.currentUser = { ...(this.currentUser || {}), ...updated };
      localStorage.setItem('talenthunt_user', JSON.stringify(this.currentUser));
    }
    return data;
  }

  // Academic Profile Methods
  async getAcademicProfile() {
    return this.request('/api/auth/profile');
  }

  async updateAcademicProfile(profileData) {
    const data = await this.request('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    if (this.currentUser && data.profile) {
      this.currentUser = { ...this.currentUser, ...data.profile };
      localStorage.setItem('talenthunt_user', JSON.stringify(this.currentUser));
    }
    return data;
  }

  async changePassword(currentPassword, newPassword) {
    return this.request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
    });
  }

  // Hierarchical & Multimodal Content Methods
  async getClasses() {
    return this.request('/api/content/classes');
  }

  async getGradeHierarchy(grade) {
    return this.request(`/api/content/hierarchy/${grade}`);
  }

  async getMultimodalLesson(topicId) {
    return this.request(`/api/content/lesson-multimodal/${topicId}`);
  }

  // Analytics & Gamification Methods
  async getAnalytics() {
    return this.request('/api/progress/analytics');
  }

  async getGamificationStatus() {
    return this.request('/api/progress/gamification');
  }

  async getLeaderboardFiltered(grade = null) {
    const url = grade ? `/api/progress/leaderboard?grade=${grade}` : '/api/progress/leaderboard';
    return this.request(url);
  }

  // Community Hub Methods
  async getDoubts(grade = null, subject = null) {
    const params = new URLSearchParams();
    if (grade) params.append('grade', grade);
    if (subject && subject !== 'All') params.append('subject', subject);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/api/community/doubts${qs}`);
  }

  async getDoubtDetails(id) {
    return this.request(`/api/community/doubts/${id}`);
  }

  async postDoubt(payload) {
    return this.request('/api/community/doubts', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async postDoubtReply(doubtId, body) {
    return this.request(`/api/community/doubts/${doubtId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ body })
    });
  }

  async upvoteDoubt(doubtId) {
    return this.request(`/api/community/doubts/${doubtId}/upvote`, {
      method: 'POST'
    });
  }

  async getDailyChallenge() {
    return this.request('/api/community/daily-challenge');
  }

  async solveDailyChallenge(answer) {
    return this.request('/api/community/daily-challenge/solve', {
      method: 'POST',
      body: JSON.stringify({ answer })
    });
  }

  async getGamification() {
    return this.getGamificationStatus();
  }

  async createDoubt(payload) {
    return this.postDoubt(payload);
  }

  async replyDoubt(doubtId, body) {
    return this.postDoubtReply(doubtId, body);
  }

  // AI Tutor (Guru AI)
  async askGuruAI(message, context = {}) {
    return this.request('/api/ai/tutor', {
      method: 'POST',
      body: JSON.stringify({ message, context })
    });
  }

  // Admin Methods
  async getHealth() {
    return this.request('/api/health');
  }

  async adminLogin(credentials) {
    const data = await this.request('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    this.setAdminSession(data.token, data.admin);
    return data;
  }

  async adminGetUsers() {
    return this.request('/api/auth/admin/users', { method: 'GET' }, true);
  }

  async adminResetPassword(userId, newPassword) {
    return this.request('/api/auth/admin/reset-password', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, new_password: newPassword })
    }, true);
  }

  async adminGetQuestions(filters = {}) {
    const params = new URLSearchParams();
    if (filters.grade && filters.grade !== 'all') params.append('grade', filters.grade);
    if (filters.subject_id && filters.subject_id !== 'all') params.append('subject_id', filters.subject_id);
    if (filters.search && filters.search.trim()) params.append('search', filters.search.trim());
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    const qs = params.toString();
    return this.request(`/api/quiz/admin/questions${qs ? '?' + qs : ''}`, { method: 'GET' }, true);
  }

  // Content Methods
  async getSubjects(grade = null) {
    const qs = grade ? `?grade=${encodeURIComponent(grade)}` : '';
    return this.request(`/api/content/subjects${qs}`);
  }

  async getTopics(subjectId) {
    return this.request(`/api/content/topics/${subjectId}`);
  }

  async getLesson(topicId) {
    return this.request(`/api/content/lesson/${topicId}`);
  }

  async getOlympiads(grade) {
    return this.request(grade ? `/api/content/olympiads?grade=${encodeURIComponent(grade)}` : '/api/content/olympiads');
  }

  async getStandaloneCourses() {
    return this.request('/api/content/standalone-courses');
  }

  async getVedicMasterclass() {
    return this.request('/api/content/vedic');
  }

  async getGrammarMasterclass() {
    return this.request('/api/content/grammar');
  }

  // Quiz Methods
  async getPracticeQuestions(topicId, subjectId) {
    let url = `/api/quiz/practice/${topicId}`;
    if (subjectId && !String(topicId).includes('subjectId=')) {
      const sep = String(topicId).includes('?') ? '&' : '?';
      url += `${sep}subjectId=${encodeURIComponent(subjectId)}`;
    }
    return this.request(url);
  }

  async getOlympiadExam(olympiadId) {
    return this.request(`/api/quiz/olympiad/${olympiadId}`);
  }

  async submitQuiz(payload) {
    return this.request('/api/quiz/submit', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async submitOlympiad(examId, payload) {
    return this.submitQuiz({
      ...payload,
      quiz_type: 'olympiad',
      quiz_id: examId
    });
  }

  async getPracticeQuiz(topicId, subjectId) {
    const data = await this.getPracticeQuestions(topicId, subjectId);
    return {
      mode: data.mode || 'drill',
      topic: data.topic || null,
      quiz: {
        id: data.topic?.id || topicId,
        title: data.topic?.title || 'Practice Assessment',
        duration_seconds: data.quiz?.duration_seconds || null,
        questions: (data.questions || []).map(q => {
          let correctOption = typeof q.correct_option === 'number' ? q.correct_option : 0;
          if (q.correct_answer && Array.isArray(q.options)) {
            const ansStr = String(q.correct_answer).trim().toLowerCase();
            const foundIdx = q.options.findIndex(
              opt => String(opt).trim().toLowerCase() === ansStr
            );
            if (foundIdx !== -1) {
              correctOption = foundIdx;
            }
          }
          return {
            id: q.id,
            difficulty: q.difficulty || 'medium',
            prompt: q.question_text || q.prompt,
            options: q.options,
            correct_answer: q.correct_answer,
            correct_option: correctOption,
            hint: q.hint || 'Review the core topic rules in the multimodal lesson.',
            explanation: q.explanation || `The correct answer is "${q.correct_answer}".`
          };
        })
      }
    };
  }

  // Progress Methods
  async getLeaderboard() {
    return this.request('/api/progress/leaderboard');
  }

  async getHistory() {
    return this.request('/api/progress/history');
  }

  async getCertificate(attemptId) {
    return this.request(`/api/progress/certificate/${attemptId}`);
  }

  async getParentReport() {
    return this.request('/api/progress/parent-report');
  }

  async getMyCertificate() {
    return this.request('/api/progress/my-certificate');
  }

  async getUserProgress(grade) {
    const q = grade ? `?grade=${grade}` : '';
    return this.request(`/api/auth/progress${q}`);
  }

  async getMistakesDrill() {
    return this.request('/api/quiz/mistakes/drill');
  }

  async getRecentMistakes() {
    return this.request('/api/quiz/mistakes/recent');
  }

  async sendEmailOtp(email) {
    return this.request('/api/auth/send-email-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }

  async verifyEmailOtp(email, otp) {
    return this.request('/api/auth/verify-email-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp })
    });
  }

  async getPricing(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/payments/pricing${q ? `?${q}` : ''}`);
  }

  async createPlatformFeeOrder(payload) {
    return this.request('/api/payments/platform-fee/create-order', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async verifyPlatformFee(payload) {
    return this.request('/api/payments/platform-fee/verify', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async createUnlockOrder(itemType, itemId, grade) {
    return this.request('/api/payments/unlock/create-order', {
      method: 'POST',
      body: JSON.stringify({ item_type: itemType, item_id: itemId, grade })
    });
  }

  async verifyUnlock(payload) {
    return this.request('/api/payments/unlock/verify', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getGrammarBook() {
    return this.request('/api/content/grammar');
  }

  async getGrammarRandomQuiz(count = 10) {
    return this.request(`/api/content/grammar/random-quiz?count=${count}`);
  }

  async getGrammarProgress() {
    return this.request('/api/content/grammar/progress');
  }

  async saveGrammarProgress(progress) {
    return this.request('/api/content/grammar/progress', {
      method: 'POST',
      body: JSON.stringify({ progress })
    });
  }
}

window.api = new ApiClient();

