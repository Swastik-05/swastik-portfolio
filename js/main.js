/* main.js — init all modules */
import { initCursor }          from './cursor.js';
import { initNav }             from './nav.js';
import { initReveal, initCounters, initSkillBars } from './reveal.js';
import { initRateLimiter }     from './demos/rate-limiter.js';
import { initAnomalyDetector } from './demos/anomaly-detector.js';
import { initMLDashboard, initBenchmarkChart } from './demos/ml-dashboard.js';

// Demo panel toggle
function initDemoToggles() {
  document.querySelectorAll('.demo-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const panelId = btn.dataset.panel;
      const panel = document.getElementById(panelId);
      if (!panel) return;
      const isOpen = panel.classList.contains('open');
      // close all in same project row
      btn.closest('.projects-list')
        ?.querySelectorAll('.project-demo-panel')
        .forEach(p => p.classList.remove('open'));
      btn.closest('.projects-list')
        ?.querySelectorAll('.demo-toggle')
        .forEach(b => b.classList.remove('active'));
      if (!isOpen) {
        panel.classList.add('open');
        btn.classList.add('active');
      }
    });
  });
}

// Hero stat counters
function initHeroStats() {
  const items = [
    { id: 'stat-hackathons', target: 6,    decimals: 0 },
    { id: 'stat-cgpa',       target: 8.03, decimals: 2 },
    { id: 'stat-projects',   target: 3,    decimals: 0 },
    { id: 'stat-speedup',    target: 14,   decimals: 0, suffix: '×' },
  ];
  items.forEach(({ id, target, decimals, suffix = '' }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.count    = target;
    el.dataset.decimals = decimals;
    el.dataset.suffix   = suffix;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Page intro overlay
  const overlay = document.getElementById('pageOverlay');
  if (overlay) setTimeout(() => overlay.remove(), 900);

  initCursor();
  initNav();
  initReveal();
  initCounters();
  initSkillBars();
  initDemoToggles();
  initHeroStats();
  initRateLimiter();
  initAnomalyDetector();
  initMLDashboard();
  initBenchmarkChart();
});