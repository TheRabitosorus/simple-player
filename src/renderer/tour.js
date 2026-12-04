/* Welcome tour — shown once, on the very first launch after a fresh install.
 *
 * MAINTENANCE RULE (Julien): update SLIDES below whenever a version adds a NEW FEATURE
 * (a new screen, gesture, setting, option...). Do NOT touch it for bug fixes, small layout
 * tweaks or other corrections. Images live in ./tour/ (NN-name.jpg, ~520 px wide): real screenshots
 * of the app with the relevant part highlighted — regenerate the ones that change.
 * All text is English, like the rest of the app.
 */
(function(){
  'use strict';
  var KEY = 'sp_tour'; // 'pending' until finished or skipped, then 'done'

  var SLIDES = [
    { img: '01-welcome.jpg', title: 'Welcome to Simple Player',
      text: 'A minimalist player for Spotify and for your own music files, made for big buttons and touch screens. Here is a one-minute tour.' },
    { img: '02-controls.jpg', title: 'Everything within reach',
      text: 'Shuffle, previous, play / pause, next and repeat sit right under the cover. Tap or drag the progress bar to jump anywhere in the track. Tapping the cover itself also plays or pauses.' },
    { img: '03-swipe.jpg', title: 'Swipe to change track',
      text: 'Swipe the cover to the left with your finger for the next track, to the right for the previous one. The cover follows your finger.' },
    { img: '04-immersive.jpg', title: 'Immersive mode',
      text: 'After a few seconds without touching anything, the interface fades away and the cover grows. Then: drag the cover up or down for the volume; push it left or right and hold to rewind or fast-forward; pull it far and release to change track. Double-tap the cover, or swipe up below it, to bring the interface back.' },
    { img: '05-gestures.jpg', title: 'Touch gestures at a glance',
      text: 'Everything works with a finger: tap, swipe and drag. Here is the full list, for the normal screen and for immersive mode. You can bring this tour back any time from Settings.' },
    { img: '06-volume.jpg', title: 'Volume',
      text: 'Drag the bar on the right edge to set the volume. In immersive mode, tap the right side of the screen to bring it back. You can make its touch area wider in Settings.' },
    { img: '07-add.jpg', title: 'Know where a track lives',
      text: 'The check mark above the cover shows that the track is in your Spotify library, and the tag at the top left names its playlist. The + button adds the current track to Liked Songs or to any of your playlists.' },
    { img: '08-search.jpg', title: 'Search',
      text: 'Look up any song or artist on Spotify and tap a result to play it.' },
    { img: '09-library.jpg', title: 'Your library',
      text: 'Your Liked Songs and all your playlists, one tap away.' },
    { img: '10-local.jpg', title: 'Local files',
      text: 'Play music stored on this computer: MP3, FLAC, WAV, OGG, Opus, M4A. Add files or a whole folder, or just drop them on the window.' },
    { img: '11-settings.jpg', title: 'Make it yours',
      text: 'In Settings, tint the background with the cover’s colors and animate it, choose how long before immersive mode starts, widen the volume touch area, and start Simple Player with Windows.' },
    { img: '12-ghost.jpg', title: 'Ghost Spotify',
      text: 'When nothing is playing anywhere, Simple Player can start a hidden Spotify on this computer so Play always has somewhere to go. It closes together with Simple Player. It needs the Spotify desktop app, signed in.' },
    { img: '13-keys.jpg', title: 'Keyboard and tray',
      text: 'Space plays or pauses, the arrow keys change track. Closing the window keeps the music going from the tray icon; right-click it to quit.' },
    { img: '14-feedback.jpg', title: 'Tell us what you think',
      text: 'Got an idea, or something that does not work? Settings \u2192 Feedback opens a short form: pick Idea, Problem or Other, write your message, and Send. It opens your email app with the message ready for the developer; nothing is sent until you press Send there.' },
    { img: '15-ready.jpg', title: 'You’re all set',
      text: 'Open Settings and connect your Spotify Premium account to begin. Simple Player updates itself from GitHub (Settings → Updates can check right now). Feedback and this tour are always one tap away in Settings.' }
  ];

  var root = null, idx = 0;

  function get(){ try { return localStorage.getItem(KEY); } catch (e) { return 'done'; } }
  function set(v){ try { localStorage.setItem(KEY, v); } catch (e) {} }

  // Decided at load, BEFORE app.js stores anything: an empty localStorage means a fresh install.
  // An existing install (updating from an older version) never gets the tour pushed at it.
  var launchState = get();
  if (launchState === null) {
    var fresh = false;
    try { fresh = localStorage.length === 0; } catch (e) {}
    launchState = fresh ? 'pending' : 'done';
    set(launchState);
  }

  function close(){
    set('done');
    if (!root) return;
    var r = root; root = null;
    r.classList.remove('show');
    setTimeout(function(){ if (r.parentNode) r.parentNode.removeChild(r); }, 250);
  }

  function render(dir){
    var s = SLIDES[idx], last = idx === SLIDES.length - 1;
    var body = root.querySelector('.tour-body');
    body.classList.remove('in');
    body.style.setProperty('--tour-from', (dir || 0) * 28 + 'px');
    root.querySelector('.tour-img').src = 'tour/' + s.img;
    root.querySelector('.tour-img').alt = s.title;
    root.querySelector('.tour-title').textContent = s.title;
    root.querySelector('.tour-text').textContent = s.text;
    root.querySelector('.tour-back').style.visibility = idx === 0 ? 'hidden' : 'visible';
    root.querySelector('.tour-next').textContent = last ? 'Get started' : 'Next';
    root.querySelector('.tour-skip').style.visibility = last ? 'hidden' : 'visible';
    var dots = root.querySelectorAll('.tour-dot');
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === idx);
    void body.offsetWidth; // eslint-disable-line no-void
    body.classList.add('in');
  }

  function go(n, dir){
    if (n < 0) return;
    if (n >= SLIDES.length) { close(); return; }
    idx = n; render(dir);
  }

  function start(){
    var app = document.getElementById('app');
    if (!app || root) return;
    idx = 0;
    root = document.createElement('div');
    root.id = 'tour';
    var dots = '';
    for (var i = 0; i < SLIDES.length; i++) dots += '<span class="tour-dot"></span>';
    root.innerHTML =
      '<button class="tour-skip" type="button">Skip</button>' +
      '<div class="tour-card">' +
        '<div class="tour-body">' +
          '<div class="tour-imgwrap"><img class="tour-img" alt="" draggable="false"></div>' +
          '<h2 class="tour-title"></h2>' +
          '<p class="tour-text"></p>' +
        '</div>' +
        '<div class="tour-dots">' + dots + '</div>' +
        '<div class="tour-nav">' +
          '<button class="tour-back" type="button">Back</button>' +
          '<button class="tour-next" type="button">Next</button>' +
        '</div>' +
      '</div>';
    app.appendChild(root);
    root.querySelector('.tour-skip').addEventListener('click', close);
    root.querySelector('.tour-back').addEventListener('click', function(){ go(idx - 1, -1); });
    root.querySelector('.tour-next').addEventListener('click', function(){ go(idx + 1, 1); });
    // Swipe left / right to move between pages.
    var x0 = null;
    root.addEventListener('pointerdown', function(e){ x0 = (e.target.closest && e.target.closest('button')) ? null : e.clientX; });
    root.addEventListener('pointerup', function(e){
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) go(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    root.addEventListener('keydown', function(e){ if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    render(0);
    requestAnimationFrame(function(){ root.classList.add('show'); root.querySelector('.tour-next').focus({ preventScroll: true }); });
    // Warm the cache for the next images so pages turn without a blink.
    SLIDES.forEach(function(s){ var im = new Image(); im.src = 'tour/' + s.img; });
  }

  window.SimpleTour = { start: start, slides: SLIDES };

  if (launchState === 'pending') {
    var go1 = function(){ setTimeout(start, 600); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go1); else go1();
  }
})();
