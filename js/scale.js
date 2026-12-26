const MIN_SCALE = 25;
const MAX_SCALE = 100;
const SCALE_STEP = 25;

const scaleControl = document.querySelector('.img-upload__scale');
const smallerButton = scaleControl.querySelector('.scale__control--smaller');
const biggerButton = scaleControl.querySelector('.scale__control--bigger');
const scaleInput = scaleControl.querySelector('.scale__control--value');
const previewImage = document.querySelector('.img-upload__preview img');

let currentScale = MAX_SCALE;

const setScale = (value) => {
  currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
  scaleInput.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / MAX_SCALE})`;
};

const resetScale = () => {
  setScale(MAX_SCALE);
};

const onSmallerButtonClick = () => {
  setScale(currentScale - SCALE_STEP);
};

const onBiggerButtonClick = () => {
  setScale(currentScale + SCALE_STEP);
};

smallerButton.addEventListener('click', onSmallerButtonClick);
biggerButton.addEventListener('click', onBiggerButtonClick);

resetScale();

export { resetScale };
