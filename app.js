let currentLang = localStorage.getItem('fittrack_lang') || 'en';
let isYearlyBilling = false;
let activeTypeFilter = 'all';

function t(key) {
  return translations[currentLang]?.[key] || translations['en'][key] || key;
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('fittrack_lang', lang);
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('bg-lime-400', isTarget);
    btn.classList.toggle('text-zinc-950', isTarget);
    btn.classList.toggle('text-zinc-400', !isTarget);
  });

  renderSchedule();
  renderPricing();
  renderSavedBookings();
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
}

function openBookingModal(preselect = '') {
  const modal = document.getElementById('booking-modal');
  const select = document.getElementById('book-focus');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (preselect && select) select.value = preselect;
  }
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function handleBookingSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('book-name').value.trim();
  const contact = document.getElementById('book-contact').value.trim();
  const focus = document.getElementById('book-focus').value;
  if (!name || !contact) return;

  const bookings = JSON.parse(localStorage.getItem('fittrack_bookings') || '[]');
  bookings.unshift({
    id: Date.now(),
    name,
    contact,
    focus,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem('fittrack_bookings', JSON.stringify(bookings.slice(0, 5)));

  e.target.reset();
  renderSavedBookings();
  const msg = document.getElementById('booking-success');
  if (msg) msg.classList.remove('hidden');
}

function renderSavedBookings() {
  const container = document.getElementById('saved-bookings-list');
  if (!container) return;
  const bookings = JSON.parse(localStorage.getItem('fittrack_bookings') || '[]');
  if (bookings.length === 0) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = bookings.map(b => `
    <div class="flex items-center justify-between bg-zinc-900/90 border border-zinc-800 px-3 py-2 rounded-lg text-xs">
      <div>
        <span class="text-lime-400 font-bold">${b.name}</span>
        <span class="text-zinc-400 ml-2">${b.focus}</span>
      </div>
      <span class="text-zinc-500">${b.date}</span>
    </div>
  `).join('');
}

function filterSchedule(type) {
  activeTypeFilter = type;
  document.querySelectorAll('.sched-filter-btn').forEach(btn => {
    const active = btn.getAttribute('data-filter') === type;
    btn.classList.toggle('bg-lime-400', active);
    btn.classList.toggle('text-zinc-950', active);
    btn.classList.toggle('bg-zinc-900', !active);
    btn.classList.toggle('text-zinc-300', !active);
  });
  renderSchedule();
}

function renderSchedule() {
  const grid = document.getElementById('schedule-grid');
  if (!grid || typeof classesData === 'undefined') return;

  const filtered = activeTypeFilter === 'all'
    ? classesData
    : classesData.filter(c => c.type === activeTypeFilter);

  grid.innerHTML = filtered.map(item => `
    <div class="bg-zinc-900/80 border border-zinc-800 hover:border-lime-400/60 transition rounded-2xl p-6 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-4">
          <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-zinc-800 text-lime-400">
            ${t('day_' + item.day)} • ${item.time}
          </span>
          <span class="text-xs text-zinc-400">${item.spots} spots left</span>
        </div>
        <h3 class="text-xl font-extrabold text-white mb-2">
          ${currentLang === 'ua' ? item.titleUa : item.titleEn}
        </h3>
        <p class="text-sm text-zinc-400 mb-6">Coach: <span class="text-zinc-200 font-medium">${item.coach}</span></p>
      </div>
      <button onclick="openBookingModal('${item.titleEn}')" class="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-lime-400 text-white hover:text-zinc-950 font-bold text-sm transition">
        ${t('btn_reserve')}
      </button>
    </div>
  `).join('');
}
function toggleBilling() {
  isYearlyBilling = !isYearlyBilling;
  const knob = document.getElementById('billing-knob');
  if (knob) {
    knob.classList.toggle('translate-x-7', isYearlyBilling);
  }
  renderPricing();
}

function renderPricing() {
  const grid = document.getElementById('pricing-grid');
  if (!grid || typeof pricingData === 'undefined') return;

  grid.innerHTML = pricingData.map(plan => {
    const price = isYearlyBilling ? Math.round(plan.monthly * 0.8) : plan.monthly;
    const features = currentLang === 'ua' ? plan.featuresUa : plan.featuresEn;
    const borderClass = plan.popular
      ? 'border-lime-400 bg-zinc-900 shadow-lg shadow-lime-400/10'
      : 'border-zinc-800 bg-zinc-900/60';

    return `
      <div class="relative rounded-3xl border ${borderClass} p-8 flex flex-col justify-between">
        ${plan.popular ? `<span class="absolute -top-3.5 right-6 bg-lime-400 text-zinc-950 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full">${t('popular_badge')}</span>` : ''}
        <div>
          <h3 class="text-2xl font-black text-white mb-2">${t(plan.nameKey)}</h3>
          <p class="text-sm text-zinc-400 mb-6">${t(plan.descKey)}</p>
          <div class="flex items-baseline gap-1 mb-6">
            <span class="text-5xl font-black text-white">$${price}</span>
            <span class="text-zinc-400 text-sm font-medium">${t('per_mo')}</span>
          </div>
          <ul class="space-y-3 mb-8">
            ${features.map(f => `
              <li class="flex items-start gap-2.5 text-sm text-zinc-300">
                <span class="text-lime-400 font-bold">✓</span>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>
        </div>
        <button onclick="openBookingModal('${t(plan.nameKey)}')" class="w-full py-3.5 px-6 rounded-xl font-extrabold text-sm transition ${plan.popular ? 'bg-lime-400 hover:bg-lime-300 text-zinc-950' : 'bg-zinc-800 hover:bg-zinc-700 text-white'}">
          ${t('btn_reserve')}
        </button>
      </div>
    `;
  }).join('');
}

function calculateMacros(e) {
  if (e) e.preventDefault();
  const genderEl = document.getElementById('calc-gender');
  if (!genderEl) return;

  const gender = genderEl.value;
  const age = Math.max(18, Math.min(90, Number(document.getElementById('calc-age').value) || 28));
  const weight = Math.max(40, Math.min(250, Number(document.getElementById('calc-weight').value) || 75));
  const height = Math.max(130, Math.min(230, Number(document.getElementById('calc-height').value) || 178));
  const activity = Number(document.getElementById('calc-activity').value) || 1.55;
  const goal = document.getElementById('calc-goal').value;

  let bmr = (10 * weight) + (6.25 * height) - (5 * age) + (gender === 'male' ? 5 : -161);
  let tdee = bmr * activity;

  if (goal === 'cut') tdee *= 0.8;
  if (goal === 'bulk') tdee *= 1.15;

  const minFloor = gender === 'male' ? 1500 : 1200;
  const calories = Math.max(minFloor, Math.round(tdee));
  const protein = Math.round(weight * 2.0);
  const fats = Math.round(weight * 0.9);
  const carbs = Math.max(50, Math.round((calories - (protein * 4 + fats * 9)) / 4));
  const water = (weight * 0.033).toFixed(1);

  const result = { calories, protein, fats, carbs, water };
  localStorage.setItem('fittrack_macros', JSON.stringify(result));
  displayMacroResults(result);
}

function displayMacroResults(res) {
  const calEl = document.getElementById('out-calories');
  if (!calEl) return;
  calEl.textContent = `${res.calories} kcal`;
  document.getElementById('out-protein').textContent = `${res.protein} g`;
  document.getElementById('out-fats').textContent = `${res.fats} g`;
  document.getElementById('out-carbs').textContent = `${res.carbs} g`;
  document.getElementById('out-water').textContent = `${res.water} L`;
}

// HIIT Interval Timer with Web Audio API Beep
let timerInterval = null;
let timerState = { running: false, phase: 'ready', timeLeft: 40, currentRound: 1, totalRounds: 6, workSec: 40, restSec: 20 };

function playBeep(freq = 660, duration = 0.18) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (err) {}
}

function updateTimerDisplay() {
  const display = document.getElementById('timer-display');
  if (!display) return;
  const mins = String(Math.floor(timerState.timeLeft / 60)).padStart(2, '0');
  const secs = String(timerState.timeLeft % 60).padStart(2, '0');
  display.textContent = `${mins}:${secs}`;

  const roundEl = document.getElementById('timer-round-badge');
  if (roundEl) roundEl.textContent = `ROUND ${timerState.currentRound} / ${timerState.totalRounds}`;

  const phaseEl = document.getElementById('timer-phase-label');
  if (phaseEl) phaseEl.textContent = t('phase_' + timerState.phase);
}

function startHiitTimer() {
  if (timerState.running) return;
  if (timerState.phase === 'ready' || timerState.phase === 'done') {
    timerState.workSec = Math.max(5, Number(document.getElementById('hiit-work')?.value) || 40);
    timerState.restSec = Math.max(5, Number(document.getElementById('hiit-rest')?.value) || 20);
    timerState.totalRounds = Math.max(1, Number(document.getElementById('hiit-rounds')?.value) || 6);
    timerState.currentRound = 1;
    timerState.phase = 'work';
    timerState.timeLeft = timerState.workSec;
    playBeep(880, 0.25);
  }
  timerState.running = true;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timerState.timeLeft--;
    if (timerState.timeLeft > 0 && timerState.timeLeft <= 3) playBeep(520, 0.1);

    if (timerState.timeLeft <= 0) {
      if (timerState.phase === 'work') {
        if (timerState.currentRound >= timerState.totalRounds) {
          clearInterval(timerInterval);
          timerState.running = false;
          timerState.phase = 'done';
          timerState.timeLeft = 0;
          playBeep(1040, 0.45);
        } else {
          timerState.phase = 'rest';
          timerState.timeLeft = timerState.restSec;
          playBeep(440, 0.3);
        }
      } else if (timerState.phase === 'rest') {
        timerState.currentRound++;
        timerState.phase = 'work';
        timerState.timeLeft = timerState.workSec;
        playBeep(880, 0.25);
      }
    }
    updateTimerDisplay();
  }, 1000);
}

function pauseHiitTimer() {
  clearInterval(timerInterval);
  timerState.running = false;
}

function resetHiitTimer() {
  clearInterval(timerInterval);
  const work = Math.max(5, Number(document.getElementById('hiit-work')?.value) || 40);
  const rounds = Math.max(1, Number(document.getElementById('hiit-rounds')?.value) || 6);
  timerState = { running: false, phase: 'ready', timeLeft: work, currentRound: 1, totalRounds: rounds, workSec: work, restSec: 20 };
  updateTimerDisplay();
}

document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
  const savedMacros = localStorage.getItem('fittrack_macros');
  if (savedMacros) {
    try { displayMacroResults(JSON.parse(savedMacros)); } catch (e) {}
  } else {
    calculateMacros();
  }
  resetHiitTimer();
});
