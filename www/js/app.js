/* ===================================================
   DreamFlow - Sleep Tracking App
   Main Application Logic
   =================================================== */

// ─── State ───────────────────────────────────────────
const APP = {
  sleepStart: null,
  sleepInterval: null,
  selectedMood: null,
  selectedRating: 0,
  audioContext: null,
  activeSounds: {},
  soundTimerMinutes: 0,
  soundTimerTimeout: null,
  breathingActive: false,
  breathingTimeout: null,
};

// ─── LocalStorage Helpers ────────────────────────────
const Storage = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(`dreamflow_${key}`);
      return val ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem(`dreamflow_${key}`, JSON.stringify(value));
  },
  getSleepRecords() {
    return this.get('records', []);
  },
  addSleepRecord(record) {
    const records = this.getSleepRecords();
    records.unshift(record);
    this.set('records', records);
  },
  getProfile() {
    return this.get('profile', { name: '', sleepGoal: 8, idealBedtime: '22:30' });
  },
  setProfile(profile) {
    this.set('profile', profile);
  },
  clearAll() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('dreamflow_'));
    keys.forEach(k => localStorage.removeItem(k));
  }
};

// ─── Tips Data ───────────────────────────────────────
const TIPS = [
  { icon: 'fas fa-clock', color: 'blue', title: 'Horario Consistente', text: 'Acuéstate y levántate a la misma hora todos los días, incluso los fines de semana. Esto regula tu reloj biológico.' },
  { icon: 'fas fa-mobile-alt', color: 'pink', title: 'Apaga las Pantallas', text: 'Evita dispositivos electrónicos al menos 30 minutos antes de dormir. La luz azul suprime la melatonina.' },
  { icon: 'fas fa-temperature-low', color: 'teal', title: 'Temperatura Ideal', text: 'Mantén tu habitación entre 18-20°C. Un ambiente fresco favorece el sueño profundo.' },
  { icon: 'fas fa-coffee', color: 'warm', title: 'Limita la Cafeína', text: 'Evita el café, té y chocolate al menos 6 horas antes de dormir. Opta por infusiones relajantes.' },
  { icon: 'fas fa-dumbbell', color: 'gold', title: 'Ejercicio Regular', text: 'Haz ejercicio durante el día, pero evita actividad intensa 3 horas antes de dormir.' },
  { icon: 'fas fa-book', color: 'blue', title: 'Ritual Nocturno', text: 'Crea una rutina relajante: lee un libro, medita o toma un baño caliente antes de dormir.' },
  { icon: 'fas fa-utensils', color: 'warm', title: 'Cena Ligera', text: 'Evita comidas pesadas antes de acostarte. Una cena ligera 2-3 horas antes es lo ideal.' },
  { icon: 'fas fa-bed', color: 'pink', title: 'Solo para Dormir', text: 'Usa tu cama solo para dormir. Evita trabajar, comer o ver TV en la cama.' },
  { icon: 'fas fa-sun', color: 'gold', title: 'Luz Natural', text: 'Exponte a la luz solar por la mañana. Esto ayuda a sincronizar tu ritmo circadiano.' },
  { icon: 'fas fa-brain', color: 'teal', title: 'Gestiona el Estrés', text: 'Practica técnicas de relajación como respiración profunda, meditación o yoga antes de dormir.' },
];

const DAILY_TIPS = [
  'Tomar un baño caliente 90 min antes de dormir puede reducir el tiempo para conciliar el sueño.',
  'La lavanda es un aroma natural que promueve la relajación y mejora la calidad del sueño.',
  'Escribir una lista de pendientes antes de dormir puede liberar tu mente de preocupaciones.',
  'Los ciclos de sueño duran ~90 minutos. Intenta dormir en múltiplos de 90 min.',
  'La posición fetal es la más popular y puede ayudar a reducir los ronquidos.',
  'El magnesio ayuda a relajar los músculos. Considera alimentos ricos en magnesio en la cena.',
  'Usar calcetines para dormir puede ayudarte a conciliar el sueño más rápido.',
  'La meditación de 10 minutos antes de dormir reduce significativamente el insomnio.',
  'Un vaso de leche tibia con miel es un remedio natural para conciliar el sueño.',
  'La técnica 4-7-8 de respiración es una de las más efectivas para dormir rápido.',
];

// ─── Initialize App ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  initParticles();
  initNavigation();
  initHome();
  initTracker();
  initSounds();
  initStats();
  initTips();
  initProfile();
  initBreathing();
});

// ─── Splash Screen ───────────────────────────────────
function initSplash() {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    const app = document.getElementById('app');
    splash.classList.add('fade-out');
    app.classList.remove('hidden');
    setTimeout(() => splash.remove(), 800);
  }, 2500);
}

// ─── Particles ───────────────────────────────────────
function initParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (8 + Math.random() * 15) + 's';
    p.style.animationDelay = Math.random() * 10 + 's';
    p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
    const colors = ['#7c4dff', '#536dfe', '#1de9b6', '#ffd54f', '#f48fb1'];
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    container.appendChild(p);
  }
}

// ─── Navigation ──────────────────────────────────────
function initNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const views = document.querySelectorAll('.view');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.view;
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      views.forEach(v => {
        v.classList.remove('active');
        if (v.id === target) v.classList.add('active');
      });
      // Refresh data on certain views
      if (target === 'viewHome') refreshHome();
      if (target === 'viewStats') refreshStats();
    });
  });

  // Quick action buttons
  document.getElementById('btnStartSleep').addEventListener('click', () => {
    navigateTo('viewTracker');
  });
  document.getElementById('btnQuickSound').addEventListener('click', () => {
    navigateTo('viewSounds');
  });
  document.getElementById('btnQuickTips').addEventListener('click', () => {
    navigateTo('viewTips');
  });
}

function navigateTo(viewId) {
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === viewId);
  });
  document.querySelectorAll('.view').forEach(v => {
    v.classList.toggle('active', v.id === viewId);
  });
  if (viewId === 'viewHome') refreshHome();
  if (viewId === 'viewStats') refreshStats();
}

// ─── HOME VIEW ───────────────────────────────────────
function initHome() {
  refreshHome();
  // Update time every minute
  setInterval(refreshHome, 60000);
}

function refreshHome() {
  updateGreeting();
  updateDate();
  updateQualityCard();
  updateWeekChart();
  updateDailyTip();
}

function updateGreeting() {
  const hour = new Date().getHours();
  const profile = Storage.getProfile();
  const name = profile.name ? `, ${profile.name}` : '';
  let greeting;
  if (hour >= 5 && hour < 12) greeting = `Buenos días${name}`;
  else if (hour >= 12 && hour < 18) greeting = `Buenas tardes${name}`;
  else greeting = `Buenas noches${name}`;
  document.getElementById('greetingText').textContent = greeting;
}

function updateDate() {
  const now = new Date();
  const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const dateStr = now.toLocaleDateString('es-ES', opts);
  document.getElementById('currentDate').textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
}

function updateQualityCard() {
  const records = Storage.getSleepRecords();
  const last = records[0];
  const ring = document.getElementById('qualityRing');
  const scoreEl = document.getElementById('qualityScore');
  const labelEl = document.getElementById('qualityLabel');

  if (!last) {
    ring.style.strokeDashoffset = 326.7;
    scoreEl.textContent = '--';
    labelEl.textContent = 'Registra tu primera noche';
    document.getElementById('lastSleepDuration').textContent = '--';
    document.getElementById('lastBedtime').textContent = '--';
    document.getElementById('lastWakeup').textContent = '--';
    return;
  }

  const score = calculateSleepScore(last);
  const offset = 326.7 - (326.7 * score / 100);
  ring.style.strokeDashoffset = offset;
  scoreEl.textContent = score;

  if (score >= 85) labelEl.textContent = '¡Excelente! 🌟';
  else if (score >= 70) labelEl.textContent = 'Muy bien 😊';
  else if (score >= 50) labelEl.textContent = 'Puede mejorar 😐';
  else labelEl.textContent = 'Necesitas mejorar 😴';

  document.getElementById('lastSleepDuration').textContent = formatDurationShort(last.duration);
  document.getElementById('lastBedtime').textContent = last.bedtime;
  document.getElementById('lastWakeup').textContent = last.wakeTime;
}

function calculateSleepScore(record) {
  const profile = Storage.getProfile();
  const goal = profile.sleepGoal || 8;
  // Duration score (0-50)
  const durationHours = record.duration / 3600000;
  const durationScore = Math.min(50, (durationHours / goal) * 50);
  // Rating score (0-30)
  const ratingScore = (record.rating / 5) * 30;
  // Bedtime score (0-20)
  const idealTime = profile.idealBedtime || '22:30';
  const [ih, im] = idealTime.split(':').map(Number);
  const [bh, bm] = record.bedtime.split(':').map(Number);
  const idealMin = ih * 60 + im;
  let bedMin = bh * 60 + bm;
  if (bedMin < 12 * 60) bedMin += 24 * 60; // after midnight
  let idealMinAdj = idealMin;
  if (idealMinAdj < 12 * 60) idealMinAdj += 24 * 60;
  const diff = Math.abs(bedMin - idealMinAdj);
  const bedtimeScore = Math.max(0, 20 - (diff / 6));

  return Math.round(Math.min(100, durationScore + ratingScore + bedtimeScore));
}

function updateWeekChart() {
  const chart = document.getElementById('weekChart');
  const labels = document.getElementById('weekLabels');
  chart.innerHTML = '';
  labels.innerHTML = '';

  const records = Storage.getSleepRecords();
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const today = new Date();
  const maxHours = 12;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const record = records.find(r => r.date === dateStr);
    const hours = record ? record.duration / 3600000 : 0;
    const height = hours > 0 ? Math.max(6, (hours / maxHours) * 100) : 6;

    const bar = document.createElement('div');
    bar.className = `week-bar ${hours === 0 ? 'empty' : ''} ${i === 0 ? 'today' : ''}`;
    bar.style.height = height + '%';
    bar.title = hours > 0 ? `${hours.toFixed(1)}h` : 'Sin datos';
    chart.appendChild(bar);

    const label = document.createElement('div');
    label.className = `week-label ${i === 0 ? 'today' : ''}`;
    label.textContent = days[d.getDay()];
    labels.appendChild(label);
  }
}

function updateDailyTip() {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const tip = DAILY_TIPS[dayOfYear % DAILY_TIPS.length];
  document.getElementById('dailyTip').textContent = tip;
}

// ─── TRACKER VIEW ────────────────────────────────────
function initTracker() {
  // Update clock
  updateTrackerClock();
  setInterval(updateTrackerClock, 1000);

  // Alarm toggle
  document.getElementById('alarmEnabled').addEventListener('change', (e) => {
    document.getElementById('alarmTimePicker').style.display = e.target.checked ? 'block' : 'none';
  });

  // Mood buttons
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      APP.selectedMood = btn.dataset.mood;
    });
  });

  // Start sleep
  document.getElementById('btnSleepStart').addEventListener('click', startSleep);

  // Wake up
  document.getElementById('btnWakeUp').addEventListener('click', wakeUp);

  // Rating stars
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const rating = parseInt(btn.dataset.rating);
      APP.selectedRating = rating;
      document.querySelectorAll('.star-btn').forEach((s, i) => {
        s.classList.toggle('active', i < rating);
      });
    });
  });

  // Save summary
  document.getElementById('btnSaveSummary').addEventListener('click', saveSleepRecord);

  // Check if there's an ongoing sleep session
  const ongoing = Storage.get('ongoingSleep');
  if (ongoing) {
    APP.sleepStart = new Date(ongoing.start);
    APP.selectedMood = ongoing.mood;
    showSleepingState();
  }
}

function updateTrackerClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const el = document.getElementById('trackerCurrentTime');
  if (el) el.textContent = time;
}

function startSleep() {
  APP.sleepStart = new Date();
  Storage.set('ongoingSleep', { start: APP.sleepStart.toISOString(), mood: APP.selectedMood });
  showSleepingState();
}

function showSleepingState() {
  document.getElementById('trackerReady').classList.add('hidden');
  document.getElementById('trackerSleeping').classList.remove('hidden');
  document.getElementById('trackerSummary').classList.add('hidden');

  document.getElementById('sleepStartedAt').textContent = APP.sleepStart.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  // Alarm info
  const alarmEnabled = document.getElementById('alarmEnabled').checked;
  if (alarmEnabled) {
    document.getElementById('alarmInfoItem').style.display = '';
    document.getElementById('alarmSetFor').textContent = document.getElementById('alarmTime').value;
  }

  // Start elapsed timer
  updateSleepElapsed();
  APP.sleepInterval = setInterval(updateSleepElapsed, 1000);
}

function updateSleepElapsed() {
  const elapsed = Date.now() - APP.sleepStart.getTime();
  const h = String(Math.floor(elapsed / 3600000)).padStart(2, '0');
  const m = String(Math.floor((elapsed % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((elapsed % 60000) / 1000)).padStart(2, '0');
  document.getElementById('sleepElapsed').textContent = `${h}:${m}:${s}`;
}

function wakeUp() {
  clearInterval(APP.sleepInterval);
  const wakeTime = new Date();
  const duration = wakeTime - APP.sleepStart;

  // Show summary
  document.getElementById('trackerSleeping').classList.add('hidden');
  document.getElementById('trackerSummary').classList.remove('hidden');

  const hours = duration / 3600000;
  document.getElementById('summaryDuration').textContent = hours.toFixed(1) + 'h';
  document.getElementById('summaryBedtime').textContent = APP.sleepStart.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('summaryWakeTime').textContent = wakeTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  // Store temp data
  APP.tempRecord = {
    date: APP.sleepStart.toISOString().split('T')[0],
    bedtime: APP.sleepStart.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    wakeTime: wakeTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    duration: duration,
    mood: APP.selectedMood,
  };

  Storage.set('ongoingSleep', null);
}

function saveSleepRecord() {
  if (!APP.tempRecord) return;

  APP.tempRecord.rating = APP.selectedRating || 3;
  APP.tempRecord.dreamNote = document.getElementById('dreamNote').value;

  Storage.addSleepRecord(APP.tempRecord);

  // Reset
  APP.tempRecord = null;
  APP.selectedRating = 0;
  APP.selectedMood = null;
  document.getElementById('dreamNote').value = '';
  document.querySelectorAll('.star-btn').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));

  // Go back to ready state
  document.getElementById('trackerSummary').classList.add('hidden');
  document.getElementById('trackerReady').classList.remove('hidden');

  // Navigate home
  navigateTo('viewHome');
  showToast('¡Registro guardado! 🌙');
}

// ─── SOUNDS VIEW ─────────────────────────────────────
function initSounds() {
  // Web Audio API
  try {
    APP.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    console.warn('Web Audio API not supported');
  }

  document.querySelectorAll('.sound-card').forEach(card => {
    const sound = card.dataset.sound;
    const toggleBtn = card.querySelector('.sound-toggle-btn');
    const volumeSlider = card.querySelector('.sound-volume');

    toggleBtn.addEventListener('click', () => {
      if (APP.activeSounds[sound]) {
        stopSound(sound);
        card.classList.remove('playing');
        toggleBtn.innerHTML = '<i class="fas fa-play"></i>';
      } else {
        // Ensure audio context is running
        if (APP.audioContext && APP.audioContext.state === 'suspended') {
          APP.audioContext.resume();
        }
        playSound(sound);
        card.classList.add('playing');
        toggleBtn.innerHTML = '<i class="fas fa-pause"></i>';
      }
    });

    volumeSlider.addEventListener('input', () => {
      if (APP.activeSounds[sound] && APP.activeSounds[sound].gainNode) {
        APP.activeSounds[sound].gainNode.gain.value = volumeSlider.value / 100;
      }
    });
  });

  // Timer buttons
  document.querySelectorAll('.timer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.timer-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      APP.soundTimerMinutes = parseInt(btn.dataset.minutes);

      if (APP.soundTimerTimeout) clearTimeout(APP.soundTimerTimeout);

      const status = document.getElementById('soundTimerStatus');
      if (APP.soundTimerMinutes > 0) {
        status.textContent = `Los sonidos se detendrán en ${APP.soundTimerMinutes} min`;
        APP.soundTimerTimeout = setTimeout(() => {
          stopAllSounds();
          status.textContent = 'Sonidos detenidos';
        }, APP.soundTimerMinutes * 60000);
      } else {
        status.textContent = 'Sin temporizador';
      }
    });
  });
}

function playSound(type) {
  if (!APP.audioContext) return;

  const ctx = APP.audioContext;
  const gainNode = ctx.createGain();
  const card = document.querySelector(`.sound-card[data-sound="${type}"]`);
  const volume = card.querySelector('.sound-volume').value / 100;
  gainNode.gain.value = volume;
  gainNode.connect(ctx.destination);

  let source;

  switch (type) {
    case 'rain':
      source = createNoiseSource(ctx, 'brown', gainNode);
      // Add a filter to make it sound more like rain
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 800;
      rainFilter.Q.value = 0.5;
      source.disconnect();
      source.connect(rainFilter);
      rainFilter.connect(gainNode);
      APP.activeSounds[type] = { source, gainNode, extra: [rainFilter] };
      break;

    case 'ocean':
      source = createNoiseSource(ctx, 'pink', gainNode);
      // Create wave-like modulation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.1;
      lfoGain.gain.value = 0.3;
      lfo.connect(lfoGain);
      lfoGain.connect(gainNode.gain);
      lfo.start();
      APP.activeSounds[type] = { source, gainNode, extra: [lfo, lfoGain] };
      break;

    case 'forest':
      source = createNoiseSource(ctx, 'pink', gainNode);
      const forestFilter = ctx.createBiquadFilter();
      forestFilter.type = 'highpass';
      forestFilter.frequency.value = 2000;
      source.disconnect();
      source.connect(forestFilter);
      forestFilter.connect(gainNode);
      // Add bird chirps with oscillator
      const bird = ctx.createOscillator();
      const birdGain = ctx.createGain();
      bird.frequency.value = 3000;
      bird.type = 'sine';
      birdGain.gain.value = 0.02;
      bird.connect(birdGain);
      birdGain.connect(ctx.destination);
      // Modulate bird
      const birdLfo = ctx.createOscillator();
      const birdLfoGain = ctx.createGain();
      birdLfo.frequency.value = 3;
      birdLfoGain.gain.value = 1000;
      birdLfo.connect(birdLfoGain);
      birdLfoGain.connect(bird.frequency);
      bird.start();
      birdLfo.start();
      APP.activeSounds[type] = { source, gainNode, extra: [forestFilter, bird, birdGain, birdLfo, birdLfoGain] };
      break;

    case 'fireplace':
      source = createNoiseSource(ctx, 'brown', gainNode);
      const fireFilter = ctx.createBiquadFilter();
      fireFilter.type = 'lowpass';
      fireFilter.frequency.value = 400;
      source.disconnect();
      source.connect(fireFilter);
      fireFilter.connect(gainNode);
      // Crackle
      const crackle = ctx.createOscillator();
      const crackleGain = ctx.createGain();
      crackle.type = 'sawtooth';
      crackle.frequency.value = 40;
      crackleGain.gain.value = 0.015;
      crackle.connect(crackleGain);
      crackleGain.connect(ctx.destination);
      crackle.start();
      APP.activeSounds[type] = { source, gainNode, extra: [fireFilter, crackle, crackleGain] };
      break;

    case 'wind':
      source = createNoiseSource(ctx, 'white', gainNode);
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 500;
      windFilter.Q.value = 0.3;
      source.disconnect();
      source.connect(windFilter);
      windFilter.connect(gainNode);
      // Wind modulation
      const windLfo = ctx.createOscillator();
      const windLfoGain = ctx.createGain();
      windLfo.frequency.value = 0.2;
      windLfoGain.gain.value = 200;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);
      windLfo.start();
      APP.activeSounds[type] = { source, gainNode, extra: [windFilter, windLfo, windLfoGain] };
      break;

    case 'whitenoise':
      source = createNoiseSource(ctx, 'white', gainNode);
      APP.activeSounds[type] = { source, gainNode, extra: [] };
      break;
  }
}

function createNoiseSource(ctx, type, destination) {
  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  switch (type) {
    case 'white':
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      break;
    case 'pink': {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      break;
    }
    case 'brown': {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }
      break;
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(destination);
  source.start();
  return source;
}

function stopSound(type) {
  const sound = APP.activeSounds[type];
  if (!sound) return;
  try {
    sound.source.stop();
    sound.source.disconnect();
    sound.gainNode.disconnect();
    sound.extra.forEach(node => {
      try { node.stop?.(); } catch {}
      try { node.disconnect(); } catch {}
    });
  } catch {}
  delete APP.activeSounds[type];
}

function stopAllSounds() {
  Object.keys(APP.activeSounds).forEach(type => {
    stopSound(type);
    const card = document.querySelector(`.sound-card[data-sound="${type}"]`);
    if (card) {
      card.classList.remove('playing');
      card.querySelector('.sound-toggle-btn').innerHTML = '<i class="fas fa-play"></i>';
    }
  });
}

// ─── STATS VIEW ──────────────────────────────────────
function initStats() {
  refreshStats();
}

function refreshStats() {
  const records = Storage.getSleepRecords();

  // Averages
  if (records.length > 0) {
    const avgDuration = records.reduce((sum, r) => sum + r.duration, 0) / records.length;
    document.getElementById('avgSleepTime').textContent = (avgDuration / 3600000).toFixed(1) + 'h';

    const avgRat = records.reduce((sum, r) => sum + (r.rating || 0), 0) / records.length;
    document.getElementById('avgRating').textContent = avgRat.toFixed(1) + '★';
  } else {
    document.getElementById('avgSleepTime').textContent = '--';
    document.getElementById('avgRating').textContent = '--';
  }

  document.getElementById('totalNights').textContent = records.length;

  // Streak
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    if (records.find(r => r.date === dateStr)) {
      streak++;
    } else {
      break;
    }
  }
  document.getElementById('streakCount').textContent = streak;

  // Monthly chart (14 days)
  const chart = document.getElementById('monthlyChart');
  chart.innerHTML = '';
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const record = records.find(r => r.date === dateStr);
    const hours = record ? record.duration / 3600000 : 0;
    const height = hours > 0 ? Math.max(4, (hours / 12) * 100) : 4;

    const bar = document.createElement('div');
    bar.className = `monthly-bar ${hours === 0 ? 'empty' : ''}`;
    bar.style.height = height + '%';
    bar.title = `${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}: ${hours > 0 ? hours.toFixed(1) + 'h' : 'Sin datos'}`;
    chart.appendChild(bar);
  }

  // History list
  const list = document.getElementById('historyList');
  if (records.length === 0) {
    list.innerHTML = '<p class="empty-state">No hay registros aún. ¡Comienza a rastrear tu sueño!</p>';
    return;
  }

  list.innerHTML = '';
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  records.slice(0, 30).forEach(record => {
    const d = new Date(record.date);
    const item = document.createElement('div');
    item.className = 'history-item';
    const hours = (record.duration / 3600000).toFixed(1);
    const stars = '★'.repeat(record.rating || 0) + '☆'.repeat(5 - (record.rating || 0));

    item.innerHTML = `
      <div class="history-date">
        <span class="day">${d.getDate()}</span>
        <span class="month">${months[d.getMonth()]}</span>
      </div>
      <div class="history-info">
        <span class="duration">${hours}h dormidas</span>
        <span class="times">${record.bedtime} → ${record.wakeTime}</span>
      </div>
      <div class="history-rating">${stars}</div>
    `;
    list.appendChild(item);
  });
}

// ─── TIPS VIEW ───────────────────────────────────────
function initTips() {
  const container = document.getElementById('tipsContainer');
  TIPS.forEach(tip => {
    const el = document.createElement('div');
    el.className = 'tip-item';
    el.innerHTML = `
      <div class="tip-item-icon ${tip.color}">
        <i class="${tip.icon}"></i>
      </div>
      <div class="tip-item-content">
        <h4>${tip.title}</h4>
        <p>${tip.text}</p>
      </div>
    `;
    container.appendChild(el);
  });
}

// ─── BREATHING EXERCISE ──────────────────────────────
function initBreathing() {
  document.getElementById('btnBreathing').addEventListener('click', toggleBreathing);
}

function toggleBreathing() {
  const btn = document.getElementById('btnBreathing');
  const visual = document.getElementById('breathingVisual');

  if (APP.breathingActive) {
    APP.breathingActive = false;
    clearTimeout(APP.breathingTimeout);
    visual.className = 'breathing-visual';
    visual.querySelector('#breathingText').textContent = 'Iniciar';
    btn.innerHTML = '<i class="fas fa-play"></i> Comenzar Ejercicio';
    btn.classList.remove('active');
    return;
  }

  APP.breathingActive = true;
  btn.innerHTML = '<i class="fas fa-stop"></i> Detener';
  btn.classList.add('active');
  runBreathingCycle();
}

function runBreathingCycle() {
  if (!APP.breathingActive) return;
  const visual = document.getElementById('breathingVisual');
  const text = document.getElementById('breathingText');

  // Inhale 4s
  visual.className = 'breathing-visual inhale';
  text.textContent = 'Inhala...';
  countDown(4, text, 'Inhala');

  APP.breathingTimeout = setTimeout(() => {
    if (!APP.breathingActive) return;
    // Hold 7s
    visual.className = 'breathing-visual hold';
    text.textContent = 'Sostén...';
    countDown(7, text, 'Sostén');

    APP.breathingTimeout = setTimeout(() => {
      if (!APP.breathingActive) return;
      // Exhale 8s
      visual.className = 'breathing-visual exhale';
      text.textContent = 'Exhala...';
      countDown(8, text, 'Exhala');

      APP.breathingTimeout = setTimeout(() => {
        runBreathingCycle();
      }, 8000);
    }, 7000);
  }, 4000);
}

function countDown(seconds, element, label) {
  let remaining = seconds;
  const interval = setInterval(() => {
    remaining--;
    if (remaining > 0 && APP.breathingActive) {
      element.textContent = `${label}... ${remaining}`;
    } else {
      clearInterval(interval);
    }
  }, 1000);
}

// ─── PROFILE MODAL ───────────────────────────────────
function initProfile() {
  const modal = document.getElementById('profileModal');
  const profile = Storage.getProfile();

  document.getElementById('profileName').value = profile.name || '';
  document.getElementById('sleepGoal').value = profile.sleepGoal || 8;
  document.getElementById('idealBedtime').value = profile.idealBedtime || '22:30';

  document.getElementById('btnProfile').addEventListener('click', () => {
    modal.classList.add('active');
  });
  document.getElementById('closeProfile').addEventListener('click', () => {
    modal.classList.remove('active');
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });

  document.getElementById('btnSaveProfile').addEventListener('click', () => {
    Storage.setProfile({
      name: document.getElementById('profileName').value,
      sleepGoal: parseFloat(document.getElementById('sleepGoal').value) || 8,
      idealBedtime: document.getElementById('idealBedtime').value || '22:30',
    });
    modal.classList.remove('active');
    refreshHome();
    showToast('Perfil guardado ✓');
  });

  document.getElementById('btnClearData').addEventListener('click', () => {
    if (confirm('¿Estás seguro? Se borrarán todos tus datos de sueño.')) {
      Storage.clearAll();
      modal.classList.remove('active');
      refreshHome();
      refreshStats();
      showToast('Datos eliminados');
    }
  });
}

// ─── Utilities ───────────────────────────────────────
function formatDurationShort(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(124, 77, 255, 0.9);
    color: white;
    padding: 12px 24px;
    border-radius: 25px;
    font-size: 0.9rem;
    z-index: 300;
    animation: toast-in 0.3s ease;
    backdrop-filter: blur(10px);
  `;
  document.body.appendChild(toast);

  // Add animation keyframes if not exists
  if (!document.getElementById('toast-style')) {
    const style = document.createElement('style');
    style.id = 'toast-style';
    style.textContent = `
      @keyframes toast-in { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
