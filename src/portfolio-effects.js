// Loaded once by the entry module, outside React's render cycle.
const routeCursor = document.querySelector('.route-cursor');
const cursorMotion = matchMedia('(prefers-reduced-motion: no-preference)');

function hideCursor() {
  routeCursor.classList.remove('is-visible', 'is-interactive');
}

function moveCursor(event) {
  if (event.pointerType !== 'mouse' || document.querySelector('dialog[open]')) {
    hideCursor();
    return;
  }

  routeCursor.style.transform = `translate3d(${event.clientX + 14}px, ${event.clientY + 14}px, 0)`;
  routeCursor.classList.add('is-visible');
  routeCursor.classList.toggle(
    'is-interactive',
    Boolean(
      event.target.closest(
        'a, button:enabled, summary, select:enabled, input[type="range"]',
      ),
    ),
  );
}

function updateCursorMotion() {
  if (cursorMotion.matches) {
    document.addEventListener('pointermove', moveCursor, { passive: true });
    document.documentElement.addEventListener('pointerleave', hideCursor);
    window.addEventListener('blur', hideCursor);
  } else {
    document.removeEventListener('pointermove', moveCursor);
    document.documentElement.removeEventListener('pointerleave', hideCursor);
    window.removeEventListener('blur', hideCursor);
    hideCursor();
  }
}

cursorMotion.addEventListener('change', updateCursorMotion);
updateCursorMotion();

function startBackgroundRain() {
  const canvas = document.querySelector('.background-rain');
  const context = canvas.getContext('2d');
  if (!context) return;

  const theme = getComputedStyle(document.documentElement);
  const lavender = theme.getPropertyValue('--lavender').trim();
  const orange = theme.getPropertyValue('--orange').trim();
  let width = 0;
  let height = 0;
  let scale = 0;
  let drops = [];
  let frame = 0;
  let lastPaint = null;

  function newDrop(lane, laneCount, y) {
    return {
      x: (lane + 0.18 + Math.random() * 0.64) / laneCount,
      y,
      speed: 74 + Math.random() * 96,
      trail: 72 + Math.random() * 102,
      radius: 1 + Math.random() * 0.65,
      sparkPhase: Math.random(),
      sparkSide: lane % 2 === 0 ? -1 : 1,
      color: lane % 3 === 1 ? orange : lavender,
    };
  }

  function resizeRain() {
    if (canvas.hidden) return;
    const nextScale = Math.min(devicePixelRatio || 1, 1.5);
    if (
      width === canvas.clientWidth &&
      height === canvas.clientHeight &&
      scale === nextScale
    )
      return;

    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = nextScale;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const laneCount = Math.max(5, Math.min(22, Math.round(width / 64)));
    if (drops.length !== laneCount) {
      drops = Array.from({ length: laneCount }, (_, index) => {
        return newDrop(index, laneCount, Math.random() * (height + 120) - 120);
      });
    }
  }

  function paintDrop(drop) {
    const { y, color, trail, radius } = drop;
    const x = Math.round(drop.x * width) + 0.5;
    const trailGlow = context.createLinearGradient(x, y - trail, x, y);
    trailGlow.addColorStop(0, 'transparent');
    trailGlow.addColorStop(0.55, `${color}28`);
    trailGlow.addColorStop(1, `${color}85`);
    context.globalAlpha = 1;
    context.fillStyle = trailGlow;
    context.fillRect(x - 0.5, y - trail, 1, trail);

    context.fillStyle = color;
    context.globalAlpha = 0.12;
    context.beginPath();
    context.arc(x, y, radius + 2.5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 0.86;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    const spark = (y / 63 + drop.sparkPhase) % 1;
    if (spark < 0.35) {
      const drift = spark / 0.35;
      context.globalAlpha = (1 - drift) * 0.72;
      context.fillRect(
        x + drop.sparkSide * (2 + drift * 5),
        y - 2 - drift * 8,
        1.25,
        1.25,
      );
      context.globalAlpha *= 0.55;
      context.fillRect(
        x - drop.sparkSide * (2 + drift * 3),
        y - 4 - drift * 4,
        1,
        1,
      );
    }
  }

  function paintRain(time) {
    const elapsed = lastPaint === null ? 0 : time - lastPaint;
    if (lastPaint === null || elapsed >= 1000 / 32) {
      lastPaint = time;
      const seconds = Math.min(elapsed / 1000, 0.1);
      context.clearRect(0, 0, width, height);
      for (const [index, drop] of drops.entries()) {
        drop.y += drop.speed * seconds;
        if (drop.y - drop.trail > height) {
          drops[index] = newDrop(index, drops.length, -Math.random() * 100);
        } else if (drop.y > 0) {
          paintDrop(drop);
        }
      }
    }
    frame = requestAnimationFrame(paintRain);
  }

  function updateRain() {
    canvas.hidden = !cursorMotion.matches;
    if (canvas.hidden || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastPaint = null;
      return;
    }
    resizeRain();
    if (!frame) frame = requestAnimationFrame(paintRain);
  }

  window.addEventListener('resize', resizeRain);
  document.addEventListener('visibilitychange', updateRain);
  cursorMotion.addEventListener('change', updateRain);
  updateRain();
}

startBackgroundRain();
