import { isEscapeKey } from './util.js';

const COMMENTS_STEP = 5;
const AVATAR_SIZE = 35;

const bigPicture = document.querySelector('.big-picture');
const bigPictureImage = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const commentsCount = bigPicture.querySelector('.comments-count');
const commentsList = bigPicture.querySelector('.social__comments');
const caption = bigPicture.querySelector('.social__caption');
const commentCounter = bigPicture.querySelector('.social__comment-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');
const closeButton = bigPicture.querySelector('#picture-cancel');

let currentComments = [];
let shownCommentsCount = 0;
let pictureController = null;

// Создание одного комментария по разметке из задания
const createComment = ({ avatar, name, message }) => {
  const comment = document.createElement('li');
  comment.classList.add('social__comment');

  const picture = document.createElement('img');
  picture.classList.add('social__picture');
  picture.src = avatar;
  picture.alt = name;
  picture.width = AVATAR_SIZE;
  picture.height = AVATAR_SIZE;

  const text = document.createElement('p');
  text.classList.add('social__text');
  text.textContent = message;

  comment.append(picture, text);

  return comment;
};

// Добавление следующей порции комментариев
const renderComments = () => {
  const fragment = document.createDocumentFragment();
  const nextComments = currentComments.slice(shownCommentsCount, shownCommentsCount + COMMENTS_STEP);

  nextComments.forEach((comment) => {
    fragment.append(createComment(comment));
  });

  commentsList.append(fragment);
  shownCommentsCount += nextComments.length;

  commentCounter.textContent = `${shownCommentsCount} из `;
  commentCounter.append(commentsCount, ' комментариев');
  commentsLoader.classList.toggle('hidden', shownCommentsCount >= currentComments.length);
};

const closeBigPicture = () => {
  bigPicture.classList.add('hidden');
  document.body.classList.remove('modal-open');
  pictureController.abort();
  pictureController = null;
  currentComments = [];
  shownCommentsCount = 0;
};

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
};

const onCloseButtonClick = () => {
  closeBigPicture();
};

const renderPicture = ({ url, description, likes }) => {
  bigPictureImage.src = url;
  bigPictureImage.alt = description;
  likesCount.textContent = likes;
  caption.textContent = description;
};

const initComments = (comments) => {
  commentsCount.textContent = comments.length;
  currentComments = comments;
  shownCommentsCount = 0;
  commentsList.innerHTML = '';

  commentCounter.classList.remove('hidden');
  renderComments();
};

const openBigPicture = (photo) => {
  renderPicture(photo);
  initComments(photo.comments);

  bigPicture.classList.remove('hidden');
  document.body.classList.add('modal-open');
  if (!pictureController) {
    pictureController = new AbortController();
    document.addEventListener('keydown', onDocumentKeydown, { signal: pictureController.signal });
    closeButton.addEventListener('click', onCloseButtonClick, { signal: pictureController.signal });
  }
};

const onCommentsLoaderClick = () => {
  renderComments();
};

commentsLoader.addEventListener('click', onCommentsLoaderClick);

export { openBigPicture };
