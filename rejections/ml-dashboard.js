/* demos/ml-dashboard.js — DRDO-inspired ML metrics viz */
export function initMLDashboard() {
  const container = document.getElementById('ml-demo');
  if (!container) return;

  // Animate bar charts when visible
  const fills = container.querySelectorAll('.bc-fill, .bench-bar');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('animated'), 200);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  fills.forEach(f => obs.observe(f));

  // R² gauge animation
  const r2El = container.querySelector('[data-r2]');
  if (r2El) {
    const obs2 = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateR2(r2El, 0.83);
          obs2.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    obs2.observe(r2El);
  }
}

function animateR2(el, target) {
  let val = 0;
  const dur = 1800;
  let start = null;
  const svg = el.querySelector('circle.r2-fill');
  const text = el.querySelector('.r2-text');
  const circumference = 2 * Math.PI * 54; // r=54

  const step = ts => {
    if (!start) start = ts;
    const prog = Math.min((ts-start)/dur, 1);
    const ease = 1 - Math.pow(1-prog, 3);
    val = target * ease;
    const offset = circumference * (1 - val);
    if (svg) svg.style.strokeDashoffset = offset;
    if (text) text.textContent = val.toFixed(2);
    if (prog < 1) requestAnimationFrame(step);
  };
  if (svg) svg.style.strokeDasharray = circumference;
  requestAnimationFrame(step);
}


/* demos/benchmark-chart.js — 14× speedup visualization */
export function initBenchmarkChart() {
  const container = document.getElementById('bench-demo');
  if (!container) return;

  const bars = container.querySelectorAll('.bench-bar');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        bars.forEach((b, i) => {
          setTimeout(() => b.classList.add('animated'), i * 80);
        });
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  if (bars.length) obs.observe(bars[0]);
}