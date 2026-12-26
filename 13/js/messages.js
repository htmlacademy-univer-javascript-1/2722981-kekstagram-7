import { isEscapeKey } from './util.js';

const ERROR_SHOW_TIME = 5000;

const showLoadError = () => {
  const alert = document.createElement('div');
  alert.className = 'data-error';
  alert.setAttribute('role', 'alert');
  alert.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
  document.body.append(alert);
  setTimeout(() => alert.remove(), ERROR_SHOW_TIME);
};

const showMessage = (type) => {
  const message = document.querySelector(`#${type}`).content.firstElementChild.cloneNode(true);
  const button = message.querySelector('button');
  const previousFocus = document.activeElement;
  const main = document.querySelector('main');

  const closeMessage = () => {
    message.remove();
    main.inert = false;
    document.removeEventListener('keydown', onMessageKeydown, true);
    previousFocus.focus();
  };

  function onMessageKeydown(evt) {
    if (isEscapeKey(evt)) {
      evt.preventDefault();
      evt.stopPropagation();
      closeMessage();
    }
  }

  const onMessageClick = (evt) => {
    if (evt.target === message || evt.target === button) {
      closeMessage();
    }
  };

  message.setAttribute('role', 'alertdialog');
  message.setAttribute('aria-label', message.querySelector('h2').textContent);
  message.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onMessageKeydown, true);
  main.inert = true;
  document.body.append(message);
  button.focus();
};

export { showLoadError, showMessage };
