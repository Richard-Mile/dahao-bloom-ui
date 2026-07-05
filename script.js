const video = document.getElementById('bloomVideo');
const playBtn = document.getElementById('playBtn');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const clockEl = document.getElementById('clock');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const audioBtn = document.getElementById('audioBtn');
const audioGate = document.getElementById('audioGate');
const toggleUiBtn = document.getElementById('toggleUiBtn');
const screenEl = document.getElementById('screen');

function fmt(sec) {
  if (!Number.isFinite(sec)) return '00:00';
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function syncProgress() {
  durationEl.textContent = fmt(video.duration);
  currentTimeEl.textContent = fmt(video.currentTime);
  const pct = video.duration ? (video.currentTime / video.duration) * 100 : 0;
  progressBar.style.width = `${pct}%`;
  playBtn.classList.toggle('paused', !video.paused);
  requestAnimationFrame(syncProgress);
}

function tickClock() {
  const now = new Date();
  clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function updateAudioUi() {
  const on = !video.muted && video.volume > 0;
  audioBtn.textContent = on ? 'AUDIO ON' : 'AUDIO OFF';
  screenEl.classList.toggle('audio-on', on);
  audioGate?.classList.toggle('hidden', on);
}

async function enableAudio() {
  video.muted = false;
  video.volume = 1;
  try { await video.play(); } catch (error) {}
  updateAudioUi();
}

function toggleAudio() {
  video.muted = !video.muted;
  if (!video.muted) video.volume = 1;
  video.play().catch(() => {});
  updateAudioUi();
}

playBtn.addEventListener('click', () => {
  if (video.paused) video.play();
  else video.pause();
});

fullscreenBtn.addEventListener('click', async () => {
  if (!document.fullscreenElement) {
    await screenEl.requestFullscreen?.();
  } else {
    await document.exitFullscreen?.();
  }
});

toggleUiBtn.addEventListener('click', () => {
  screenEl.classList.toggle('ui-hidden');
});

audioBtn.addEventListener('click', toggleAudio);
audioGate.addEventListener('click', enableAudio);

screenEl.addEventListener('dblclick', async () => {
  if (!document.fullscreenElement) {
    await screenEl.requestFullscreen?.();
  }
});

video.addEventListener('loadedmetadata', () => {
  durationEl.textContent = fmt(video.duration);
});

// 浏览器通常禁止“有声音的自动播放”。先静音自动播放，用户点击后再开启视频原声/BGM。
video.muted = true;
video.play().catch(() => {});
updateAudioUi();
tickClock();
setInterval(tickClock, 1000 * 15);
syncProgress();
