const menuToggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('.nav-links');
const menuBackdrop = document.querySelector('.nav-backdrop');
const menuClose = document.querySelector('.nav-close');

function setMenuOpen(isOpen) {
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  navigation.classList.toggle('is-open', isOpen);
  menuBackdrop.hidden = !isOpen;
  document.body.classList.toggle('menu-open', isOpen);

  if (isOpen) {
    menuClose.focus();
  } else {
    menuToggle.focus();
  }
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

menuClose.addEventListener('click', () => setMenuOpen(false));
menuBackdrop.addEventListener('click', () => setMenuOpen(false));

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
  }
});
