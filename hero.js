(() => {
  const header = document.querySelector('header');
  const menu = header.querySelector('.mobile-menu');
  const reveal = document.querySelector('.reveal');
  const stage = reveal.querySelector('.stage');
  const frame = stage.querySelector('.print');
  const windowBox = frame.querySelector('.window');
  const caption = frame.querySelector('figcaption');
  const intro = stage.querySelector('.intro');
  const shade = stage.querySelector('.shade');
  const fullPhotoLink = intro.querySelector('.reveal-link');
  const phone = matchMedia('(max-width: 42rem)');
  const hold = document.createElement('div');
  hold.setAttribute('aria-hidden', 'true');
  reveal.append(hold);
  let distance;
  const ratio = 1662 / 946;
  const mix = (a, b, t) => a + (b - a) * t;
  const px = n => n + 'px';

  const overlay = stage.querySelector('.moving-print');
  const viewport = overlay.querySelector('.window');
  const photos = viewport.querySelector('.photo-stack');
  const opening = photos.querySelector('.opening-detail');
  const label = overlay.querySelector('figcaption');
  let scheduled = false;

  function draw() {
    scheduled = false;
    const offset = header.offsetHeight - reveal.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, offset / distance));
    const moving = offset < distance - 1;
    stage.classList.toggle('revealing', moving);
    overlay.hidden = !moving;
    intro.hidden = !moving;
    fullPhotoLink.hidden = !moving;
    shade.hidden = !moving;
    if (!moving) {
      intro.style.removeProperty('opacity');
      intro.inert = intro.hidden;
      return;
    }
    const t = progress * progress * (3 - 2 * progress);
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const origin = stage.getBoundingClientRect();
    const destination = frame.getBoundingClientRect();
    const target = windowBox.getBoundingClientRect();
    // Begin on the couple, then interpolate to the uncropped image in the story.
    const initialWidth = Math.max(width * 2.6, height * ratio * 2.8);
    const initialHeight = initialWidth / ratio;
    const left = Math.min(0, Math.max(width - initialWidth, width * .5 - initialWidth * .48));
    const top = Math.min(0, Math.max(height - initialHeight, height * .44 - initialHeight * .8));

    overlay.style.left = px((destination.left - origin.left) * t);
    overlay.style.top = px((destination.top - origin.top) * t);
    overlay.style.padding = px((target.left - destination.left) * t) + ' ' +
      px((target.left - destination.left) * t) + ' 0';
    viewport.style.width = px(mix(width, target.width, t));
    viewport.style.height = px(mix(height, target.height, t));
    photos.style.width = px(mix(initialWidth, target.width, t));
    photos.style.transform = 'translate(' + px(left * (1 - t)) + ', ' + px(top * (1 - t)) + ')';
    const fade = Math.min(1, Math.max(0, (progress - .12) / .56));
    opening.style.opacity = 1 - fade * fade * (3 - 2 * fade);
    label.style.height = px(caption.offsetHeight * t);
    label.style.opacity = t;
    const opacity = Math.max(0, 1 - t * 2);
    intro.style.opacity = opacity;
    intro.hidden = opacity === 0;
    intro.inert = intro.hidden;
    shade.style.opacity = opacity;
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(draw);
  }

  function configure() {
    distance = Math.min(480, Math.max(240, Math.round(document.documentElement.clientHeight * .425)));
    reveal.style.setProperty('--zoom-distance', px(distance));
    hold.style.height = phone.matches
      ? 'calc(var(--zoom-distance) + clamp(9rem, 32.5svh, 19rem))'
      : 'calc(var(--zoom-distance) + 35px)';
    draw();
  }

  header.addEventListener('click', e => {
    if (e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', configure);
  addEventListener('pageshow', configure);
  if (document.fonts) document.fonts.ready.then(schedule);
  reveal.classList.add('scroll-reveal');
  configure();
})();
