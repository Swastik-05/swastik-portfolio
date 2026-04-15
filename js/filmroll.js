/* filmroll.js — drag-to-scroll with momentum for the film strip */
export function initFilmRoll() {
  const wrap = document.querySelector('.filmroll-track-wrap');
  if (!wrap) return;

  let isDown = false;
  let startX, scrollLeft;
  let velX = 0, lastX, lastTime;
  let rafId;

  // Mouse drag
  wrap.addEventListener('mousedown', e => {
    isDown = true;
    wrap.style.cursor = 'grabbing';
    startX    = e.pageX - wrap.offsetLeft;
    scrollLeft = wrap.scrollLeft;
    lastX     = e.pageX;
    lastTime  = Date.now();
    velX      = 0;
    cancelAnimationFrame(rafId);
  });

  wrap.addEventListener('mouseleave', () => { isDown = false; wrap.style.cursor = 'grab'; startMomentum(); });
  wrap.addEventListener('mouseup',    () => { isDown = false; wrap.style.cursor = 'grab'; startMomentum(); });

  wrap.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x    = e.pageX - wrap.offsetLeft;
    const walk = (x - startX) * 1.2;
    const now  = Date.now();
    velX = (e.pageX - lastX) / Math.max(1, now - lastTime) * 16;
    lastX    = e.pageX;
    lastTime = now;
    wrap.scrollLeft = scrollLeft - walk;
  });

  // Touch
  let touchStartX, touchScrollLeft;
  wrap.addEventListener('touchstart', e => {
    touchStartX   = e.touches[0].pageX;
    touchScrollLeft = wrap.scrollLeft;
    velX = 0;
    cancelAnimationFrame(rafId);
  }, { passive: true });

  wrap.addEventListener('touchmove', e => {
    const dx = touchStartX - e.touches[0].pageX;
    wrap.scrollLeft = touchScrollLeft + dx;
  }, { passive: true });

  wrap.addEventListener('touchend', () => startMomentum());

  function startMomentum() {
    cancelAnimationFrame(rafId);
    function step() {
      if (Math.abs(velX) < 0.3) return;
      wrap.scrollLeft -= velX;
      velX *= 0.93; // friction
      rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
  }

  // Slow auto-scroll to hint at scrollability, stops on hover
  let autoScroll = true;
  let autoVel = 0.4;
  wrap.addEventListener('mouseenter', () => { autoScroll = false; });
  wrap.addEventListener('mouseleave', () => { autoScroll = true;  });

  function autoStep() {
    if (autoScroll && !isDown) {
      wrap.scrollLeft += autoVel;
      // reverse at edges
      if (wrap.scrollLeft >= wrap.scrollWidth - wrap.clientWidth - 2) autoVel = -0.4;
      if (wrap.scrollLeft <= 2) autoVel = 0.4;
    }
    requestAnimationFrame(autoStep);
  }
  requestAnimationFrame(autoStep);
}