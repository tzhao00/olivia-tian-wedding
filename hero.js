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
  const t = progress * progress * (3 - 2 * progress);
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const ratio = 1662 / 946;
  const wide = Math.min(width * (width < 650 ? .86 : .72), height * .73 * ratio);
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
  print.style.cssText = 'left:' + px((width-w)/2-border) + ';top:' + px((height-h-border-footer)/2) + ';padding:' + px(border) + ' ' + px(border) + ' 0';
  photoWindow.style.width = px(w);
  photoWindow.style.height = px(h);
  image.style.width = px(imageWidth);
  image.style.transform = 'translate(' + px(startX*(1-t)) + ',' + px(startY*(1-t)) + ')';
  caption.style.cssText = 'height:' + px(footer) + ';padding:0;display:block;line-height:' + px(footer) + ';opacity:' + t + ';overflow:hidden';
  const opacity = Math.max(0, 1 - t * 2);
  intro.style.opacity = opacity;
  shade.style.opacity = opacity;
  button.hidden = opacity === 0;
}

function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(render);
  }
}

function configure() {
  root.classList.toggle('animated', !motion.matches);
  for (const element of [print, photoWindow, image, caption, intro, shade]) element.removeAttribute('style');
  button.hidden = motion.matches;
  render();
}

button.addEventListener('click', () => {
  const top = scrollY + reveal.getBoundingClientRect().top - document.querySelector('header').offsetHeight;
  window.scrollTo(0, top + distance);
  caption.tabIndex = -1;
  caption.focus({preventScroll:true});
});
addEventListener('scroll', schedule, {passive:true});
addEventListener('resize', schedule);
motion.addEventListener('change', configure);
configure();
