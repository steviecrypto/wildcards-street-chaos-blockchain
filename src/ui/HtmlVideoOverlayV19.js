// Native HTML video avoids Phaser canvas texture scaling.  The element is
// capped at the source's original 1280x720 size and always uses contain mode.
export function createHtmlVideoOverlayV19({
  source,
  muted = false,
  startTimeSec = 0,
  endTimeSec = null,
  label = '',
  onFinish = () => {},
}) {
  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#000',
    overflow: 'hidden',
  });

  const video = document.createElement('video');
  video.src = source;
  video.preload = 'auto';
  video.playsInline = true;
  video.controls = false;
  video.muted = muted;
  video.width = 1280;
  video.height = 720;
  Object.assign(video.style, {
    display: 'block',
    width: '1280px',
    height: '720px',
    maxWidth: '90vw',
    maxHeight: '90vh',
    objectFit: 'contain',
    objectPosition: 'center center',
    imageRendering: 'auto',
    border: '2px solid #171717',
    background: '#000',
  });
  overlay.appendChild(video);

  if (label) {
    const prompt = document.createElement('div');
    prompt.textContent = label;
    Object.assign(prompt.style, {
      position: 'absolute',
      right: '24px',
      bottom: '18px',
      color: '#fff',
      font: 'bold 16px monospace',
      textShadow: '0 2px 4px #000',
      opacity: '0.78',
      pointerEvents: 'none',
    });
    overlay.appendChild(prompt);
  }

  document.body.appendChild(overlay);
  let finished = false;
  let started = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    video.pause();
    overlay.remove();
    onFinish();
  };

  const play = async () => {
    if (started || finished) return;
    started = true;
    if (startTimeSec > 0) video.currentTime = startTimeSec;
    try {
      await video.play();
    } catch {
      // Browsers may block sound if the collection was not considered a
      // direct gesture.  Muted fallback preserves smooth local playback.
      video.muted = true;
      await video.play().catch(() => {});
    }
  };

  video.addEventListener('loadedmetadata', play, { once: true });
  if (video.readyState >= 1) play();
  video.addEventListener('ended', finish, { once: true });
  video.addEventListener('timeupdate', () => {
    if (endTimeSec !== null && video.currentTime >= endTimeSec) finish();
  });

  return { overlay, video, finish };
}

