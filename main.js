const YOUTUBE_VIDEO_ID = 'WbWYznFjtzw';

let player = null;
let apiReady = false;
let musicStarted = false;

function createPetals() {
  const container = document.querySelector('.petals');
  const petalCount = 18;

  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${8 + Math.random() * 12}s`;
    petal.style.animationDelay = `${Math.random() * 10}s`;
    petal.style.width = `${8 + Math.random() * 8}px`;
    petal.style.height = petal.style.width;
    petal.style.opacity = `${0.3 + Math.random() * 0.4}`;
    container.appendChild(petal);
  }
}

function initScrollReveal() {
  const elements = document.querySelectorAll(
    '.message-card, .wish-card, .poem-box, .section-title'
  );

  elements.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function setPlayingState(isPlaying) {
  const musicPlayer = document.getElementById('musicPlayer');
  const toggle = document.getElementById('musicToggle');

  if (!musicPlayer || !toggle) return;

  musicPlayer.classList.toggle('is-playing', isPlaying);
  toggle.setAttribute('aria-label', isPlaying ? 'Музыканы тоқтату' : 'Музыканы қосу');
}

function hideWelcome() {
  const overlay = document.getElementById('welcomeOverlay');
  if (!overlay || overlay.classList.contains('is-hidden')) return;

  overlay.classList.add('is-hidden');
  setTimeout(() => overlay.remove(), 800);
}

function playMusic() {
  if (!player) return;

  player.unMute();
  player.setVolume(80);
  player.playVideo();
  setPlayingState(true);
  musicStarted = true;
}

function pauseMusic() {
  if (!player) return;
  player.pauseVideo();
  setPlayingState(false);
}

function toggleMusic() {
  if (!player) return;

  const state = player.getPlayerState();
  if (state === YT.PlayerState.PLAYING) {
    pauseMusic();
  } else {
    playMusic();
  }
}

function startSiteWithMusic() {
  hideWelcome();
  playMusic();
}

function initWelcome() {
  const overlay = document.getElementById('welcomeOverlay');
  const btn = document.getElementById('welcomeBtn');

  if (!overlay) return;

  btn?.addEventListener('click', (event) => {
    event.stopPropagation();
    startSiteWithMusic();
  });

  overlay.addEventListener('click', startSiteWithMusic);
}

function initMusicPlayer() {
  const toggle = document.getElementById('musicToggle');
  if (!toggle) return;

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleMusic();
  });
}

function tryAutoplay() {
  if (!player || musicStarted) return;

  playMusic();

  setTimeout(() => {
    if (player.getPlayerState() === YT.PlayerState.PLAYING) {
      hideWelcome();
    }
  }, 600);
}

window.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
  apiReady = true;

  player = new YT.Player('youtube-player', {
    height: '0',
    width: '0',
    videoId: YOUTUBE_VIDEO_ID,
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      loop: 1,
      playlist: YOUTUBE_VIDEO_ID,
      modestbranding: 1,
      rel: 0,
      mute: 0,
    },
    events: {
      onReady() {
        tryAutoplay();
      },
      onStateChange(event) {
        setPlayingState(event.data === YT.PlayerState.PLAYING);

        if (event.data === YT.PlayerState.PLAYING) {
          musicStarted = true;
          hideWelcome();
        }
      },
    },
  });
};

document.addEventListener('DOMContentLoaded', () => {
  createPetals();
  initScrollReveal();
  initWelcome();
  initMusicPlayer();

  if (typeof YT !== 'undefined' && YT.Player && !apiReady) {
    window.onYouTubeIframeAPIReady();
  }
});
