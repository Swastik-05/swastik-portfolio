/* demos/anomaly-detector.js
   Streams synthetic logs aligned with backend logic:
   rule-based + trend + z-score + percentile detection
*/

export function initAnomalyDetector() {
  const container = document.getElementById('anomaly-demo');
  if (!container) return;

  const streamEl = container.querySelector('.anomaly-stream');
  const btnStart = container.querySelector('[data-an-btn="start"]');
  const btnStop  = container.querySelector('[data-an-btn="stop"]');
  const countNormal   = container.querySelector('[data-an="normal"]');
  const countAnomalies= container.querySelector('[data-an="anomalies"]');
  const countTotal    = container.querySelector('[data-an="total"]');
  const countRate     = container.querySelector('[data-an="rate"]');

  let interval = null;
  let normal = 0, anomalies = 0, total = 0;

  // history of last N error flags (1 = error, 0 = normal)
  const errorHistory = [];

  const services = ['auth-svc', 'order-api', 'inventory', 'payment-gw', 'notif-svc'];
  const endpoints = ['/api/login', '/api/orders', '/api/stock', '/api/charge', '/ws/notify'];

  function getLevel(isError) {
    if (isError) return 'ERROR';
    return Math.random() < 0.15 ? 'WARN' : 'INFO';
  }

  // ---------------- DETECTION LOGIC ----------------

  function ruleBasedAnomaly(history) {
    const sum = history.reduce((a,b)=>a+b,0);
    return sum > 8; // similar to backend threshold
  }

  function trendAnomaly(history) {
    if (history.length < 5) return false;
    const prev = history.slice(0, -1);
    const current = history[history.length - 1];
    const avg = prev.reduce((a,b)=>a+b,0) / prev.length;
    return avg > 0 && current > 2 * avg;
  }

  function zScoreAnomaly(history) {
    if (history.length < 10) return false;
    const prev = history.slice(0, -1);
    const current = history[history.length - 1];
    const mean = prev.reduce((a,b)=>a+b,0) / prev.length;
    const variance = prev.map(v => (v - mean) ** 2).reduce((a,b)=>a+b,0) / prev.length;
    const std = Math.sqrt(variance);
    if (std === 0) return false;
    const z = (current - mean) / std;
    return z > 2.5;
  }

  function percentileAnomaly(history) {
    if (history.length < 5) return false;
    const prev = history.slice(0, -1).sort((a,b)=>a-b);
    const current = history[history.length - 1];
    const index = Math.min(prev.length - 1, Math.floor(0.9 * prev.length));
    const threshold = prev[index];
    return current > threshold;
  }

  // ---------------- STREAM LOGS ----------------

  function tick() {
    const now = new Date();
    const ts  = now.toISOString().replace('T',' ').slice(0,23);
    const svc = services[Math.floor(Math.random()*services.length)];

    // simulate realistic error occurrence
    const isError = Math.random() < 0.2; // ~20% error rate
    errorHistory.push(isError ? 1 : 0);

    if (errorHistory.length > 30) errorHistory.shift();

    const level = getLevel(isError);

    // detection
    const rule = ruleBasedAnomaly(errorHistory);
    const trend = trendAnomaly(errorHistory);
    const zscore = zScoreAnomaly(errorHistory);
    const percentile = percentileAnomaly(errorHistory);

    const isAnomaly = isError && (rule || trend || zscore || percentile);

    total++;
    if (isAnomaly) anomalies++;
    else normal++;

    const msg = isError
      ? `GET ${endpoints[Math.floor(Math.random()*5)]} 500 — Internal Server Error`
      : `GET ${endpoints[Math.floor(Math.random()*5)]} 200 — OK`;

    const badges = `
      ${rule ? '<span class="anomaly-badge">rule</span>' : ''}
      ${trend ? '<span class="anomaly-badge">trend</span>' : ''}
      ${zscore ? '<span class="anomaly-badge">z-score</span>' : ''}
      ${percentile ? '<span class="anomaly-badge">percentile</span>' : ''}
    `;

    const line = document.createElement('div');
    line.className = `log-line${isAnomaly ? ' anomaly' : ''}`;
    line.innerHTML = `
      <span class="log-ts">${ts}</span>
      <span class="log-lvl ${level}">${level}</span>
      <span class="log-msg">[${svc}] ${msg} ${badges}</span>
    `;

    streamEl.appendChild(line);
    streamEl.scrollTop = streamEl.scrollHeight;

    while (streamEl.children.length > 100) {
      streamEl.removeChild(streamEl.firstChild);
    }

    // update metrics
    if (countNormal)    countNormal.textContent    = normal;
    if (countAnomalies) countAnomalies.textContent = anomalies;
    if (countTotal)     countTotal.textContent     = total;
    if (countRate)      countRate.textContent =
      total > 0 ? ((anomalies/total)*100).toFixed(1)+'%' : '0%';
  }

  // ---------------- CONTROLS ----------------

  btnStart?.addEventListener('click', () => {
    if (interval) return;
    interval = setInterval(tick, 350);
    btnStart.disabled = true;
    btnStop.disabled  = false;
    btnStart.textContent = 'Streaming…';
  });

  btnStop?.addEventListener('click', () => {
    clearInterval(interval);
    interval = null;
    btnStart.disabled = false;
    btnStop.disabled  = true;
    btnStart.textContent = 'Start Stream';
  });

  // auto start
  setTimeout(() => btnStart?.click(), 600);
}
