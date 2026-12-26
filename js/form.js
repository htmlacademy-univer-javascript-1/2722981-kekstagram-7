import { isEscapeKey } from './util.js';
import { initScale } from './scale.js';
import { initEffects } from './effects.js';
import { sendPhoto } from './api.js';
import { showMessage } from './messages.js';

const MAX_HASHTAGS_COUNT = 5;
const MAX_HASHTAG_BODY_LENGTH = 19;
const HASHTAG_PATTERN = new RegExp(String.raw`^#[\p{L}\p{N}]{1,${MAX_HASHTAG_BODY_LENGTH}}$`, 'u');

const uploadForm = document.querySelector('.img-upload__form');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const fileInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const effectPreviews = uploadForm.querySelectorAll('.effects__preview');
const defaultImage = previewImage.getAttribute('src');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const resetScale = initScale(previewImage);
const resetEffects = initEffects(previewImage);

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--invalid',
  successClass: 'img-upload__field-wrapper--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'p',
  errorTextClass: 'img-upload__error'
});

const getHashtagsError = (value) => {
  const hashtags = value.match(/\S+/g) || [];

  if (hashtags.some((hashtag) => !HASHTAG_PATTERN.test(hashtag))) {
    return `Хэштег должен начинаться с # и содержать от 1 до ${MAX_HASHTAG_BODY_LENGTH} букв или цифр после решётки`;
  }

  if (hashtags.length > MAX_HASHTAGS_COUNT) {
    return `Можно указать не более ${MAX_HASHTAGS_COUNT} хэштегов`;
  }

  const uniqueHashtags = new Set(hashtags.map((hashtag) => hashtag.toLowerCase()));
  if (uniqueHashtags.size !== hashtags.length) {
    return 'Хэштеги не должны повторяться';
  }

  return '';
};

let hashtagsError = '';

const validateHashtags = (value) => {
  hashtagsError = getHashtagsError(value);
  return !hashtagsError;
};

pristine.addValidator(hashtagsInput, validateHashtags, () => hashtagsError);

let uploadController = null;
let previewUrl = null;

const updatePreview = (file = null) => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = file ? URL.createObjectURL(file) : null;
  previewImage.src = previewUrl || defaultImage;
  const backgroundImage = previewUrl ? `url("${previewUrl}")` : '';
  effectPreviews.forEach((preview) => {
    preview.style.backgroundImage = backgroundImage;
  });
  resetScale();
  resetEffects();
};

const setSubmitting = (isSubmitting) => {
  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? 'Публикую...' : 'Опубликовать';
};

const finishUpload = () => {
  uploadController = null;
  setSubmitting(false);
};

const onDocumentKeydown = (evt) => {
  const isTextFieldFocused = document.activeElement === hashtagsInput || document.activeElement === descriptionInput;

  if (isEscapeKey(evt) && !isTextFieldFocused) {
    evt.preventDefault();
    uploadForm.reset();
  }
};

// Крестик в разметке имеет type="reset". Escape и успешная отправка
// вызывают тот же обработчик через uploadForm.reset().
const onUploadFormReset = () => {
  if (uploadController) {
    uploadController.abort();
    finishUpload();
  }
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  fileInput.value = '';
  updatePreview();
  pristine.reset();
};

const onFileInputChange = () => {
  const [file] = fileInput.files;
  if (!file) {
    return;
  }

  updatePreview(file);
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
};

const onPreviewError = () => {
  if (previewUrl) {
    uploadForm.reset();
    showMessage('error');
  }
};

const submitPhoto = async (controller) => {
  try {
    await sendPhoto(new FormData(uploadForm), controller.signal);
  } catch (error) {
    if (!controller.signal.aborted) {
      showMessage('error');
    }
    return;
  } finally {
    // После отмены пользователь мог начать новую загрузку.
    if (uploadController === controller) {
      finishUpload();
    }
  }

  if (!controller.signal.aborted) {
    uploadForm.reset();
    showMessage('success');
  }
};

const onUploadFormSubmit = async (evt) => {
  evt.preventDefault();

  if (uploadController || !pristine.validate([hashtagsInput, descriptionInput]) || !uploadForm.reportValidity()) {
    return;
  }

  pristine.reset();
  uploadController = new AbortController();
  setSubmitting(true);
  await submitPhoto(uploadController);
};

fileInput.addEventListener('change', onFileInputChange);
previewImage.addEventListener('error', onPreviewError);
uploadForm.addEventListener('reset', onUploadFormReset);
uploadForm.addEventListener('submit', onUploadFormSubmit);
