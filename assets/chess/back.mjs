const back = document.querySelector('#back');
const previous = document.referrer ? new URL(document.referrer) : null;

if (previous?.origin === location.origin) {
  if (previous.pathname === new URL('tomteschack.html', location.href).pathname) {
    back.textContent = '← Till Tomteschack';
  }
  back.addEventListener('click', event => {
    event.preventDefault();
    history.back();
  });
}
