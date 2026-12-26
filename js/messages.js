import { isEscapeKey } from './util.js';

const ERROR_SHOW_TIME = 5000;

const main = document.querySelector('main');

const createMessage = (type) => {
  const message = document.querySelector(`#${type}`).content.firstElementChild.cloneNode(true);
  const button = message.querySelector('button');
  message.setAttribute('role', 'alertdialog');
  message.setAttribute('aria-label', message.querySelector('h2').textContent);
  return { message, button };
};

const messages = {
  success: createMessage('success'),
  error: createMessage('error')
};

const showLoadError = () => {
  const alert = document.createElement('div');
  alert.className = 'data-error';
  alert.setAttribute('role', 'alert');
  alert.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
  document.body.append(alert);
  setTimeout(() => alert.remove(), ERROR_SHOW_TIME);
};

const bindMessageEvents = ({ message, button }, onClose, signal) => {
  const onMessageKeydown = (evt) => {
    if (isEscapeKey(evt)) {
      evt.preventDefault();
      evt.stopPropagation();
      onClose();
    }
  };

  const onMessageClick = (evt) => {
    if (evt.target === message || evt.target === button) {
      onClose();
    }
  };

  message.addEventListener('click', onMessageClick, { signal });
  document.addEventListener('keydown', onMessageKeydown, { capture: true, signal });
};

const showMessage = (type) => {
  const { message, button } = messages[type];
  const previousFocus = document.activeElement;
  const messageController = new AbortController();

  const onClose = () => {
    message.remove();
    main.inert = false;
    messageController.abort();
    previousFocus.focus();
  };

  bindMessageEvents(messages[type], onClose, messageController.signal);
  main.inert = true;
  document.body.append(message);
  button.focus();
};

export { showLoadError, showMessage };
