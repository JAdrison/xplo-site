const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('[data-header]');
const floatingWhatsapp = document.querySelector('.floating-whatsapp');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

const updateChrome = () => {
  header?.classList.toggle('scrolled', window.scrollY > 24);
  floatingWhatsapp?.classList.toggle('visible', window.scrollY > window.innerHeight * 0.7);
};

updateChrome();
window.addEventListener('scroll', updateChrome, { passive: true });

if (menuButton && nav) {
  const closeMenu = () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  });

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
}

const revealItems = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -35px' });
  revealItems.forEach((item) => revealObserver.observe(item));
}

const journeyTabs = [...document.querySelectorAll('.journey-tab')];
const journeyPanels = [...document.querySelectorAll('.journey-panel')];

const activateJourney = (panelId) => {
  journeyTabs.forEach((tab) => {
    const active = tab.dataset.panel === panelId;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && tab.parentElement) {
      const scroller = tab.parentElement;
      const left = tab.offsetLeft - (scroller.clientWidth - tab.clientWidth) / 2;
      scroller.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

  journeyPanels.forEach((panel) => {
    const active = panel.id === panelId;
    panel.hidden = !active;
    panel.classList.toggle('active', active);
    const video = panel.querySelector('video');
    if (!video) return;
    if (active && !reduceMotion) video.play().catch(() => {});
    else video.pause();
  });
};

journeyTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateJourney(tab.dataset.panel));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + direction + journeyTabs.length) % journeyTabs.length;
    activateJourney(journeyTabs[next].dataset.panel);
    journeyTabs[next].focus();
  });
});

const requestedJourney = new URLSearchParams(window.location.search).get('journey');
if (requestedJourney && journeyPanels.some((panel) => panel.id === requestedJourney)) {
  activateJourney(requestedJourney);
}

const labTour = document.querySelector('[data-lab-tour]');
if (labTour) {
  const tabs = [...labTour.querySelectorAll('[data-lab-target]')];
  const screens = [...labTour.querySelectorAll('.lab-screen')];
  let activeIndex = 0;
  let rotation;

  const activateLabScreen = (index) => {
    activeIndex = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === activeIndex;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    screens.forEach((screen, screenIndex) => {
      const active = screenIndex === activeIndex;
      screen.hidden = !active;
      screen.classList.toggle('active', active);
    });
  };

  const startRotation = () => {
    if (reduceMotion || rotation) return;
    rotation = window.setInterval(() => activateLabScreen(activeIndex + 1), 4500);
  };

  const stopRotation = () => {
    window.clearInterval(rotation);
    rotation = undefined;
  };

  tabs.forEach((tab, index) => tab.addEventListener('click', () => {
    stopRotation();
    activateLabScreen(index);
  }));

  if ('IntersectionObserver' in window) {
    const labObserver = new IntersectionObserver(([entry]) => entry.isIntersecting ? startRotation() : stopRotation(), { threshold: .25 });
    labObserver.observe(labTour);
  } else startRotation();
}
