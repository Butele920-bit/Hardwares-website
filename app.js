// My Daily Path — everything is stored in this browser (localStorage).
(() => {
  const KEY = 'dailyPath.v1';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // ---------- data ----------
  const DEFAULT_HABITS = ['💧 Drink water', '🏃 Exercise', '📖 Read', '😴 Sleep early'];
  const blank = () => ({ diary: {}, mood: {}, goals: {}, sessions: [], habits: {}, habitList: [...DEFAULT_HABITS], myQuotes: [] });
  let data;
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { data = blank(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDay = (k) => fromKey(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const TODAY = dayKey();
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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
  // Your own words come first in the rotation, so you see them often.
  const pool = () => [...data.myQuotes.map((q) => [q.text, q.by || 'Me']), ...QUOTES];
  let qi = doy % pool().length;
  const showQuote = () => { const all = pool(), q = all[qi % all.length]; $('#quote-text').textContent = `“${q[0]}”`; $('#quote-author').textContent = `— ${q[1]}`; };
  $('#quote-next').onclick = () => { qi = (qi + 1) % pool().length; showQuote(); };
  $('#quote-add-toggle').onclick = () => { $('#quote-add').hidden = !$('#quote-add').hidden; renderMyQuotes(); };
  $('#quote-save').onclick = () => {
    const text = $('#quote-new').value.trim(); if (!text) return;
    data.myQuotes.unshift({ text, by: $('#quote-new-by').value.trim() });
    save(); $('#quote-new').value = $('#quote-new-by').value = '';
    qi = 0; showQuote(); renderMyQuotes();
  };
  function renderMyQuotes() {
    $('#my-quotes').innerHTML = data.myQuotes.map((q, i) => `<li><span>“${esc(q.text)}”${q.by ? ` <span class="muted">— ${esc(q.by)}</span>` : ''}</span><button class="link" data-delq="${i}">✕</button></li>`).join('');
    $$('[data-delq]').forEach((b) => (b.onclick = () => { data.myQuotes.splice(+b.dataset.delq, 1); save(); qi = 0; showQuote(); renderMyQuotes(); }));
  }

  // ---------- tabs ----------
  const openTab = (name) => {
    $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $$('.tab').forEach((t) => t.classList.toggle('active', t.id === `tab-${name}`));
    if (name === 'history') renderHistory();
    if (name === 'mood') { renderMoodStrip(); renderMoodChart(); }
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
    save(); renderMood(); renderMoodStrip(); renderMoodChart(); refreshToday();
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
  let total = 5 * 60, left = total, running = false, endAt = 0, tick, breathTimer, wakeLock, lastIntervalBell = 0;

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
  function bell(soft) {
    if (!$('#bell-on').checked && !soft) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      [528, 792, 1056].forEach((f, i) => {
        const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, now);
        gn.gain.exponentialRampToValueAtTime((soft ? 0.1 : 0.25) / (i + 1), now + 0.02);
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
    if (left === total) { lastIntervalBell = 0; bell(); }
    try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* ignore */ }
    startSound();
    tick = setInterval(() => {
      left = (endAt - Date.now()) / 1000;
      if (left <= 0) return finish();
      const elapsedMin = Math.floor((total - left) / 60);
      if ($('#interval-bell').checked && elapsedMin > 0 && elapsedMin % 5 === 0 && elapsedMin !== lastIntervalBell) { lastIntervalBell = elapsedMin; bell(true); }
      drawTimer();
    }, 250);
    breathe();
  }
  function pause() {
    running = false;
    clearInterval(tick);
    $('#timer-start').textContent = 'Resume';
    wakeLock?.release?.(); wakeLock = null;
    stopSound();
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
      data.habits = { ...data.habits, ...(incoming.habits || {}) };
      data.habitList = [...new Set([...data.habitList, ...(incoming.habitList || [])])];
      const mq = new Set(data.myQuotes.map((q) => q.text));
      data.myQuotes = [...data.myQuotes, ...(incoming.myQuotes || []).filter((q) => !mq.has(q.text))];
      const seen = new Set(data.sessions.map((s) => s.at));
      data.sessions = [...data.sessions, ...(incoming.sessions || []).filter((s) => !seen.has(s.at))].sort((a, b) => b.at - a.at);
      save(); init(); alert('Backup restored ✓');
    } catch { alert('Sorry, that file could not be read.'); }
    ev.target.value = '';
  };

  // ---------- background sounds (generated, no downloads) ----------
  const SOUNDS = [['none', 'Silence'], ['rain', '🌧 Rain'], ['ocean', '🌊 Ocean'], ['brown', '🌫 Soft noise'], ['bowl', '🔔 Singing bowl']];
  let soundChoice = localStorage.getItem(KEY + '.sound') || 'none', soundNodes = [];
  $('#sound-chips').innerHTML = SOUNDS.map(([k, l]) => `<button data-s="${k}">${l}</button>`).join('');
  const markSound = () => $$('#sound-chips button').forEach((b) => b.classList.toggle('sel', b.dataset.s === soundChoice));
  $$('#sound-chips button').forEach((b) => (b.onclick = () => {
    soundChoice = b.dataset.s; localStorage.setItem(KEY + '.sound', soundChoice); markSound();
    if (running) { stopSound(); startSound(); }
  }));
  markSound();
  function noiseBuffer(ctx, brown) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  function startSound() {
    stopSound();
    if (soundChoice === 'none') return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx, out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, ctx.currentTime);
      out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2);
      out.connect(ctx.destination);
      soundNodes.push(out);
      const src = ctx.createBufferSource(); src.loop = true; soundNodes.push(src);
      if (soundChoice === 'rain') {
        src.buffer = noiseBuffer(ctx, false);
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
        const g = ctx.createGain(); g.gain.value = 0.08;
        src.connect(hp).connect(lp).connect(g).connect(out);
      } else if (soundChoice === 'ocean') {
        src.buffer = noiseBuffer(ctx, true);
        const g = ctx.createGain(); g.gain.value = 0.25;
        const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
        lfo.frequency.value = 0.09; lfoG.gain.value = 0.22;
        lfo.connect(lfoG).connect(g.gain); lfo.start(); soundNodes.push(lfo);
        src.connect(g).connect(out);
      } else if (soundChoice === 'brown') {
        src.buffer = noiseBuffer(ctx, true);
        const g = ctx.createGain(); g.gain.value = 0.3;
        src.connect(g).connect(out);
      } else if (soundChoice === 'bowl') {
        // a low, slowly pulsing drone
        [174, 261.6, 349.2].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
          o.frequency.value = f; g.gain.value = 0.04 / (i + 1);
          lfo.frequency.value = 0.12 + i * 0.05; lg.gain.value = 0.02 / (i + 1);
          lfo.connect(lg).connect(g.gain); o.connect(g).connect(out);
          o.start(); lfo.start(); soundNodes.push(o, lfo);
        });
        return;
      }
      src.start();
    } catch { /* no audio */ }
  }
  function stopSound() {
    soundNodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch { /* already stopped */ } });
    soundNodes = [];
  }

  // ---------- mood chart ----------
  function renderMoodChart() {
    const W = 600, H = 180, P = 24, days = 30, pts = [];
    for (let i = days - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); pts.push({ d, m: data.mood[dayKey(d)] || {} }); }
    const x = (i) => P + (i * (W - 2 * P)) / (days - 1), y = (v) => H - P - ((v - 1) * (H - 2 * P)) / 4;
    const line = (field) => {
      let path = '', pen = false;
      pts.forEach((p, i) => { const v = p.m[field]; if (v) { path += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`; pen = true; } else pen = false; });
      return path;
    };
    const dots = pts.map((p, i) => (p.m.value ? `<circle cx="${x(i)}" cy="${y(p.m.value)}" r="4" class="c-mood"><title>${fmtDay(dayKey(p.d))}: ${MOODS[p.m.value - 1].l}</title></circle>` : '')).join('');
    const grid = MOODS.map((m) => `<line x1="${P}" x2="${W - P}" y1="${y(m.v)}" y2="${y(m.v)}" class="grid"/><text x="0" y="${y(m.v) + 6}" font-size="17">${m.e}</text>`).join('');
    const labels = [0, 10, 20, 29].map((i) => `<text x="${x(i)}" y="${H - 4}" class="axis" text-anchor="middle">${pts[i].d.getMonth() + 1}/${pts[i].d.getDate()}</text>`).join('');
    const any = pts.some((p) => p.m.value);
    $('#mood-chart').innerHTML = any
      ? `<svg viewBox="0 0 ${W} ${H}" class="chart">${grid}<path d="${line('energy')}" class="l-energy"/><path d="${line('value')}" class="l-mood"/>${dots}${labels}</svg>`
      : '<p class="muted">Record your mood for a few days and your trend will appear here.</p>';
    const count = {};
    pts.forEach((p) => (p.m.feelings || []).forEach((f) => (count[f] = (count[f] || 0) + 1)));
    const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6), max = top.length ? top[0][1] : 1;
    $('#feeling-bars').innerHTML = top.length
      ? top.map(([f, n]) => `<div class="bar-row"><span>${esc(f)}</span><div class="bar"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join('')
      : '<p class="muted">No feelings picked yet.</p>';
  }

  // ---------- habits ----------
  function renderHabits() {
    const doneToday = new Set(data.habits[TODAY] || []), editing = !$('#habit-editor').hidden;
    $('#habit-list').innerHTML = data.habitList.map((h, i) =>
      `<button class="habit ${doneToday.has(h) ? 'sel' : ''}" data-h="${i}">${esc(h)}${editing ? ` <span class="x" data-delh="${i}">✕</span>` : ''}</button>`).join('')
      || '<p class="muted">Add a habit you want to build.</p>';
    $$('#habit-list .habit').forEach((b) => (b.onclick = (ev) => {
      const h = data.habitList[+b.dataset.h];
      if (ev.target.dataset.delh !== undefined) { data.habitList.splice(+b.dataset.h, 1); save(); return renderHabits(); }
      const set = new Set(data.habits[TODAY] || []);
      set.has(h) ? set.delete(h) : set.add(h);
      data.habits[TODAY] = [...set]; save(); renderHabits();
    }));
    // this week grid
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const head = `<div></div>${days.map((d) => `<div class="hw-day">${d.toLocaleDateString(undefined, { weekday: 'narrow' })}</div>`).join('')}`;
    const rows = data.habitList.map((h) => `<div class="hw-name">${esc(h)}</div>${days.map((d) => `<div class="hw-cell ${(data.habits[dayKey(d)] || []).includes(h) ? 'on' : ''}"></div>`).join('')}`).join('');
    $('#habit-week').innerHTML = data.habitList.length ? head + rows : '';
  }
  $('#habit-edit').onclick = () => { const ed = $('#habit-editor'); ed.hidden = !ed.hidden; $('#habit-edit').textContent = ed.hidden ? 'Edit' : 'Done'; renderHabits(); };
  $('#habit-add').onclick = () => {
    const v = $('#habit-new').value.trim();
    if (v && !data.habitList.includes(v)) { data.habitList.push(v); save(); }
    $('#habit-new').value = ''; renderHabits();
  };
  $('#habit-new').addEventListener('keydown', (e) => e.key === 'Enter' && $('#habit-add').click());

  // ---------- install as app / offline ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  let installEvt;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#install-btn').hidden = false; });
  $('#install-btn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#install-btn').hidden = true; };

  // ---------- init ----------
  function init() {
    $('#today-label').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    dDate.value = mDate.value = TODAY;
    dDate.max = mDate.max = TODAY;
    qi = data.myQuotes.length ? doy % data.myQuotes.length : doy % pool().length; showQuote(); loadDiary(); renderMood(); renderMoodStrip(); renderMoodChart(); renderHabits(); setDuration(5); renderSessions(); refreshToday();
    const h = location.hash.slice(1);
    if (h && $(`#tab-${h}`)) openTab(h);
  }
  init();
})();
