const EFFECTS = {
  none: { min: 0, max: 1, step: 0.1 },
  chrome: { filter: 'grayscale', min: 0, max: 1, step: 0.1, unit: '' },
  sepia: { filter: 'sepia', min: 0, max: 1, step: 0.1, unit: '' },
  marvin: { filter: 'invert', min: 0, max: 100, step: 1, unit: '%' },
  phobos: { filter: 'blur', min: 0, max: 3, step: 0.1, unit: 'px' },
  heat: { filter: 'brightness', min: 1, max: 3, step: 0.1, unit: '' }
};

const previewImage = document.querySelector('.img-upload__preview img');
const effectsList = document.querySelector('.effects__list');
const originalEffect = effectsList.querySelector('#effect-none');
const effectLevel = document.querySelector('.img-upload__effect-level');
const effectInput = effectLevel.querySelector('.effect-level__value');
const effectSlider = effectLevel.querySelector('.effect-level__slider');

let currentEffect = 'none';

noUiSlider.create(effectSlider, {
  range: { min: 0, max: 1 },
  start: 1,
  step: 0.1,
  connect: 'lower'
});

const onSliderUpdate = (values, handle) => {
  if (currentEffect === 'none') {
    previewImage.style.removeProperty('filter');
    effectInput.value = '';
    return;
  }

  const effect = EFFECTS[currentEffect];
  const value = Number(values[handle]);
  effectInput.value = value;
  previewImage.style.filter = `${effect.filter}(${value}${effect.unit})`;
};

const setEffect = (name) => {
  currentEffect = name;
  const effect = EFFECTS[currentEffect];

  effectLevel.classList.toggle('hidden', currentEffect === 'none');

  effectSlider.noUiSlider.updateOptions({
    range: { min: effect.min, max: effect.max },
    start: effect.max,
    step: effect.step
  });
};

const resetEffects = () => {
  originalEffect.checked = true;
  setEffect('none');
};

const onEffectsListChange = (evt) => {
  if (evt.target.matches('.effects__radio')) {
    setEffect(evt.target.value);
  }
};

effectSlider.noUiSlider.on('update', onSliderUpdate);
effectsList.addEventListener('change', onEffectsListChange);

resetEffects();

export { resetEffects };
