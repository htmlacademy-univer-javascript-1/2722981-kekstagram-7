const MIN_SCALE = 25;
const MAX_SCALE = 100;
const SCALE_STEP = 25;

const scaleControl = document.querySelector('.img-upload__scale');
const smallerButton = scaleControl.querySelector('.scale__control--smaller');
const biggerButton = scaleControl.querySelector('.scale__control--bigger');
const scaleInput = scaleControl.querySelector('.scale__control--value');

const renderScale = (previewImage, scale) => {
  scaleInput.value = `${scale}%`;
  previewImage.style.transform = `scale(${scale / MAX_SCALE})`;
};

const initScale = (previewImage) => {
  let currentScale = MAX_SCALE;

  const setScale = (value) => {
    currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
    renderScale(previewImage, currentScale);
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
  return resetScale;
};

export { initScale };
