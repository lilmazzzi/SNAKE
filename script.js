'use strict';

// A purely visual prank: everything happens inside this page.

const TIMING = { processing: 1800, warningPause: 2000, second: 1000 };
const COUNT_FROM = 10;

const screens = document.querySelectorAll('.screen');
const numberElement = document.getElementById('number');
const ring = document.getElementById('ring');
const soundToggle = document.getElementById('soundToggle');

let timeoutId = null;
let intervalId = null;
let audioContext = null;
let soundEnabled = false;

function clearTimers() {
  clearTimeout(timeoutId);
  clearInterval(intervalId);
  timeoutId = null;
  intervalId = null;
}

function showScreen(id) {
  clearTimers();
  screens.forEach((screen) => { screen.hidden = screen.id !== id; });
  document.body.classList.toggle('alert', id === 'warning' || id === 'countdown');
}

function showHome() {
  showScreen('home');
}

function selectAnimal(animal) {
  showProcessing(animal === 'snake' ? showWarning : showGoodEnding);
}

function showProcessing(next) {
  showScreen('processing');
  timeoutId = setTimeout(next, TIMING.processing);
}

function showGoodEnding() {
  showScreen('good');
}

function showWarning() {
  showScreen('warning');
  beep(220, 0.5);
  timeoutId = setTimeout(startCountdown, TIMING.warningPause);
}

function startCountdown() {
  showScreen('countdown');
  let current = COUNT_FROM;
  renderNumber(current);

  // Each number, including zero, stays on screen for one second.
  intervalId = setInterval(() => {
    current -= 1;
    if (current < 0) {
      showBadEnding();
      return;
    }
    renderNumber(current);
  }, TIMING.second);
}

function renderNumber(value) {
  numberElement.textContent = value.toLocaleString('fa-IR');
  ring.style.setProperty('--progress', value / COUNT_FROM);

  // Restart the CSS animation
  numberElement.classList.remove('tick');
  void numberElement.offsetWidth;
  numberElement.classList.add('tick');

  beep(value === 0 ? 330 : 660, 0.12);
}

// Final screen: intentionally no way forward from here.
function showBadEnding() {
  showScreen('bad');
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioContext = audioContext || new AudioContextClass();
      audioContext.resume();
    }
  }
  soundToggle.textContent = soundEnabled ? 'صدا: روشن' : 'صدا: خاموش';
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  beep(660, 0.1);
}

function beep(frequency, duration) {
  if (!soundEnabled || !audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

document.querySelectorAll('.option').forEach((button) => {
  button.addEventListener('click', () => selectAnimal(button.dataset.animal));
});
document.getElementById('backButton').addEventListener('click', showHome);
soundToggle.addEventListener('click', toggleSound);
