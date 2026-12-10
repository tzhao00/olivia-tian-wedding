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
  const button = intro.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 42rem)');
  const distance = 160;
  const ratio = 1662 / 946;
  const mix = (a, b, t) => a + (b - a) * t;
  const px = n => n + 'px';

  // Animate a decorative copy. The real print always occupies its final grid cell.
  const overlay = frame.cloneNode(true);
  overlay.className = 'moving-print';
  overlay.hidden = true;
  overlay.setAttribute('aria-hidden', 'true');
  const viewport = overlay.querySelector('.window');
  const image = viewport.querySelector('img');
  image.alt = '';
  const label = overlay.querySelector('figcaption');
  stage.insertBefore(overlay, shade);
  // A real block below the sticky stage provides scrolling room after the zoom.
  const hold = document.createElement('div');
  hold.setAttribute('aria-hidden', 'true');
  reveal.append(hold);
  reveal.style.paddingBottom = '0';
  let scheduled = false;

  function draw() {
    scheduled = false;
    const offset = header.offsetHeight - reveal.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, offset / distance));
    const moving = !motion.matches && progress < 1;
    stage.classList.toggle('revealing', moving);
    overlay.hidden = !moving;
    intro.hidden = !moving && !motion.matches;
    button.hidden = !moving;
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
    image.style.width = px(mix(initialWidth, target.width, t));
    image.style.transform = 'translate(' + px(left * (1 - t)) + ', ' + px(top * (1 - t)) + ')';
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
    reveal.classList.toggle('scroll-reveal', !motion.matches);
    hold.hidden = motion.matches;
    hold.style.height = phone.matches
      ? 'calc(160px + clamp(18rem, 65svh, 38rem))'
      : '230px';
    draw();
  }

  button.addEventListener('click', () => {
    const top = scrollY + reveal.getBoundingClientRect().top - header.offsetHeight;
    window.scrollTo(0, top + distance);
    draw();
    caption.tabIndex = -1;
    caption.focus({preventScroll:true});
  });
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
  addEventListener('resize', schedule);
  phone.addEventListener('change', configure);
  motion.addEventListener('change', configure);
  if (document.fonts) document.fonts.ready.then(schedule);
  configure();
})();
