// My Daily Path — everything is stored in this browser (localStorage).
(() => {
  const KEY = 'dailyPath.v1';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // ---------- data ----------
  const blank = () => ({ diary: {}, mood: {}, goals: {}, sessions: [] });
  let data;
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { data = blank(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDay = (k) => fromKey(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const TODAY = dayKey();

  // ---------- quotes ----------
  const QUOTES = [
    ['Small steps every day add up to big results.', 'Unknown'],
    ['The secret of getting ahead is getting started.', 'Mark Twain'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['Discipline is choosing between what you want now and what you want most.', 'Abraham Lincoln (attributed)'],
    ['Don’t watch the clock; do what it does. Keep going.', 'Sam Levenson'],
    ['Hard work beats talent when talent doesn’t work hard.', 'Tim Notke'],
    ['Success is the sum of small efforts, repeated day in and day out.', 'Robert Collier'],
    ['You don’t have to be great to start, but you have to start to be great.', 'Zig Ziglar'],
    ['The future depends on what you do today.', 'Mahatma Gandhi'],
    ['Quality is not an act, it is a habit.', 'Will Durant'],
    ['Fall seven times, stand up eight.', 'Japanese proverb'],
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['Do something today that your future self will thank you for.', 'Unknown'],
    ['Motivation gets you going, but habit keeps you going.', 'Jim Ryun'],
    ['Great things are done by a series of small things brought together.', 'Vincent van Gogh'],
    ['Well done is better than well said.', 'Benjamin Franklin'],
    ['Energy and persistence conquer all things.', 'Benjamin Franklin'],
    ['The man who moves a mountain begins by carrying away small stones.', 'Confucius'],
    ['If you are tired, learn to rest, not to quit.', 'Banksy'],
    ['Wherever you are, be all there.', 'Jim Elliot'],
    ['Peace comes from within. Do not seek it without.', 'Buddha (attributed)'],
    ['Breathe. You are exactly where you need to be today.', 'Unknown'],
    ['Work hard in silence; let success make the noise.', 'Frank Ocean (attributed)'],
    ['Dream big. Start small. Act now.', 'Robin Sharma'],
    ['Your only competition is who you were yesterday.', 'Unknown'],
    ['What you do every day matters more than what you do once in a while.', 'Gretchen Rubin'],
    ['The best time to plant a tree was 20 years ago. The second best time is now.', 'Chinese proverb'],
    ['Be patient with yourself. Nothing in nature blooms all year.', 'Unknown'],
    ['Action is the foundational key to all success.', 'Pablo Picasso'],
    ['Strive for progress, not perfection.', 'Unknown'],
    ['The mind is everything. What you think, you become.', 'Buddha (attributed)'],
  ];
  const doy = Math.floor((fromKey(TODAY) - new Date(fromKey(TODAY).getFullYear(), 0, 0)) / 864e5);
  let qi = doy % QUOTES.length;
  const showQuote = () => { $('#quote-text').textContent = `“${QUOTES[qi][0]}”`; $('#quote-author').textContent = `— ${QUOTES[qi][1]}`; };
  $('#quote-next').onclick = () => { qi = (qi + 1) % QUOTES.length; showQuote(); };

  // ---------- tabs ----------
  const openTab = (name) => {
    $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $$('.tab').forEach((t) => t.classList.toggle('active', t.id === `tab-${name}`));
    if (name === 'history') renderHistory();
    if (name === 'mood') renderMoodStrip();
    location.hash = name;
    window.scrollTo({ top: 0 });
  };
  $$('.tabs button').forEach((b) => (b.onclick = () => openTab(b.dataset.tab)));
  $$('[data-go]').forEach((b) => (b.onclick = () => openTab(b.dataset.go)));

  // ---------- diary ----------
  const dDate = $('#diary-date');
  const loadDiary = () => {
    const e = data.diary[dDate.value] || {};
    $('#diary-did').value = e.did || '';
    $('#diary-say').value = e.say || '';
    $('#diary-grateful').value = e.grateful || '';
  };
  let diaryTimer;
  const saveDiary = () => {
    const e = { did: $('#diary-did').value, say: $('#diary-say').value, grateful: $('#diary-grateful').value };
    if (e.did.trim() || e.say.trim() || e.grateful.trim()) data.diary[dDate.value] = { ...e, updated: Date.now() };
    else delete data.diary[dDate.value];
    save();
    clearTimeout(diaryTimer);
    $('#diary-saved').textContent = 'Saved ✓';
    diaryTimer = setTimeout(() => ($('#diary-saved').textContent = 'Saves automatically as you type.'), 1500);
    refreshToday();
  };
  ['#diary-did', '#diary-say', '#diary-grateful'].forEach((s) => $(s).addEventListener('input', saveDiary));
  dDate.onchange = loadDiary;

  // ---------- mood ----------
  const MOODS = [
    { v: 1, e: '😞', l: 'Awful' },
    { v: 2, e: '😕', l: 'Low' },
    { v: 3, e: '😐', l: 'Okay' },
    { v: 4, e: '🙂', l: 'Good' },
    { v: 5, e: '😄', l: 'Great' },
  ];
  const FEELINGS = ['Calm', 'Happy', 'Grateful', 'Motivated', 'Proud', 'Loved', 'Tired', 'Stressed', 'Anxious', 'Sad', 'Angry', 'Lonely', 'Bored', 'Confused'];
  const mDate = $('#mood-date');
  const moodOf = (k) => data.mood[k] || {};
  const setMood = (patch) => {
    const k = mDate.value;
    data.mood[k] = { ...moodOf(k), ...patch, updated: Date.now() };
    save(); renderMood(); renderMoodStrip(); refreshToday();
  };
  $('#mood-buttons').innerHTML = MOODS.map((m) => `<button data-v="${m.v}"><span class="emo">${m.e}</span><span>${m.l}</span></button>`).join('');
  $$('#mood-buttons button').forEach((b) => (b.onclick = () => setMood({ value: +b.dataset.v })));
  $('#feeling-chips').innerHTML = FEELINGS.map((f) => `<button data-f="${f}">${f}</button>`).join('');
  $$('#feeling-chips button').forEach((b) => (b.onclick = () => {
    const cur = new Set(moodOf(mDate.value).feelings || []);
    cur.has(b.dataset.f) ? cur.delete(b.dataset.f) : cur.add(b.dataset.f);
    setMood({ feelings: [...cur] });
  }));
  $('#mood-note').addEventListener('input', (e) => { data.mood[mDate.value] = { ...moodOf(mDate.value), note: e.target.value }; save(); });
  $('#mood-energy').addEventListener('input', (e) => { $('#energy-val').textContent = e.target.value; setMood({ energy: +e.target.value }); });
  mDate.onchange = () => renderMood();

  function renderMood() {
    const m = moodOf(mDate.value);
    $$('#mood-buttons button').forEach((b) => b.classList.toggle('sel', +b.dataset.v === m.value));
    $$('#feeling-chips button').forEach((b) => b.classList.toggle('sel', (m.feelings || []).includes(b.dataset.f)));
    if (document.activeElement !== $('#mood-note')) $('#mood-note').value = m.note || '';
    $('#mood-energy').value = m.energy || 3;
    $('#energy-val').textContent = m.energy || 3;
  }
  function renderMoodStrip() {
    const out = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = dayKey(d), m = data.mood[k];
      const emo = m && m.value ? MOODS[m.value - 1].e : '·';
      out.push(`<button data-k="${k}" class="${k === TODAY ? 'today' : ''}" title="${fmtDay(k)}">${emo}<small>${d.getDate()}</small></button>`);
    }
    $('#mood-strip').innerHTML = out.join('');
    $$('#mood-strip button').forEach((b) => (b.onclick = () => { mDate.value = b.dataset.k; renderMood(); }));
  }

  // ---------- goal ----------
  const g = data.goals[TODAY] || {};
  $('#goal-input').value = g.text || '';
  $('#goal-done').checked = !!g.done;
  const saveGoal = () => { data.goals[TODAY] = { text: $('#goal-input').value, done: $('#goal-done').checked }; save(); };
  $('#goal-input').addEventListener('input', saveGoal);
  $('#goal-done').addEventListener('change', saveGoal);

  // ---------- meditation timer ----------
  const PRESETS = [1, 3, 5, 10, 15, 20, 30];
  const CIRC = 2 * Math.PI * 88;
  const ring = $('#ring-fg');
  ring.style.strokeDasharray = CIRC;
  let total = 5 * 60, left = total, running = false, endAt = 0, tick, breathTimer, wakeLock;

  $('#presets').innerHTML = PRESETS.map((m) => `<button data-m="${m}">${m} min</button>`).join('');
  $$('#presets button').forEach((b) => (b.onclick = () => setDuration(+b.dataset.m)));
  $('#custom-set').onclick = () => { const v = +$('#custom-min').value; if (v > 0 && v <= 180) setDuration(v); };

  function setDuration(min) {
    if (running) return;
    total = left = Math.round(min * 60);
    $$('#presets button').forEach((b) => b.classList.toggle('sel', +b.dataset.m === min));
    drawTimer();
  }
  function drawTimer() {
    const s = Math.max(0, Math.ceil(left));
    $('#timer-display').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    ring.style.strokeDashoffset = CIRC * (1 - left / total);
  }

  let audioCtx;
  function bell() {
    if (!$('#bell-on').checked) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      [528, 792, 1056].forEach((f, i) => {
        const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, now);
        gn.gain.exponentialRampToValueAtTime(0.25 / (i + 1), now + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, now + 4);
        o.connect(gn).connect(audioCtx.destination);
        o.start(now); o.stop(now + 4.1);
      });
    } catch { /* no audio */ }
  }

  function breathe() {
    const el = $('#breath'), txt = $('#breath-text');
    clearTimeout(breathTimer);
    if (!running || !$('#breath-guide').checked) { el.className = 'breath'; txt.textContent = ''; return; }
    const cycle = (inhale) => {
      if (!running) return;
      el.className = `breath on ${inhale ? 'in' : 'out'}`;
      txt.textContent = inhale ? 'Breathe in…' : 'Breathe out…';
      breathTimer = setTimeout(() => cycle(!inhale), inhale ? 4000 : 6000);
    };
    cycle(true);
  }
  $('#breath-guide').onchange = breathe;

  async function start() {
    if (left <= 0) left = total;
    running = true;
    endAt = Date.now() + left * 1000;
    $('#timer-start').textContent = 'Pause';
    if (left === total) bell();
    try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* ignore */ }
    tick = setInterval(() => {
      left = (endAt - Date.now()) / 1000;
      if (left <= 0) finish(); else drawTimer();
    }, 250);
    breathe();
  }
  function pause() {
    running = false;
    clearInterval(tick);
    $('#timer-start').textContent = 'Resume';
    wakeLock?.release?.(); wakeLock = null;
    breathe();
  }
  function finish() {
    pause();
    left = 0; drawTimer();
    $('#timer-start').textContent = 'Start';
    bell();
    data.sessions.unshift({ date: TODAY, at: Date.now(), minutes: Math.round(total / 6) / 10 });
    save(); renderSessions(); refreshToday();
    $('#breath-text').textContent = 'Well done 🙏';
  }
  $('#timer-start').onclick = () => (running ? pause() : start());
  $('#timer-reset').onclick = () => { pause(); left = total; $('#timer-start').textContent = 'Start'; drawTimer(); };

  function renderSessions() {
    const list = data.sessions.slice(0, 10);
    $('#session-list').innerHTML = list.length
      ? list.map((s) => `<li><span>${fmtDay(s.date)}</span><b>${s.minutes} min</b></li>`).join('')
      : '<li class="muted">No sessions yet — try 3 minutes today.</li>';
  }

  // ---------- today / stats / streak ----------
  const activeDay = (k) => !!(data.diary[k] || (data.mood[k] && data.mood[k].value) || data.sessions.some((s) => s.date === k));
  function streak() {
    let n = 0; const d = new Date();
    if (!activeDay(dayKey(d))) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
    while (activeDay(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function refreshToday() {
    $('#check-diary').classList.toggle('done', !!data.diary[TODAY]);
    $('#check-mood').classList.toggle('done', !!(data.mood[TODAY] && data.mood[TODAY].value));
    $('#check-med').classList.toggle('done', data.sessions.some((s) => s.date === TODAY));
    $('#streak-num').textContent = streak();
    $('#stat-entries').textContent = Object.keys(data.diary).length;
    $('#stat-minutes').textContent = Math.round(data.sessions.reduce((a, s) => a + s.minutes, 0));
    const week = [];
    for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); const m = data.mood[dayKey(d)]; if (m && m.value) week.push(m.value); }
    $('#stat-mood').textContent = week.length ? MOODS[Math.round(week.reduce((a, b) => a + b) / week.length) - 1].e : '–';
  }

  // ---------- history ----------
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function renderHistory() {
    const q = $('#search').value.trim().toLowerCase();
    const keys = new Set([...Object.keys(data.diary), ...Object.keys(data.mood), ...data.sessions.map((s) => s.date)]);
    const rows = [...keys].sort().reverse().filter((k) => {
      if (!q) return true;
      const e = data.diary[k] || {}, m = data.mood[k] || {};
      return [e.did, e.say, e.grateful, m.note, ...(m.feelings || [])].join(' ').toLowerCase().includes(q);
    }).map((k) => {
      const e = data.diary[k] || {}, m = data.mood[k] || {};
      const mins = data.sessions.filter((s) => s.date === k).reduce((a, s) => a + s.minutes, 0);
      return `<div class="day">
        <div class="day-head"><b>${m.value ? MOODS[m.value - 1].e + ' ' : ''}${fmtDay(k)}</b>
          <button class="link" data-edit="${k}">Edit</button></div>
        ${(m.feelings || []).map((f) => `<span class="tag">${esc(f)}</span>`).join('')}
        ${mins ? `<span class="tag">🧘 ${Math.round(mins * 10) / 10} min</span>` : ''}
        ${e.did ? `<p><b>Did:</b> ${esc(e.did)}</p>` : ''}
        ${e.say ? `<p><b>Thoughts:</b> ${esc(e.say)}</p>` : ''}
        ${e.grateful ? `<p><b>Grateful for:</b> ${esc(e.grateful)}</p>` : ''}
        ${m.note ? `<p><b>Feeling:</b> ${esc(m.note)}</p>` : ''}
      </div>`;
    });
    $('#history-list').innerHTML = rows.join('') || '<p class="muted">Nothing here yet. Your story starts today.</p>';
    $$('[data-edit]').forEach((b) => (b.onclick = () => { dDate.value = mDate.value = b.dataset.edit; loadDiary(); renderMood(); openTab('diary'); }));
  }
  $('#search').addEventListener('input', renderHistory);

  // ---------- backup ----------
  $('#export-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `daily-path-backup-${TODAY}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $('#import-file').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const incoming = JSON.parse(await f.text());
      if (!confirm('Merge this backup into your current records?')) return;
      data.diary = { ...data.diary, ...(incoming.diary || {}) };
      data.mood = { ...data.mood, ...(incoming.mood || {}) };
      data.goals = { ...data.goals, ...(incoming.goals || {}) };
      const seen = new Set(data.sessions.map((s) => s.at));
      data.sessions = [...data.sessions, ...(incoming.sessions || []).filter((s) => !seen.has(s.at))].sort((a, b) => b.at - a.at);
      save(); init(); alert('Backup restored ✓');
    } catch { alert('Sorry, that file could not be read.'); }
    ev.target.value = '';
  };

  // ---------- init ----------
  function init() {
    $('#today-label').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    dDate.value = mDate.value = TODAY;
    dDate.max = mDate.max = TODAY;
    showQuote(); loadDiary(); renderMood(); renderMoodStrip(); setDuration(5); renderSessions(); refreshToday();
    const h = location.hash.slice(1);
    if (h && $(`#tab-${h}`)) openTab(h);
  }
  init();
})();
