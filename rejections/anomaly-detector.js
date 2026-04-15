/* demos/anomaly-detector.js
   Streams synthetic log lines, detects anomalies via z-score + threshold */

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
  const errorHistory = [];

  const services = ['auth-svc', 'order-api', 'inventory', 'payment-gw', 'notif-svc'];
  const endpoints = ['/api/login', '/api/orders', '/api/stock', '/api/charge', '/ws/notify'];
  const normalMsgs = [
    ms => `GET ${endpoints[Math.floor(Math.random()*5)]} 200 ${ms}ms`,
    ms => `POST /api/orders 201 ${ms}ms — order created`,
    ms => `Cache hit ratio: ${(0.85 + Math.random()*0.1).toFixed(2)}`,
    ms => `DB query OK — ${ms}ms — rows: ${Math.floor(Math.random()*500)}`,
    ms => `Health check passed — uptime 99.9%`,
  ];
  const anomalyMsgs = [
    ms => `GET /api/orders 500 ${ms}ms — Internal Server Error`,
    ms => `DB connection timeout after ${ms}ms`,
    ms => `Memory usage spike: ${(85 + Math.random()*12).toFixed(1)}%`,
    ms => `POST /api/charge 503 ${ms}ms — Service Unavailable`,
    ms => `Error rate: ${(15 + Math.random()*20).toFixed(1)}% [threshold: 5%]`,
  ];

  function getLevel(isAnomaly) {
    if (isAnomaly) return 'ERROR';
    return Math.random() < 0.15 ? 'WARN' : 'INFO';
  }

  function zScoreAnomaly(val, history) {
    if (history.length < 10) return false;
    const mean = history.reduce((a,b)=>a+b,0)/history.length;
    const std  = Math.sqrt(history.map(v=>(v-mean)**2).reduce((a,b)=>a+b,0)/history.length);
    return std > 0 && Math.abs(val - mean) / std > 2.5;
  }

  function tick() {
    const now = new Date();
    const ts  = now.toISOString().replace('T',' ').slice(0,23);
    const svc = services[Math.floor(Math.random()*services.length)];
    const ms  = Math.floor(Math.random() < 0.9 ? 20 + Math.random()*180 : 800 + Math.random()*2000);
    errorHistory.push(ms);
    if (errorHistory.length > 30) errorHistory.shift();

    const forceAnomaly = Math.random() < 0.12;
    const zAnomaly     = zScoreAnomaly(ms, errorHistory);
    const isAnomaly    = forceAnomaly || zAnomaly;
    const level        = getLevel(isAnomaly);

    total++;
    if (isAnomaly) anomalies++;
    else normal++;

    const msg = isAnomaly
      ? anomalyMsgs[Math.floor(Math.random()*anomalyMsgs.length)](ms)
      : normalMsgs[Math.floor(Math.random()*normalMsgs.length)](ms);

    const line = document.createElement('div');
    line.className = `log-line${isAnomaly ? ' anomaly' : ''}`;
    line.innerHTML = `
      <span class="log-ts">${ts}</span>
      <span class="log-lvl ${level}">${level}</span>
      <span class="log-msg">[${svc}] ${msg}${isAnomaly ? '<span class="anomaly-badge">anomaly</span>' : ''}
        ${zAnomaly ? '<span class="anomaly-badge">z-score</span>' : ''}
      </span>
    `;

    streamEl.appendChild(line);
    streamEl.scrollTop = streamEl.scrollHeight;
    while (streamEl.children.length > 100) streamEl.removeChild(streamEl.firstChild);

    // Update metrics
    if (countNormal)    countNormal.textContent    = normal;
    if (countAnomalies) countAnomalies.textContent = anomalies;
    if (countTotal)     countTotal.textContent     = total;
    if (countRate)      countRate.textContent      = total > 0
      ? ((anomalies/total)*100).toFixed(1)+'%' : '0%';
  }

  btnStart?.addEventListener('click', () => {
    if (interval) return;
    interval = setInterval(tick, 350);
    btnStart.disabled = true;
    btnStop.disabled  = false;
    btnStart.textContent = 'Streaming…';
  });

  btnStop?.addEventListener('click', () => {
    clearInterval(interval); interval = null;
    btnStart.disabled = false;
    btnStop.disabled  = true;
    btnStart.textContent = 'Start Stream';
  });

  // Auto-start after short delay
  setTimeout(() => btnStart?.click(), 600);
}