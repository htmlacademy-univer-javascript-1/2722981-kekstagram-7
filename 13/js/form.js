import { isEscapeKey } from './util.js';
import { resetScale } from './scale.js';
import { resetEffects } from './effects.js';
import { sendPhoto } from './api.js';
import { showMessage } from './messages.js';

const MAX_HASHTAGS_COUNT = 5;
const HASHTAG_PATTERN = /^#[\p{L}\p{N}]{1,19}$/u;

const uploadForm = document.querySelector('.img-upload__form');
const fileInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectPreviews = uploadForm.querySelectorAll('.effects__preview');
const defaultImage = previewImage.getAttribute('src');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--invalid',
  successClass: 'img-upload__field-wrapper--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'p',
  errorTextClass: 'img-upload__error'
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsFormat = (value) => getHashtags(value).every((tag) => HASHTAG_PATTERN.test(tag));

const validateHashtagsCount = (value) => getHashtags(value).length <= MAX_HASHTAGS_COUNT;

const validateHashtagsUnique = (value) => {
  const hashtags = getHashtags(value.toLowerCase());
  return new Set(hashtags).size === hashtags.length;
};

pristine.addValidator(
  hashtagsInput,
  validateHashtagsFormat,
  'Хэштег должен начинаться с # и содержать от 1 до 19 букв или цифр после решётки',
  3,
  true
);

pristine.addValidator(
  hashtagsInput,
  validateHashtagsCount,
  'Можно указать не более 5 хэштегов',
  2,
  true
);

pristine.addValidator(
  hashtagsInput,
  validateHashtagsUnique,
  'Хэштеги не должны повторяться',
  1,
  true
);

let uploadController = null;
let previewUrl = null;

const resetPreview = () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  previewImage.src = defaultImage;
  effectPreviews.forEach((preview) => {
    preview.style.removeProperty('background-image');
  });
};

const setSubmitting = (isSubmitting) => {
  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? 'Публикую...' : 'Опубликовать';
};

// Крестик в разметке имеет type="reset". Escape и успешная отправка
// вызывают тот же обработчик через uploadForm.reset().
const onUploadFormReset = () => {
  if (uploadController) {
    uploadController.abort();
    uploadController = null;
  }
  setSubmitting(false);
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);

  fileInput.value = '';
  resetPreview();
  resetScale();
  resetEffects();
  pristine.reset();
};

function onDocumentKeydown(evt) {
  const isTextFieldFocused = document.activeElement === hashtagsInput || document.activeElement === descriptionInput;

  if (isEscapeKey(evt) && !isTextFieldFocused) {
    evt.preventDefault();
    uploadForm.reset();
  }
}

const onFileInputChange = () => {
  const [file] = fileInput.files;
  if (!file) {
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
};

const onPreviewLoad = () => {
  if (!previewUrl) {
    return;
  }

  // Показываем одну и ту же фотографию в редакторе и на кнопках эффектов.
  effectPreviews.forEach((preview) => {
    preview.style.backgroundImage = `url("${previewUrl}")`;
  });
  resetScale();
  resetEffects();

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

const onUploadFormSubmit = async (evt) => {
  evt.preventDefault();

  if (uploadController || !pristine.validate([hashtagsInput, descriptionInput]) || !uploadForm.reportValidity()) {
    return;
  }

  const controller = new AbortController();
  uploadController = controller;
  setSubmitting(true);

  try {
    await sendPhoto(new FormData(uploadForm), controller.signal);
  } catch (error) {
    if (!controller.signal.aborted) {
      showMessage('error');
    }
    return;
  } finally {
    if (uploadController === controller) {
      uploadController = null;
      setSubmitting(false);
    }
  }

  if (!controller.signal.aborted) {
    uploadForm.reset();
    showMessage('success');
  }
};

fileInput.addEventListener('change', onFileInputChange);
previewImage.addEventListener('load', onPreviewLoad);
previewImage.addEventListener('error', onPreviewError);
uploadForm.addEventListener('reset', onUploadFormReset);
uploadForm.addEventListener('submit', onUploadFormSubmit);
