import { useEffect, useRef, useState, useCallback } from 'react';

interface Props {
  onDone: () => void;
}

interface Vec2 {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface BgParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  opacity: number;
  phase: number;
}

const GRAVITY = 0.38;
const BOUNCE = 0.42;
const FRICTION = 0.990;
const BALL_RADIUS = 28;

// Net rope segment
interface Rope {
  x: number;
  y: number;
  ox: number;
  oy: number;
  pinned: boolean;
}

export default function BasketballIntro({ onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const stateRef = useRef({
    // Ball
    ball: { x: 0, y: 0 } as Vec2,
    ballOrigin: { x: 0, y: 0 } as Vec2, // fixed launch pad position
    vel: { x: 0, y: 0 } as Vec2,
    ballResting: true,
    dragging: false,
    dragOffset: { x: 0, y: 0 } as Vec2, // how far pulled from origin
    // Hoop
    hoopX: 0,
    hoopY: 0,
    hoopW: 100,
    // Net
    ropes: [] as Rope[][],
    netWave: 0,
    netActive: false,
    // Particles
    particles: [] as Particle[],
    // Score
    scored: false,
    scoredTime: 0,
    // Bg particles
    bgParticles: [] as BgParticle[],
    // Phase: 'play' | 'celebrate' | 'exit'
    phase: 'play' as 'play' | 'celebrate' | 'exit',
    exitAlpha: 1,
    // Intro fade-in
    introAlpha: 0,
    celebrateTimer: 0,
    // Hint
    hintAlpha: 1,
    hintTimer: 0,
    // Ball spin
    spin: 0,
    spinSpeed: 0,
    // Attempt
    attempted: false,
    // Bounce count
    bounces: 0,
  });

  const showSkip = true;
  const [fadeOut, setFadeOut] = useState(false);

  const doExit = useCallback(() => {
    setFadeOut(true);
    setTimeout(onDone, 650);
  }, [onDone]);

  const handleSkip = useCallback(() => {
    doExit();
  }, [doExit]);

  // ── Build net ropes ──────────────────────────────────────────────────────────
  const buildNet = useCallback((hx: number, hy: number, hw: number) => {
    // Real basketball net: tapered, small, 4 vertical strands
    const segments = 6;
    const cols = 5;
    const netHeight = 34;
    const rows: Rope[][] = [];

    for (let r = 0; r <= segments; r++) {
      const taper = 1 - (r / segments) * 0.45; // net narrows toward bottom
      const row: Rope[] = [];
      for (let c = 0; c <= cols; c++) {
        const halfW = (hw / 2) * taper;
        const x = hx - halfW + (c / cols) * halfW * 2;
        const y = hy + (r / segments) * netHeight;
        row.push({ x, y, ox: x, oy: y, pinned: r === 0 });
      }
      rows.push(row);
    }
    return rows;
  }, []);

  // ── Init canvas ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const s = stateRef.current;
      // Hoop at top-center, ball at bottom-center — vertical shot
      s.hoopX = canvas.width / 2;
      s.hoopY = canvas.height * 0.28;
      s.ballOrigin.x = canvas.width / 2;
      s.ballOrigin.y = canvas.height * 0.72;
      if (s.ballResting) {
        s.ball.x = s.ballOrigin.x;
        s.ball.y = s.ballOrigin.y;
      }
      s.ropes = buildNet(s.hoopX, s.hoopY, s.hoopW);
      // bg particles
      s.bgParticles = Array.from({ length: 22 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.5 + Math.random() * 3,
        speed: 0.2 + Math.random() * 0.4,
        opacity: 0.08 + Math.random() * 0.15,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [buildNet]);

  // ── Pointer events ───────────────────────────────────────────────────────────
  const getPos = (e: MouseEvent | TouchEvent): Vec2 => {
    if ('touches' in e) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY };
  };

  const inBall = (pos: Vec2) => {
    const s = stateRef.current;
    const dx = pos.x - s.ball.x;
    const dy = pos.y - s.ball.y;
    return Math.sqrt(dx * dx + dy * dy) < BALL_RADIUS + 14;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = stateRef.current;

    const onDown = (e: MouseEvent | TouchEvent) => {
      if (s.phase !== 'play') return;
      // Only pick up if resting (not mid-flight)
      if (!s.ballResting) return;
      const pos = getPos(e);
      if (inBall(pos)) {
        s.dragging = true;
        // Ball snaps back to origin — slingshot: drag to pull, release to shoot
        s.ball.x = s.ballOrigin.x;
        s.ball.y = s.ballOrigin.y;
        s.dragOffset = { x: 0, y: 0 };
        s.vel = { x: 0, y: 0 };
        s.hintAlpha = 0;
      }
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!s.dragging) return;
      const pos = getPos(e);
      // Compute pull offset from origin (capped at 80px)
      let ox = pos.x - s.ballOrigin.x;
      let oy = pos.y - s.ballOrigin.y;
      const dist = Math.sqrt(ox * ox + oy * oy);
      const maxPull = 80;
      if (dist > maxPull) {
        ox = (ox / dist) * maxPull;
        oy = (oy / dist) * maxPull;
      }
      s.dragOffset = { x: ox, y: oy };
      // Ball visually follows the pull
      s.ball.x = s.ballOrigin.x + ox;
      s.ball.y = s.ballOrigin.y + oy;
    };

    const onUp = (_e: MouseEvent | TouchEvent) => {
      if (!s.dragging) return;
      s.dragging = false;
      s.attempted = true;

      const ox = s.dragOffset.x;
      const oy = s.dragOffset.y;
      const pullDist = Math.sqrt(ox * ox + oy * oy);
      if (pullDist < 5) {
        // Too small a pull — snap back without shooting
        s.ball.x = s.ballOrigin.x;
        s.ball.y = s.ballOrigin.y;
        s.dragOffset = { x: 0, y: 0 };
        s.attempted = false;
        return;
      }

      // Shoot in OPPOSITE direction of pull (slingshot)
      const power = Math.min(pullDist / 80, 1) * 22;
      s.vel.x = (-ox / pullDist) * power;
      s.vel.y = (-oy / pullDist) * power;
      // Launch from origin, not from dragged position
      s.ball.x = s.ballOrigin.x;
      s.ball.y = s.ballOrigin.y;
      s.spinSpeed = (s.vel.x / BALL_RADIUS) * 0.9;
      s.ballResting = false;
      s.bounces = 0;
    };

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    canvas.addEventListener('touchmove', onMove, { passive: true });
    canvas.addEventListener('touchend', onUp);

    return () => {
      canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('touchstart', onDown);
      canvas.removeEventListener('touchmove', onMove);
      canvas.removeEventListener('touchend', onUp);
    };
  }, []);

  // ── Spawn confetti ───────────────────────────────────────────────────────────
  const spawnConfetti = (x: number, y: number) => {
    const s = stateRef.current;
    const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF922B', '#fff', '#C9184A', '#F8F9FA'];
    for (let i = 0; i < 55; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      s.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        life: 1,
        maxLife: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 7,
      });
    }
  };

  // ── Main loop ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const s = stateRef.current;

    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      const W = canvas.width;
      const H = canvas.height;

      // ── Fade in intro ─────────────────────────────────────────────────────
      s.introAlpha = Math.min(1, s.introAlpha + 0.025 * dt);

      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = s.introAlpha;

      // ── Background gradient ───────────────────────────────────────────────
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#4A0E0E');
      grad.addColorStop(0.5, '#7B1C1C');
      grad.addColorStop(1, '#3D0808');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Grid overlay
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.07;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.5;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }
      ctx.restore();

      // Radial glow centre
      const gl = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.6);
      gl.addColorStop(0, 'rgba(155,35,53,0.25)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl;
      ctx.globalAlpha = s.introAlpha;
      ctx.fillRect(0, 0, W, H);

      // ── Bg floating particles ─────────────────────────────────────────────
      s.bgParticles.forEach(p => {
        p.y -= p.speed * dt;
        p.phase += 0.01 * dt;
        p.x += Math.sin(p.phase) * 0.4;
        if (p.y < -10) p.y = H + 10;
        ctx.save();
        ctx.globalAlpha = s.introAlpha * p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffcccc';
        ctx.fill();
        ctx.restore();
      });

      // ── Title text ────────────────────────────────────────────────────────
      ctx.save();
      ctx.globalAlpha = s.introAlpha * Math.min(1, (s.introAlpha - 0.3) * 2.5);
      ctx.textAlign = 'center';
      ctx.font = `bold ${Math.min(W * 0.04, 28)}px 'Segoe UI', system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 10;
      ctx.fillText('🏀  ParulConnect', W / 2, H * 0.1);
      ctx.font = `${Math.min(W * 0.025, 17)}px 'Segoe UI', system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,200,200,0.75)';
      ctx.fillText('Shoot to Enter the Campus Portal', W / 2, H * 0.1 + Math.min(W * 0.04, 28) + 10);
      ctx.restore();

      // ── Hoop ──────────────────────────────────────────────────────────────
      const hx = s.hoopX, hy = s.hoopY, hw = s.hoopW;

      // Backboard — horizontal slab above the hoop (top-down view style)
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.85;
      const bbW = 140, bbH = 14;
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.roundRect(hx - bbW / 2 + 3, hy - 44, bbW, bbH, 4);
      ctx.fill();
      // Board face
      const bbGrad = ctx.createLinearGradient(hx - bbW / 2, hy - 46, hx - bbW / 2, hy - 46 + bbH);
      bbGrad.addColorStop(0, '#e8e8f0');
      bbGrad.addColorStop(1, '#b0b0c0');
      ctx.fillStyle = bbGrad;
      ctx.roundRect(hx - bbW / 2, hy - 46, bbW, bbH, 4);
      ctx.fill();
      // Board outline
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hx - 24, hy - 45, 48, 12);
      ctx.restore();

      // Pole — goes upward from backboard (decorative)
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.5;
      ctx.strokeStyle = '#777';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx + hw / 2 + 10, hy - 36);
      ctx.lineTo(hx + hw / 2 + 10, hy - 90);
      ctx.stroke();
      ctx.restore();

      // Net simulation
      if (s.netActive) {
        s.netWave = Math.min(s.netWave + 0.15 * dt, 1);
        // settle
        s.ropes.forEach((row, _ri) => {
          row.forEach((node, ci) => {
            if (node.pinned) return;
            const wave = Math.sin(s.netWave * Math.PI * 3 + ci * 0.5) * 5 * (1 - s.netWave * 0.8);
            node.x = node.ox + wave;
            node.y = node.oy + Math.abs(wave) * 0.5;
          });
        });
      }

      // Draw net
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.7;
      ctx.strokeStyle = 'rgba(255,230,200,0.85)';
      ctx.lineWidth = 1.2;
      // horizontal ropes
      s.ropes.forEach(row => {
        ctx.beginPath();
        row.forEach((n, i) => i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y));
        ctx.stroke();
      });
      // vertical ropes
      if (s.ropes.length > 0) {
        for (let c = 0; c < s.ropes[0].length; c++) {
          ctx.beginPath();
          s.ropes.forEach((row, r) => {
            r === 0 ? ctx.moveTo(row[c].x, row[c].y) : ctx.lineTo(row[c].x, row[c].y);
          });
          ctx.stroke();
        }
      }
      ctx.restore();

      // Rim glow (orange glow ring)
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.4;
      ctx.shadowColor = '#FF6B00';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#FF6B00';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(hx, hy, hw / 2, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Rim solid
      ctx.save();
      ctx.globalAlpha = s.introAlpha;
      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#FF6B00';
      ctx.shadowBlur = 10;
      // Left post
      ctx.beginPath();
      ctx.moveTo(hx - hw / 2, hy);
      ctx.lineTo(hx - hw / 2, hy + 14);
      ctx.stroke();
      // Right post
      ctx.beginPath();
      ctx.moveTo(hx + hw / 2, hy);
      ctx.lineTo(hx + hw / 2, hy + 14);
      ctx.stroke();
      // Top rim bar
      ctx.beginPath();
      ctx.ellipse(hx, hy, hw / 2, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // ── Court floor line ──────────────────────────────────────────────────
      ctx.save();
      ctx.globalAlpha = s.introAlpha * 0.15;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(0, H * 0.82);
      ctx.lineTo(W, H * 0.82);
      ctx.stroke();
      ctx.setLineDash([]);
      // Three-point arc beneath hoop (decorative)
      ctx.globalAlpha = s.introAlpha * 0.08;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hx, H * 0.82, H * 0.28, Math.PI, 0);
      ctx.stroke();
      ctx.restore();

      // ── Launch pad circle ─────────────────────────────────────────────────
      if (s.ballResting && s.phase === 'play') {
        ctx.save();
        ctx.globalAlpha = s.introAlpha * 0.18;
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(s.ballOrigin.x, s.ballOrigin.y, BALL_RADIUS + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // ── Physics update ────────────────────────────────────────────────────
      if (!s.dragging && !s.ballResting && s.phase === 'play') {
        s.vel.y += GRAVITY * dt;
        s.vel.x *= Math.pow(FRICTION, dt);
        s.ball.x += s.vel.x * dt;
        s.ball.y += s.vel.y * dt;
        s.spin += s.spinSpeed * dt;
        s.spinSpeed *= 0.99;

        // Floor
        const floorY = H * 0.82;
        if (s.ball.y + BALL_RADIUS > floorY) {
          s.ball.y = floorY - BALL_RADIUS;
          s.vel.y *= -BOUNCE;
          s.vel.x *= 0.82;
          s.spinSpeed = (s.vel.x / BALL_RADIUS) * 0.5;
          s.bounces++;
          if (Math.abs(s.vel.y) < 1.2) {
            s.vel.y = 0;
            s.ballResting = true;
            // Reset to origin after miss
            setTimeout(() => {
              if (s.phase === 'play') {
                s.ball.x = s.ballOrigin.x;
                s.ball.y = s.ballOrigin.y;
                s.vel = { x: 0, y: 0 };
                s.spin = 0;
                s.spinSpeed = 0;
                s.dragOffset = { x: 0, y: 0 };
                s.attempted = false;
              }
            }, 700);
          }
        }

        // Walls — soft bounce
        if (s.ball.x - BALL_RADIUS < 0) {
          s.ball.x = BALL_RADIUS;
          s.vel.x = Math.abs(s.vel.x) * BOUNCE;
        }
        if (s.ball.x + BALL_RADIUS > W) {
          s.ball.x = W - BALL_RADIUS;
          s.vel.x = -Math.abs(s.vel.x) * BOUNCE;
        }

        // Ceiling — small bounce
        if (s.ball.y - BALL_RADIUS < 10) {
          s.ball.y = BALL_RADIUS + 10;
          s.vel.y = Math.abs(s.vel.y) * 0.4;
        }

        // ── Rim collision ─────────────────────────────────────────────────
        const lRim = { x: hx - hw / 2, y: hy };
        const rRim = { x: hx + hw / 2, y: hy };
        [lRim, rRim].forEach(rim => {
          const dx = s.ball.x - rim.x;
          const dy = s.ball.y - rim.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = BALL_RADIUS + 5;
          if (dist < minDist && dist > 0.1) {
            const nx = dx / dist, ny = dy / dist;
            const dot = s.vel.x * nx + s.vel.y * ny;
            s.vel.x = (s.vel.x - 2 * dot * nx) * 0.52;
            s.vel.y = (s.vel.y - 2 * dot * ny) * 0.52;
            s.ball.x = rim.x + nx * minDist;
            s.ball.y = rim.y + ny * minDist;
            s.spinSpeed *= -0.5;
          }
        });

        // ── Score detection ────────────────────────────────────────────────
        if (!s.scored && !s.netActive) {
          const cx = s.ball.x, cy = s.ball.y;
          // Generous detection: ball centre passes through the opening
          const insideX = cx > hx - hw / 2 + 10 && cx < hx + hw / 2 - 10;
          const passingThrough = cy > hy - 8 && cy < hy + 42;
          const movingDown = s.vel.y > 1;
          if (insideX && passingThrough && movingDown) {
            s.scored = true;
            s.netActive = true;
            s.netWave = 0;
            spawnConfetti(hx, hy + 20);
            s.phase = 'celebrate';
            s.celebrateTimer = 0;
          }
        }
      }

      if (s.phase === 'celebrate') {
        s.celebrateTimer += dt;
        if (s.celebrateTimer > 120) {
          s.phase = 'exit';
        }
      }
      if (s.phase === 'exit') {
        s.exitAlpha = Math.max(0, s.exitAlpha - 0.035 * dt);
        ctx.globalAlpha = s.exitAlpha;
        if (s.exitAlpha <= 0) {
          doExit();
          cancelAnimationFrame(animRef.current);
          return;
        }
      }

      // ── Particles ─────────────────────────────────────────────────────────
      s.particles = s.particles.filter(p => p.life > 0);
      s.particles.forEach(p => {
        p.vy += 0.18 * dt;
        p.vx *= 0.98;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= 0.012 * dt;
        ctx.save();
        ctx.globalAlpha = s.introAlpha * p.life;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.roundRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, 2);
        ctx.fill();
        ctx.restore();
      });

      // ── Score text ────────────────────────────────────────────────────────
      if (s.phase === 'celebrate' || s.phase === 'exit') {
        const pulse = 1 + Math.sin(s.celebrateTimer * 0.15) * 0.06;
        ctx.save();
        ctx.globalAlpha = s.introAlpha * Math.min(1, s.celebrateTimer / 20);
        ctx.textAlign = 'center';
        ctx.font = `bold ${Math.min(W * 0.07, 56) * pulse}px 'Segoe UI', system-ui, sans-serif`;
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 35;
        ctx.fillStyle = '#FFD700';
        ctx.fillText('🎉 SCORE! 🎉', W / 2, H * 0.5);
        ctx.font = `${Math.min(W * 0.025, 18)}px 'Segoe UI', system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 0;
        ctx.fillText('Entering ParulConnect…', W / 2, H * 0.5 + 52);
        ctx.restore();
      }

      // ── Hint text ─────────────────────────────────────────────────────────
      if (s.phase === 'play' && s.ballResting && !s.attempted) {
        s.hintTimer += dt;
        const hPulse = (Math.sin(s.hintTimer * 0.06) + 1) / 2;
        ctx.save();
        ctx.globalAlpha = s.introAlpha * s.hintAlpha * (0.5 + hPulse * 0.5);
        ctx.textAlign = 'center';

        // Vertical dashed arrow from ball upward toward hoop
        ctx.strokeStyle = 'rgba(255,220,150,0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(s.ballOrigin.x, s.ballOrigin.y - BALL_RADIUS - 10);
        ctx.lineTo(hx, hy + 30);
        ctx.stroke();
        ctx.setLineDash([]);

        // Arrowhead
        ctx.fillStyle = 'rgba(255,220,150,0.55)';
        ctx.beginPath();
        ctx.moveTo(hx, hy + 18);
        ctx.lineTo(hx - 7, hy + 34);
        ctx.lineTo(hx + 7, hy + 34);
        ctx.closePath();
        ctx.fill();

        ctx.font = `${Math.min(W * 0.026, 18)}px 'Segoe UI', system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(255,210,180,0.92)';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 8;
        ctx.fillText('Pull the ball DOWN → release to shoot UP!', W / 2, H * 0.9);
        ctx.restore();
      }

      // ── Basketball draw ───────────────────────────────────────────────────
      ctx.save();
      ctx.globalAlpha = s.introAlpha;
      ctx.translate(s.ball.x, s.ball.y);
      ctx.rotate(s.spin);

      // Shadow
      ctx.save();
      ctx.rotate(-s.spin);
      const shadowY = H * 0.75 - s.ball.y;
      const shadowScale = Math.max(0.2, 1 - shadowY / (H * 0.5));
      ctx.scale(1, 0.25);
      const shadowGrad = ctx.createRadialGradient(0, shadowY * 4, 0, 0, shadowY * 4, BALL_RADIUS * 1.4 * shadowScale);
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(0, shadowY * 4, BALL_RADIUS * 1.5 * shadowScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ball body
      const ballGrad = ctx.createRadialGradient(-8, -8, 2, 0, 0, BALL_RADIUS);
      ballGrad.addColorStop(0, '#FF8C42');
      ballGrad.addColorStop(0.5, '#E85D04');
      ballGrad.addColorStop(1, '#9C2C00');
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = ballGrad;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 15;
      ctx.fill();

      // Ball seams
      ctx.strokeStyle = 'rgba(80,20,0,0.7)';
      ctx.lineWidth = 1.8;
      ctx.shadowBlur = 0;
      // Horizontal seam
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS - 1, -0.5, Math.PI + 0.5);
      ctx.stroke();
      // Vertical seam
      ctx.beginPath();
      ctx.save();
      ctx.rotate(Math.PI / 2);
      ctx.arc(0, 0, BALL_RADIUS - 1, -0.5, Math.PI + 0.5);
      ctx.stroke();
      ctx.restore();
      // Curved seam 1
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS * 0.55, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.stroke();
      // Curved seam 2
      ctx.save();
      ctx.rotate(Math.PI);
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS * 0.55, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.stroke();
      ctx.restore();

      // Highlight
      const hlGrad = ctx.createRadialGradient(-10, -10, 1, -6, -6, BALL_RADIUS * 0.6);
      hlGrad.addColorStop(0, 'rgba(255,255,255,0.45)');
      hlGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hlGrad;
      ctx.beginPath();
      ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // ── Slingshot rubber band only (no arc, no power bar) ─────────────────
      if (s.dragging) {
        const ox = s.dragOffset.x;
        const oy = s.dragOffset.y;
        const pullDist = Math.sqrt(ox * ox + oy * oy);
        if (pullDist > 2) {
          // Two thin elastic lines from anchor to ball
          ctx.save();
          ctx.globalAlpha = s.introAlpha * 0.55;
          ctx.strokeStyle = 'rgba(255,230,120,0.75)';
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.moveTo(s.ballOrigin.x - 6, s.ballOrigin.y);
          ctx.lineTo(s.ball.x, s.ball.y);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(s.ballOrigin.x + 6, s.ballOrigin.y);
          ctx.lineTo(s.ball.x, s.ball.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [doExit, buildNet]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.6s cubic-bezier(0.4,0,0.2,1)',
        pointerEvents: fadeOut ? 'none' : 'auto',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'crosshair', touchAction: 'none' }}
      />

      {/* Skip Button */}
      {showSkip && !fadeOut && (
        <button
          onClick={handleSkip}
          style={{
            position: 'absolute', top: 20, right: 24,
            background: 'rgba(255,255,255,0.12)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.25)',
            color: 'rgba(255,255,255,0.85)',
            fontFamily: "'Segoe UI', system-ui, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            padding: '7px 18px',
            borderRadius: 99,
            cursor: 'pointer',
            letterSpacing: '0.05em',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.22)';
            (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.5)';
          }}
          onMouseLeave={e => {
            (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.12)';
            (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.25)';
          }}
        >
          Skip →
        </button>
      )}
    </div>
  );
}
