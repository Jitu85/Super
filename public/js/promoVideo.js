/**
 * TalentHunt Looping Video Advertisement Player (HTML5 Canvas Motion Graphics)
 * Plays a smooth, zero-latency 20-second 5-scene animated promo reel in an infinite loop
 * showcasing the benefits of registering on Talent Hunt.
 */
(function () {
  const SCENES = [
    {
      badge: 'WELCOME TO TALENT HUNT',
      title: 'Unlock Academic Excellence\nfor Classes III – X',
      subtitle: 'Aligned with CBSE, ICSE & State Boards • Authored by Abhijit Kumar Misra',
      bullets: ['100% Ad-Free & Child-Safe', 'Guided Self-Learning Portal', 'Parent & Teacher Progress Reports'],
      accent: '#f2a51e',
      bg1: '#0f2d52',
      bg2: '#17477f',
      icon: '🏆'
    },
    {
      badge: 'BENEFIT 1 • SMART PRACTICE',
      title: '2,175+ Practice Questions\n& Crisp Vector Diagrams',
      subtitle: 'Multi-tier drills designed for conceptual clarity and speed',
      bullets: ['Easy, Medium & Hard Difficulty Tiers', 'Instant Step-by-Step Explanations', 'Smart Mistake Notebook Revision'],
      accent: '#38bdf8',
      bg1: '#0c3b5e',
      bg2: '#17477f',
      icon: '📐'
    },
    {
      badge: 'BENEFIT 2 • STANDALONE ACADEMIES',
      title: 'Smart English Grammar\n& Vedic Mathematics',
      subtitle: 'Interactive 5-step lessons + 10× faster mental calculation sutras',
      bullets: ['Colour-Coded Grammar & 7 Exercise Types', 'Paragraphs, Letters, Stories & Dialogues', 'Live Vedic Speed-Squaring Simulator'],
      accent: '#a78bfa',
      bg1: '#2e1065',
      bg2: '#1e3a8a',
      icon: '✍️'
    },
    {
      badge: 'BENEFIT 3 • OLYMPIADS & REWARDS',
      title: 'Timed Olympiad Mocks\n& Merit Certificates',
      subtitle: 'Real exam countdown simulations for IMO, IEO, NSO & Aptitude',
      bullets: ['Earn XP, Stars & Achievement Badges', 'Detailed Accuracy & Speed Analytics', 'Printable Gold-Stamped Certificates'],
      accent: '#34d399',
      bg1: '#064e3b',
      bg2: '#17477f',
      icon: '🥇'
    },
    {
      badge: 'REGISTER TODAY',
      title: 'Email-Verified & Fair\nOne-Time Platform Fee',
      subtitle: 'No hidden charges • No recurring auto-debits • Unlock only what you need',
      bullets: ['₹10 (Classes III–V / Grammar & Vedic)', '₹15 (Classes VI–VIII) • ₹20 (Classes IX–X)', 'Click "Proceed to Enter" to Begin!'],
      accent: '#fbbf24',
      bg1: '#17477f',
      bg2: '#0f172a',
      icon: '🚀'
    }
  ];

  const SCENE_MS = 4200;
  const TOTAL_MS = SCENES.length * SCENE_MS;

  class PromoVideoPlayer {
    constructor() {
      this.canvas = document.getElementById('promo-video-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.playing = true;
      this.elapsedMs = 0;
      this.lastTs = null;
      this.rafId = null;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.playBtn = document.getElementById('promo-play-btn');
      this.progressFill = document.getElementById('promo-progress-fill');
      this.sceneLabel = document.getElementById('promo-scene-label');
      this.dots = Array.from(document.querySelectorAll('.promo-scene-dot'));

      this.bindControls();
      this.drawFrame(0);
      if (!this.reducedMotion) {
        this.startLoop();
      }
    }

    bindControls() {
      if (this.playBtn) {
        this.playBtn.addEventListener('click', () => {
          this.playing = !this.playing;
          this.playBtn.textContent = this.playing ? '⏸ Pause Ad' : '▶ Play Ad';
          if (this.playing) {
            this.lastTs = null;
            this.startLoop();
          } else if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
          }
        });
      }

      this.dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
          this.elapsedMs = idx * SCENE_MS + 350;
          this.drawFrame(this.elapsedMs);
        });
      });
    }

    startLoop() {
      const tick = (ts) => {
        if (!this.playing) return;
        if (this.lastTs !== null) {
          this.elapsedMs = (this.elapsedMs + (ts - this.lastTs)) % TOTAL_MS;
        }
        this.lastTs = ts;
        this.drawFrame(this.elapsedMs);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    drawFrame(ms) {
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;
      const sceneIdx = Math.floor(ms / SCENE_MS) % SCENES.length;
      const sceneTime = ms % SCENE_MS;
      const t = Math.min(1, sceneTime / 550); // entrance easing
      const ease = 1 - Math.pow(1 - t, 3);
      const fadeOut = sceneTime > SCENE_MS - 350 ? Math.max(0, (SCENE_MS - sceneTime) / 350) : 1;
      const alpha = Math.min(ease, fadeOut);

      const s = SCENES[sceneIdx];

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, s.bg1);
      grad.addColorStop(1, s.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle animated floating circles
      const pulse = Math.sin(ms / 700) * 14;
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = s.accent;
      ctx.beginPath();
      ctx.arc(W * 0.85, H * 0.25 + pulse, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W * 0.14, H * 0.82 - pulse, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha;
      const slideY = (1 - ease) * 18;

      // Top Badge Pill
      ctx.font = '700 16px Outfit, sans-serif';
      const badgeW = ctx.measureText(s.badge).width + 36;
      ctx.fillStyle = s.accent;
      this.roundRect(ctx, 56, 46 + slideY, badgeW, 34, 17);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.badge, 74, 63 + slideY);

      // Right-hand Big Emoji / Visual Card
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      this.roundRect(ctx, W - 265, 66 + slideY, 205, 210, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '86px serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.icon, W - 162, 165 + slideY);
      ctx.font = '700 15px Outfit, sans-serif';
      ctx.fillStyle = s.accent;
      ctx.fillText(`Scene ${sceneIdx + 1} of ${SCENES.length}`, W - 162, 242 + slideY);
      ctx.textAlign = 'left';

      // Main Title (2 lines)
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 38px Georgia, serif';
      const titleLines = s.title.split('\n');
      titleLines.forEach((line, i) => {
        ctx.fillText(line, 56, 122 + i * 48 + slideY);
      });

      // Subtitle
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 18px Outfit, sans-serif';
      ctx.fillText(s.subtitle, 56, 224 + slideY);

      // 3 Animated Benefit Pills
      s.bullets.forEach((b, i) => {
        const bDelay = Math.max(0, Math.min(1, (sceneTime - i * 220) / 420));
        ctx.save();
        ctx.globalAlpha = alpha * bDelay;
        const bx = 56;
        const by = 266 + i * 48 + (1 - bDelay) * 10;
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        this.roundRect(ctx, bx, by, 560, 38, 10);
        ctx.fill();
        ctx.fillStyle = s.accent;
        ctx.font = '800 18px Outfit, sans-serif';
        ctx.fillText('✓', bx + 14, by + 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 17px Outfit, sans-serif';
        ctx.fillText(b, bx + 42, by + 20);
        ctx.restore();
      });

      // Footer Loop Watermark
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '600 14px Outfit, sans-serif';
      ctx.fillText('🏆 Talent Hunt • Register once, learn everywhere • Auto-looping preview', 56, H - 28);
      ctx.restore();

      // Update DOM controls
      if (this.progressFill) {
        this.progressFill.style.width = `${(ms / TOTAL_MS) * 100}%`;
      }
      if (this.sceneLabel) {
        this.sceneLabel.textContent = `${sceneIdx + 1} / ${SCENES.length} • ${s.badge}`;
      }
      this.dots.forEach((d, idx) => d.classList.toggle('active', idx === sceneIdx));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    new PromoVideoPlayer();
  });
})();
