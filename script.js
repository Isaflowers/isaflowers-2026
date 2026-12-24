/* Personaliza aquí los textos y agrega una entrada por cada video de fan.
   Se muestran en el mismo orden. Reemplaza los datos de ejemplo por los
   datos que cada persona haya compartido contigo. */
const CONFIG = {
  letterParagraphs: [
    'Esta Navidad quisimos regalarte un pedacito de nuestro cariño. Aunque nos separen kilómetros, nos une la alegría de admirarte, acompañarte y celebrar todo lo bonito que nos inspiras.',
   'Gracias por tantas sonrisas y por reunir a personas de distintos rincones del mundo. Recuerda que, en los días felices y en los difíciles, siempre tendrás en nosotros un lugar de apoyo y cariño. Nunca estás sola.',
   'Esperamos que este regalo te saque una sonrisa y que tu Navidad esté llena de amor, tranquilidad y momentos hermosos.'
  ],
  signoff: 'Con muchísimo amor, IsaFlowers ♡',
  videos: [
    {
      src: 'videos/nivelados/Dani.mp4', fanName: 'Daniella',
      socials: [{ platform: 'Instagram', username: '@Isa.flowwer' }],
      city: 'Reynosa', country: 'México', poster: ''
    },
    {
      src: 'videos/nivelados/Roxi.mp4', fanName: 'Roxana',
      socials: [{ platform: 'Instagram', username: '@multifandoms_gdl' }],
      city: 'Guadalajara', country: 'México', poster: ''
    },
    {
      src: 'videos/nivelados/Angeles.mp4', fanName: 'Angeles',
      socials: [{ platform: 'Instagram', username: '@julietamadrigal02' }, { platform: 'TikTok', username: '@angelescaceresoficial' }],
      city: 'Formosa', country: 'Argentina', poster: ''
    },
    {
      src: 'videos/nivelados/Matias.mp4', fanName: 'Matías Rodríguez',
      socials: [{ platform: 'Instagram', username: '@matirod_8' }, { platform: 'Instagram', username: '@azul_arts_' }],
      city: 'Montevideo', country: 'Uruguay', poster: ''
    },
    {
      src: 'videos/nivelados/Isa.mp4', fanName: 'Isabel Pulido',
      socials: [{ platform: 'Instagram', username: '@Isap180198' }, { platform: 'TikTok', username: '@isap_2920' }],
      city: 'Chimbote', country: 'Perú', birthCity: 'Bogotá', birthCountry: 'Colombia', poster: ''
    },
    {
      src: 'videos/nivelados/Angie.mp4', fanName: 'Angie D. Aya Herrera',
      socials: [{ platform: 'Instagram', username: '@isaflowersfc' }, { platform: 'Instagram', username: '@ventinoeisabogcol' }, { platform: 'TikTok', username: '@ventinoeisabogcol' }],
      city: 'Bogotá', country: 'Colombia', poster: ''
    }
  ],
  typewriterSpeed: 25
};

const $ = (selector) => document.querySelector(selector);
const screens = ['#giftScreen', '#letterScreen', '#videoScreen', '#finalScreen'].map($);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const snow = $('#snow');
const video = $('#memoryVideo');
const openingSound = $('#openingSound');
const pianoMusic = $('#pianoMusic');
const PIANO_VOLUME = 1; // El archivo de piano ya tiene el nivel de acompañamiento aplicado.
let currentVideo = 0;
let videoQueue = [];
let typewriterTimers = [];
let opening = false;
let openingSoundPlayed = false;
let suppressVideoPauseSync = false;
let pianoFadeTimer;
let pianoContext;
let pianoGain;
let pianoLevel = 1;

function makeSnow() {
  if (reducedMotion) return;
  const count = Math.min(46, Math.max(24, Math.round(window.innerWidth / 11)));
  const symbols = ['❄', '✧', '·', '✦'];
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = symbols[i % symbols.length];
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${6 + Math.random() * 9}px`;
    flake.style.animationDuration = `${12 + Math.random() * 18}s`;
    flake.style.animationDelay = `${-Math.random() * 28}s`;
    snow.append(flake);
  }
}

function showScreen(target) {
  screens.forEach((screen) => {
    const active = screen === target;
    screen.classList.toggle('active', active);
    screen.setAttribute('aria-hidden', String(!active));
  });
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
}

function clearTyping() {
  typewriterTimers.forEach(clearTimeout);
  typewriterTimers = [];
}

function typeLetter() {
  clearTyping();
  const host = $('#letterCopy');
  host.replaceChildren();
  $('#letterSignoff').classList.remove('visible');
  let delay = 180;
  CONFIG.letterParagraphs.forEach((paragraph) => {
    const p = document.createElement('p');
    host.append(p);
    if (reducedMotion) {
      p.textContent = paragraph;
      return;
    }
    [...paragraph].forEach((character, index) => {
      const timer = setTimeout(() => { p.textContent += character; }, delay + index * CONFIG.typewriterSpeed);
      typewriterTimers.push(timer);
    });
    delay += paragraph.length * CONFIG.typewriterSpeed + 350;
  });
  const totalDelay = reducedMotion ? 80 : delay + 120;
  typewriterTimers.push(setTimeout(() => $('#letterSignoff').classList.add('visible'), totalDelay));
}

function openGift() {
  if (opening) return;
  opening = true;
  playOpeningSound();
  primePianoForLaterPlayback();
  $('#giftScreen').classList.add('opening');
  $('#openGift').disabled = true;
  const delay = reducedMotion ? 120 : 1750;
  setTimeout(() => {
    showScreen($('#letterScreen'));
    typeLetter();
    startPiano();
    opening = false;
  }, delay);
}

function playOpeningSound() {
  if (openingSoundPlayed) return;
  openingSoundPlayed = true;
  openingSound.currentTime = 0;
  const playback = openingSound.play();
  if (playback) playback.catch(() => {});
}

function primePianoForLaterPlayback() {
  preparePianoOutput();
  resumePianoOutput();
  pianoMusic.currentTime = 0;
  pianoMusic.muted = false;
  setPianoLevel(0);
  const playback = pianoMusic.play();
  if (playback) playback.catch(() => {});
}

function preparePianoOutput() {
  if (pianoGain || !['http:', 'https:'].includes(window.location.protocol)) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    const context = new AudioContextClass();
    const source = context.createMediaElementSource(pianoMusic);
    const gain = context.createGain();
    source.connect(gain);
    gain.connect(context.destination);
    pianoContext = context;
    pianoGain = gain;
  } catch {
    // El reproductor nativo sigue disponible si el navegador no admite Web Audio.
  }
}

function resumePianoOutput() {
  if (pianoContext?.state === 'suspended') pianoContext.resume().catch(() => {});
}

function setPianoLevel(level) {
  pianoLevel = Math.max(0, Math.min(1, level));
  if (pianoGain) pianoGain.gain.setValueAtTime(pianoLevel, pianoContext.currentTime);
  else pianoMusic.volume = pianoLevel;
}

function startPiano() {
  clearInterval(pianoFadeTimer);
  resumePianoOutput();
  setPianoLevel(PIANO_VOLUME);
  pianoMusic.muted = false;
  if (!pianoMusic.paused) return;
  const playback = pianoMusic.play();
  if (playback) playback.catch(() => {});
}

function pausePiano() {
  clearInterval(pianoFadeTimer);
  pianoMusic.pause();
}

function fadeOutPianoThen(callback) {
  clearInterval(pianoFadeTimer);
  const startVolume = pianoLevel;
  const duration = reducedMotion ? 120 : 1500;
  const startTime = performance.now();
  if (pianoMusic.paused || startVolume <= 0) {
    pianoMusic.pause();
    callback();
    return;
  }
  pianoFadeTimer = setInterval(() => {
    const progress = Math.min(1, (performance.now() - startTime) / duration);
    setPianoLevel(startVolume * (1 - progress));
    if (progress >= 1) {
      clearInterval(pianoFadeTimer);
      pianoMusic.pause();
      callback();
    }
  }, 40);
}

function pauseVideoWithoutPausingPiano() {
  if (video.paused) return;
  suppressVideoPauseSync = true;
  video.pause();
}

function updateProgress() {
  $('#videoNumber').innerHTML = `${String(currentVideo + 1).padStart(2, '0')} <span>/ ${String(videoQueue.length).padStart(2, '0')}</span>`;
  const item = videoQueue[currentVideo];
  $('#videoChapter').textContent = 'CON CARIÑO, DE TUS FANS';
  $('#videoTitle').textContent = item.fanName || 'Un fan especial';
  const social = (item.socials || [])
    .map((account) => [account.platform, account.username].filter(Boolean).join(': '))
    .filter(Boolean)
    .join(' · ');
  $('#fanAttribution').textContent = social;
  const place = [item.city, item.country].filter(Boolean).join(', ');
  const birthplace = [item.birthCity, item.birthCountry].filter(Boolean).join(', ');
  $('#fanLocation').hidden = !place && !birthplace;
  $('#fanCity').textContent = item.city || '';
  $('#fanCountry').textContent = item.country || '';
  $('#fanCountry').hidden = !item.country;
  $('#fanBirth').textContent = birthplace ? `Nació en ${birthplace}` : '';
  $('#fanBirth').hidden = !birthplace;
  const progress = $('#videoProgress');
  progress.replaceChildren();
  videoQueue.forEach((_, index) => {
    const dot = document.createElement('span');
    dot.className = `progress-dot${index === currentVideo ? ' current' : ''}`;
    progress.append(dot);
  });
}

function loadVideo(index, autoplay = false) {
  currentVideo = index;
  const item = videoQueue[index];
  pauseVideoWithoutPausingPiano();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  if (item.poster) video.poster = item.poster;
  video.src = item.src;
  video.load();
  $('#videoPlaceholder').classList.remove('hidden');
  $('#videoStatus').textContent = `Video ${index + 1} de ${videoQueue.length}.`;
  updateProgress();
  if (autoplay) {
    const attempt = video.play();
    if (attempt) attempt.catch(() => {
      if (currentVideo !== index || !video.paused) return;
      pausePiano();
      $('#videoStatus').textContent = 'Pulsa reproducir para ver este mensaje.';
    });
  }
}

function finishVideos() {
  pauseVideoWithoutPausingPiano();
  fadeOutPianoThen(() => showScreen($('#finalScreen')));
}

function resetExperience() {
  pauseVideoWithoutPausingPiano();
  pausePiano();
  pianoMusic.currentTime = 0;
  openingSound.pause();
  openingSound.currentTime = 0;
  currentVideo = 0;
  openingSoundPlayed = false;
  $('#giftScreen').classList.remove('opening');
  $('#openGift').disabled = false;
  opening = false;
  showScreen($('#giftScreen'));
}

makeSnow();
$('#letterSignoff').querySelector('span').textContent = CONFIG.signoff;
$('#openGift').addEventListener('click', openGift);
$('#toVideos').addEventListener('click', () => {
  showScreen($('#videoScreen'));
  videoQueue = [...CONFIG.videos];
  if (!videoQueue.length) { finishVideos(); return; }
  startPiano();
  loadVideo(0, true);
});
$('#replay').addEventListener('click', resetExperience);
video.addEventListener('play', () => {
  $('#videoPlaceholder').classList.add('hidden');
  $('#videoStatus').textContent = `Reproduciendo video ${currentVideo + 1} de ${videoQueue.length}.`;
  startPiano();
});
video.addEventListener('pause', () => {
  if (suppressVideoPauseSync) {
    suppressVideoPauseSync = false;
    return;
  }
  if (!video.ended) pausePiano();
  if (video.currentTime && !video.ended) $('#videoStatus').textContent = 'Video en pausa.';
});
video.addEventListener('ended', () => {
  $('#videoStatus').textContent = currentVideo < videoQueue.length - 1 ? 'Preparando el siguiente video…' : 'Gracias por ver todos los mensajes.';
  const endedIndex = currentVideo;
  setTimeout(() => {
    if (!$('#videoScreen').classList.contains('active') || !video.ended || currentVideo !== endedIndex) return;
    if (currentVideo < videoQueue.length - 1) loadVideo(currentVideo + 1, true);
    else finishVideos();
  }, reducedMotion ? 20 : 700);
});
video.addEventListener('error', () => {
  if ($('#videoScreen').classList.contains('active')) pausePiano();
  $('#videoPlaceholder').classList.remove('hidden');
  $('#videoStatus').textContent = 'Agrega tu archivo en videos/ y actualiza su ruta en script.js.';
});
