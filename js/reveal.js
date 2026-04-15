/* reveal.js — cinematic scroll reveals, counters, skill bars */

// ── Scroll reveal ──
export function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });
  els.forEach(el => obs.observe(el));
}

// ── Animated counters ──
export function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target   = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals ?? '0');
      const suffix   = el.dataset.suffix ?? '';
      const dur = 1600;
      let startTs = null;

      const step = ts => {
        if (!startTs) startTs = ts;
        const prog = Math.min((ts - startTs) / dur, 1);
        const ease = 1 - Math.pow(1 - prog, 3); // ease-out cubic
        el.textContent = (target * ease).toFixed(decimals) + suffix;
        if (prog < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

// ── Skill bar animations ──
export function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill, .bc-fill, .bench-bar');
  if (!fills.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('animated');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.25 });
  fills.forEach(f => obs.observe(f));
}