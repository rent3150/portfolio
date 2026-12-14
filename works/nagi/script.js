const toggle = document.querySelector('.toggle');
const navigation = document.querySelector('#navigation');
const mobileLayout = window.matchMedia('(max-width: 720px)');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobileLayout.matches && !open;
}

function syncLayout() {
  const navHadFocus = navigation.contains(document.activeElement);
  const toggleHadFocus = document.activeElement === toggle;
  toggle.hidden = !mobileLayout.matches;
  setMenu(false);

  if (mobileLayout.matches && navHadFocus) toggle.focus();
  if (!mobileLayout.matches && toggleHadFocus) navigation.querySelector('a').focus();
}

toggle.addEventListener('click', () => {
  setMenu(toggle.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!mobileLayout.matches || !link) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
  setMenu(false);
});

document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;

  setMenu(false);
  toggle.focus();
});

mobileLayout.addEventListener('change', syncLayout);
navigation.classList.add('enhanced');
syncLayout();
