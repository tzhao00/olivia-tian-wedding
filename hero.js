const root = document.documentElement;
const reveal = document.querySelector('.reveal');
const stage = document.querySelector('.stage');
const print = stage.querySelector('.print');
const photoWindow = stage.querySelector('.window');
const image = stage.querySelector('img');
const caption = stage.querySelector('figcaption');
const intro = stage.querySelector('.intro');
const shade = stage.querySelector('.shade');
const button = stage.querySelector('button');
const slot = stage.querySelector('.photo-slot');
const menu = document.querySelector('.mobile-menu');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const distance = 160;
const mix = (start, end, t) => start + (end - start) * t;
const px = value => value + 'px';
let pending = false;

function render() {
  pending = false;
  if (motion.matches) return;
  // The sticky header stays visible while the hero uses the first part of the page scroll.
  const headerHeight = document.querySelector('header').offsetHeight;
  const progress = Math.min(1, Math.max(0, (headerHeight - reveal.getBoundingClientRect().top) / distance));
  if (progress === 1) {
    if (stage.classList.contains('in-motion')) {
      stage.classList.remove('in-motion');
      clearFrameStyles();
    }
    intro.inert = true;
    button.hidden = true;
    return;
  }
  stage.classList.add('in-motion');
  const t = progress * progress * (3 - 2 * progress);
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const ratio = 1662 / 946;
  const target = slot.getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  const wide = target.width - 16;
  const w = mix(width, wide, t);
  const h = mix(height, wide / ratio, t);
  const border = 8 * t;
  const footer = 48 * t;
  // Place the proposal just above center, with enough ice below it to fill a tall screen.
  const proposalY = .80;
  const openingY = .44;
  const minImageHeight = height * (1 - openingY) / (1 - proposalY);
  const startImageWidth = Math.max(width * 2.6, minImageHeight * ratio);
  const imageWidth = mix(startImageWidth, wide, t);
  // The proposal is at (48%, 80%) in the source. Keep it above the opening title.
  const startX = Math.min(0, Math.max(width - startImageWidth, width * .5 - startImageWidth * .48));
  const startY = Math.min(0, Math.max(height - startImageWidth / ratio, height * openingY - startImageWidth / ratio * proposalY));
  print.style.cssText = 'left:' + px((target.left - bounds.left) * t) + ';top:' + px((target.top - bounds.top) * t) + ';padding:' + px(border) + ' ' + px(border) + ' 0';
  photoWindow.style.width = px(w);
  photoWindow.style.height = px(h);
  image.style.width = px(imageWidth);
  image.style.transform = 'translate(' + px(startX*(1-t)) + ',' + px(startY*(1-t)) + ')';
  caption.style.cssText = 'height:' + px(footer) + ';padding:0;display:block;line-height:' + px(footer) + ';opacity:' + t + ';overflow:hidden';
  const opacity = Math.max(0, 1 - t * 2);
  intro.style.opacity = opacity;
  intro.inert = opacity === 0;
  shade.style.opacity = opacity;
  button.hidden = opacity === 0;
}

function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(render);
  }
}

function clearFrameStyles() {
  for (const element of [print, photoWindow, image, caption, intro, shade]) {
    element.removeAttribute('style');
  }
}

// Older single-page downloads position the print absolutely even after the reveal.
// Supply the settled layout when this script is uploaded on its own.
function supportEarlierStylesheet() {
  if (motion.matches || getComputedStyle(print).position !== 'absolute' ||
      document.getElementById('story-layout-compat')) return;
  const style = document.createElement('style');
  style.id = 'story-layout-compat';
  style.textContent = `
    .animated .reveal { height:auto; padding-bottom:230px; }
    .animated .stage { height:auto; min-height:calc(100svh - var(--head)); }
    .animated .story-layout { padding-block:2rem; }
    .in-motion .story-copy { visibility:hidden; }
    .animated .stage:not(.in-motion) .photo-slot { padding:0; }
    .animated .stage:not(.in-motion) .photo-slot::before { display:none; }
    .animated .stage:not(.in-motion) .print { position:static; padding:8px 8px 0; width:100%; }
    .animated .stage:not(.in-motion) .window { aspect-ratio:1662 / 946; }
    .animated .stage:not(.in-motion) .window img { position:static; width:100%; height:auto; }
    .animated .stage:not(.in-motion) .intro,
    .animated .stage:not(.in-motion) .shade { visibility:hidden; }
  `;
  document.head.append(style);
}

function configure() {
  root.classList.toggle('animated', !motion.matches);
  stage.classList.remove('in-motion');
  clearFrameStyles();
  supportEarlierStylesheet();
  intro.inert = false;
  button.hidden = motion.matches;
  render();
}

button.addEventListener('click', () => {
  const top = scrollY + reveal.getBoundingClientRect().top - document.querySelector('header').offsetHeight;
  window.scrollTo(0, top + distance);
  caption.tabIndex = -1;
  caption.focus({preventScroll:true});
});
document.querySelector('header').addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
addEventListener('scroll', schedule, {passive:true});
addEventListener('resize', schedule);
motion.addEventListener('change', configure);
configure();
