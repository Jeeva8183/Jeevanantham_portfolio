const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

// Fit the large display lettering to the available width.
const title = document.querySelector('.back-title');
function fitTitle() {
  title.style.transform = 'none';
  const hero = document.querySelector('.hero');
  const inset = parseFloat(getComputedStyle(title).left) || 0;
  const width = title.getBoundingClientRect().width;
  if (width) title.style.transform = 'scaleX(' + ((hero.clientWidth - inset * 2) / width) + ')';
}
fitTitle();
window.addEventListener('resize', () => {
  fitTitle();
  if (window.innerWidth > 620) closeMenu();
});

const highlights = [
  ['Document validation', 'Reviewed approximately 250 documents per day for correctness, completeness and consistency as part of US mortgage processing.'],
  ['Loan record processing', 'Updated US mortgage loan information in internal systems, including borrower personal, income, employment, asset and property details.'],
  ['Discrepancy resolution', 'Identified discrepancies in loan files, applied standard correction procedures and coordinated with team members to resolve queries within service-level and turnaround targets.']
];
const dialog = document.querySelector('#work-dialog');
dialog.setAttribute('aria-labelledby', 'dialog-title');
document.querySelectorAll('[data-work]').forEach(button => {
  button.addEventListener('click', () => {
    const [title, description] = highlights[Number(button.dataset.work)];
    document.querySelector('#dialog-title').textContent = title;
    document.querySelector('#dialog-description').textContent = description;
    dialog.showModal();
  });
});
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

const root = document.documentElement;
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('.motion-toggle');
let manualMotion = false;
try { manualMotion = localStorage.getItem('portfolio-motion') !== null; } catch {}
function setMotion(enabled) {
  root.dataset.motion = enabled ? 'on' : 'off';
  motionButton.setAttribute('aria-pressed', String(!enabled));
  motionButton.title = enabled ? 'Pause animations' : 'Enable animations';
  motionButton.setAttribute('aria-label', motionButton.title);
  motionButton.querySelector('span').textContent = enabled ? 'Motion on' : 'Motion off';
  if (!enabled) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    document.querySelector('.hero').style.setProperty('--portrait-x', '0px');
    document.querySelector('.hero').style.setProperty('--portrait-y', '0px');
    document.querySelectorAll('.work-card').forEach(resetTilt);
  }
}
function resetTilt(card) {
  card.style.setProperty('--tilt-x', '0deg');
  card.style.setProperty('--tilt-y', '0deg');
}
let savedMotion;
try { savedMotion = localStorage.getItem('portfolio-motion'); } catch {}
setMotion(savedMotion ? savedMotion === 'on' : !preference.matches);
motionButton.addEventListener('click', () => {
  const enabled = root.dataset.motion !== 'on';
  manualMotion = true;
  setMotion(enabled);
  try { localStorage.setItem('portfolio-motion', enabled ? 'on' : 'off'); } catch {}
});
preference.addEventListener('change', () => {
  if (!manualMotion) setMotion(!preference.matches);
});

const particles = document.querySelector('.particles');
for (let i = 0; i < 28; i++) {
  const particle = document.createElement('i');
  particle.className = 'particle';
  particle.style.setProperty('--x', ((i * 37 + 7) % 100) + '%');
  particle.style.setProperty('--y', ((i * 23 + 11) % 93) + '%');
  particle.style.setProperty('--size', (2 + i % 3) + 'px');
  particle.style.setProperty('--duration', (4 + i % 5) + 's');
  particle.style.setProperty('--delay', (-i * .37) + 's');
  particles.appendChild(particle);
}

if ('IntersectionObserver' in window) {
  const revealItems = document.querySelectorAll('.section-bar, .work-card, .work-credit, .education, .skills, .statement, .contact > div');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  revealItems.forEach((el, index) => {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', (index % 3) * .08 + 's');
    if (root.dataset.motion === 'off') el.classList.add('visible');
    observer.observe(el);
  });
  root.classList.add('motion-ready');
}

const hero = document.querySelector('.hero');
const finePointer = window.matchMedia('(pointer: fine)');
hero.addEventListener('pointermove', event => {
  if (root.dataset.motion !== 'on' || !finePointer.matches) return;
  const rect = hero.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  hero.style.setProperty('--portrait-x', (x * 18) + 'px');
  hero.style.setProperty('--portrait-y', (y * 10) + 'px');
});
hero.addEventListener('pointerleave', () => {
  hero.style.setProperty('--portrait-x', '0px');
  hero.style.setProperty('--portrait-y', '0px');
});
document.querySelectorAll('.work-card').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (root.dataset.motion !== 'on' || !finePointer.matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--tilt-x', ((event.clientY - rect.top) / rect.height - .5) * -8 + 'deg');
    card.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - .5) * 8 + 'deg');
  });
  card.addEventListener('pointerleave', () => resetTilt(card));
});

const progress = document.querySelector('.scroll-progress');
const sectionLinks = [...nav.querySelectorAll('a')];
let scrollScheduled = false;
function updateScroll() {
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty('--progress', maximum > 0 ? Math.min(1, window.scrollY / maximum) : 0);
  let active = '';
  sectionLinks.forEach(link => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section && section.getBoundingClientRect().top <= window.innerHeight * .4) active = link.hash;
  });
  sectionLinks.forEach(link => {
    link.classList.toggle('active', link.hash === active);
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollScheduled = false;
}
window.addEventListener('scroll', () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateScroll);
  }
}, { passive: true });
window.addEventListener('resize', updateScroll);
updateScroll();
