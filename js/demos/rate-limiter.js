/* demos/rate-limiter.js
   Token Bucket simulation — 10 tokens/s refill, burst capacity 20 */

export function initRateLimiter() {
  const container = document.getElementById('rl-demo');
  if (!container) return;

  // State
  const CAPACITY    = 20;
  const REFILL_RATE = 10; // tokens per second
  let tokens        = CAPACITY;
  let accepted      = 0;
  let rejected      = 0;
  let totalRequests = 0;
  let running       = false;
  let refillInterval, burstInterval;

  // Elements
  const logEl    = container.querySelector('.rl-log');
  const bucketsEl = container.querySelector('.token-bucket-vis');
  const valAccepted = container.querySelector('[data-rl="accepted"]');
  const valRejected = container.querySelector('[data-rl="rejected"]');
  const valTokens   = container.querySelector('[data-rl="tokens"]');
  const valLatency  = container.querySelector('[data-rl="latency"]');
  const btnSingle   = container.querySelector('[data-rl-btn="single"]');
  const btnBurst    = container.querySelector('[data-rl-btn="burst"]');
  const btnReset    = container.querySelector('[data-rl-btn="reset"]');

  // Build token bucket visual (20 slots)
  if (bucketsEl) {
    bucketsEl.innerHTML = '';
    for (let i = 0; i < CAPACITY; i++) {
      const s = document.createElement('div');
      s.className = 'token-slot full';
      s.id = `ts-${i}`;
      bucketsEl.appendChild(s);
    }
  }

  function updateBucketVis() {
    const slots = bucketsEl?.querySelectorAll('.token-slot');
    if (!slots) return;
    slots.forEach((s, i) => {
      s.className = 'token-slot ' + (i < Math.floor(tokens) ? 'full' : 'empty');
    });
  }

  function updateMetrics() {
    if (valAccepted) valAccepted.textContent = accepted;
    if (valRejected) valRejected.textContent = rejected;
    if (valTokens)   valTokens.textContent   = Math.floor(tokens);
    if (valLatency)  valLatency.textContent   = totalRequests > 0
      ? (40 + Math.random() * 20).toFixed(0) + 'ms' : '—';
  }

  function addLog(msg, type = 'info') {
    if (!logEl) return;
    const now = new Date();
    const ts  = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}.${now.getMilliseconds().toString().padStart(3,'0')}`;
    const line = document.createElement('div');
    line.className = `rl-log-entry ${type}`;
    line.textContent = `[${ts}] ${msg}`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
    // Trim log
    while (logEl.children.length > 80) logEl.removeChild(logEl.firstChild);
  }

  function sendRequest(userId = null) {
    const uid = userId ?? `user-${Math.floor(Math.random() * 5) + 1}`;
    totalRequests++;
    if (tokens >= 1) {
      tokens -= 1;
      accepted++;
      addLog(`✓ ${uid} → ACCEPTED  [tokens: ${Math.floor(tokens)}/${CAPACITY}]`, 'ok');
    } else {
      rejected++;
      addLog(`✗ ${uid} → REJECTED  [bucket empty — rate limit hit]`, 'rej');
    }
    updateBucketVis();
    updateMetrics();
  }

  // Refill tokens
  function startRefill() {
    refillInterval = setInterval(() => {
      tokens = Math.min(CAPACITY, tokens + REFILL_RATE / 10);
      updateBucketVis();
      updateMetrics();
    }, 100);
  }

  function reset() {
    tokens = CAPACITY; accepted = 0; rejected = 0; totalRequests = 0;
    if (logEl) logEl.innerHTML = '';
    updateBucketVis();
    updateMetrics();
    addLog('System initialized — Token Bucket ready [capacity: 20, refill: 10/s]', 'info');
    addLog('Algorithm: Token Bucket | Concurrency: per-user via ConcurrentHashMap', 'info');
  }

  // Button handlers
  btnSingle?.addEventListener('click', () => sendRequest());

  btnBurst?.addEventListener('click', () => {
    if (running) return;
    running = true;
    btnBurst.textContent = 'Running…';
    btnBurst.disabled = true;
    addLog('⚡ Burst test started — sending 30 requests across 5 users…', 'info');
    // 🔥 TRUE BURST — no delay
    clearInterval(refillInterval);

    for (let i = 0; i < 30; i++) {
    sendRequest(`user-${(i % 5) + 1}`);
    }

    updateBucketVis();
    updateMetrics();

    const pct = Math.round((rejected / totalRequests) * 100);
    addLog(`Burst complete — ${rejected}/${totalRequests} rejected (${pct}%)`, 'info');

    startRefill();

    running = false;
    btnBurst.textContent = 'Burst Test (30 req)';
    btnBurst.disabled = false;
  });

  btnReset?.addEventListener('click', reset);

  startRefill();
  reset();
}