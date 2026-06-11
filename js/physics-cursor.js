// physics-cursor.js — Spaghettification cursor with idle gravity engine
// Pattern: state calculation in rAF loop, single DOM write per frame (per web-dev-skills.md §3)

(function () {
  'use strict';

  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  const root = document.documentElement;

  // ── Singularity coordinates (recalculated on resize) ────────
  let singularity = { x: 0, y: 0 };

  function updateSingularity() {
    // Matches the visual center of the blackhole image
    // Container: right:0, width:65vw, translateX(15%) → visible center ≈ 82% x, 48% y
    singularity.x = window.innerWidth * 0.92;
    singularity.y = window.innerHeight * 0.48;
  }

  updateSingularity();
  window.addEventListener('resize', updateSingularity);

  // ── Cursor state ────────────────────────────────────────────
  let mouseX = 0;
  let mouseY = 0;

  // Gravity-affected position (starts at mouse, drifts toward singularity)
  let cursorX = 0;
  let cursorY = 0;

  // Velocity for gravity pull
  let vx = 0;
  let vy = 0;

  let idleTimer   = null;
  let isIdle       = false;
  let frameId      = null;

  // Physics constants
  const IDLE_DELAY      = 2000;  // ms before gravity kicks in
  const GRAVITY_FORCE   = 0.00004; // gravitational constant (tuned for feel)
  const DAMPING         = 0.985;  // velocity damping per frame
  const MIN_DISTANCE    = 5;     // prevent singularity divide-by-zero
  const MAX_STRETCH     = 3.5;   // max scaleX multiplier
  const STRETCH_RAMP    = 300;   // distance at which stretch begins ramping up
  const LERP_SPEED      = 0.04;  // how fast visual state catches up (0–1, lower = smoother)

  // Lerped visual state — these animate smoothly toward targets each frame
  var visualStretchX  = 1;
  var visualCompressY = 1;
  var visualOpacity   = 1;

  // ── 1. Mouse tracking + CSS variable export ─────────────────
  window.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Export mouse position as viewport percentages for CSS effects
    root.style.setProperty('--mouse-x', ((mouseX / window.innerWidth) * 100).toFixed(2) + '%');
    root.style.setProperty('--mouse-y', ((mouseY / window.innerHeight) * 100).toFixed(2) + '%');

    // Snap cursor to physical mouse instantly
    snapToMouse();

    // Reset idle state — kills gravity if running
    resetIdleState();
  });

  // ── 2. Snap cursor to mouse (no physics) ────────────────────
  function snapToMouse() {
    cursorX = mouseX;
    cursorY = mouseY;
    vx = 0;
    vy = 0;

    // Reset visual state instantly
    visualStretchX  = 1;
    visualCompressY = 1;
    visualOpacity   = 1;

    dot.style.opacity  = '1';
    ring.style.opacity = '1';
    dot.style.transform  = 'translate(' + mouseX + 'px, ' + mouseY + 'px) translate(-50%, -50%)';
    ring.style.transform = 'translate(' + mouseX + 'px, ' + mouseY + 'px) translate(-50%, -50%) scale(1) rotate(0deg)';
  }

  // ── 3. Idle state management ────────────────────────────────
  function resetIdleState() {
    isIdle = false;

    // Kill any running gravity loop
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }

    // Clear pending idle timer
    clearTimeout(idleTimer);

    // Start a new idle countdown
    idleTimer = setTimeout(function () {
      isIdle = true;
      cursorX = mouseX;
      cursorY = mouseY;
      vx = 0;
      vy = 0;
      // Reset visual state so stretch/fade animate from normal
      visualStretchX  = 1;
      visualCompressY = 1;
      visualOpacity   = 1;
      gravityLoop();
    }, IDLE_DELAY);
  }

  // ── Utility: linear interpolation ───────────────────────────
  function lerp(current, target, speed) {
    return current + (target - current) * speed;
  }

  // ── 4. The gravity loop (rAF) ──────────────────────────────
  function gravityLoop() {
    if (!isIdle) return;

    // Vector from cursor to singularity
    var dx = singularity.x - cursorX;
    var dy = singularity.y - cursorY;
    var dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < MIN_DISTANCE) {
      // Arrived — hold at singularity
      cursorX = singularity.x;
      cursorY = singularity.y;
      vx = 0;
      vy = 0;
    } else {
      // Gravitational acceleration: F ∝ 1/d (not 1/d², feels better for UI)
      var force = GRAVITY_FORCE * (1 / dist) * 10000;

      // Normalize direction and apply force
      var nx = dx / dist;
      var ny = dy / dist;

      vx += nx * force;
      vy += ny * force;

      // Damping
      vx *= DAMPING;
      vy *= DAMPING;

      // Integrate position
      cursorX += vx;
      cursorY += vy;
    }

    // ── Target values based on proximity ────────────────────
    var proximity     = 1 - Math.min(dist / STRETCH_RAMP, 1); // 0 = far, 1 = at singularity
    var targetStretch = 1 + proximity * (MAX_STRETCH - 1);
    var targetCompress = 1 / (1 + proximity * 1.5);
    var targetOpacity  = 1 - proximity;                        // 1 = fully visible, 0 = gone

    // ── Lerp visual state toward targets (smooth, no snapping) ──
    visualStretchX  = lerp(visualStretchX,  targetStretch,  LERP_SPEED);
    visualCompressY = lerp(visualCompressY, targetCompress, LERP_SPEED);
    visualOpacity   = lerp(visualOpacity,   targetOpacity,  LERP_SPEED);

    // Clamp opacity
    if (visualOpacity < 0.01) visualOpacity = 0;

    // ── Angle from cursor to singularity (for rotation) ─────
    var angle = Math.atan2(dy, dx);
    var angleDeg = angle * (180 / Math.PI);

    // ── Single DOM write per frame ──────────────────────────
    dot.style.opacity  = visualOpacity.toFixed(3);
    ring.style.opacity = visualOpacity.toFixed(3);

    dot.style.transform = 'translate(' + cursorX + 'px, ' + cursorY + 'px) translate(-50%, -50%)';

    ring.style.transform = 'translate(' + cursorX + 'px, ' + cursorY + 'px) translate(-50%, -50%) '
      + 'rotate(' + angleDeg + 'deg) '
      + 'scaleX(' + visualStretchX.toFixed(3) + ') '
      + 'scaleY(' + visualCompressY.toFixed(3) + ')';

    // Continue loop
    frameId = requestAnimationFrame(gravityLoop);
  }

  // ── Initial position (off-screen until first mousemove) ─────
  dot.style.transform  = 'translate(-100px, -100px)';
  ring.style.transform = 'translate(-100px, -100px)';
})();