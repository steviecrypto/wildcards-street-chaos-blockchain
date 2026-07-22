// V20 accepts the cropped source's true dimensions.  Keeping the element at
// native resolution avoids both browser upscaling blur and accidental zoom.
export function createHtmlVideoOverlayV20({
  source,
  sourceWidth,
  sourceHeight,
  muted = false,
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
  video.width = sourceWidth;
  video.height = sourceHeight;
  Object.assign(video.style, {
    display: 'block',
    width: `${sourceWidth}px`,
    height: `${sourceHeight}px`,
    maxWidth: '90vw',
    maxHeight: '86vh',
    objectFit: 'contain',
    objectPosition: 'center center',
    imageRendering: 'auto',
    border: '2px solid #171717',
    background: '#000',
  });
  overlay.appendChild(video);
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
    try {
      await video.play();
    } catch {
      video.muted = true;
      await video.play().catch(() => {});
    }
  };

  video.addEventListener('loadedmetadata', play, { once: true });
  if (video.readyState >= 1) play();
  video.addEventListener('ended', finish, { once: true });
  return { overlay, video, finish };
}


