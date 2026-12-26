const DEFAULT_EFFECT = 'none';

const createEffect = ({ filter = '', unit = '', min, max, step }) => ({
  filter,
  unit,
  sliderOptions: {
    range: { min, max },
    start: max,
    step
  }
});

const EFFECTS = {
  none: createEffect({ min: 0, max: 1, step: 0.1 }),
  chrome: createEffect({ filter: 'grayscale', min: 0, max: 1, step: 0.1 }),
  sepia: createEffect({ filter: 'sepia', min: 0, max: 1, step: 0.1 }),
  marvin: createEffect({ filter: 'invert', min: 0, max: 100, step: 1, unit: '%' }),
  phobos: createEffect({ filter: 'blur', min: 0, max: 3, step: 0.1, unit: 'px' }),
  heat: createEffect({ filter: 'brightness', min: 1, max: 3, step: 0.1 })
};

const effectsList = document.querySelector('.effects__list');
const originalEffect = effectsList.querySelector('#effect-none');
const effectLevel = document.querySelector('.img-upload__effect-level');
const effectInput = effectLevel.querySelector('.effect-level__value');
const effectSlider = effectLevel.querySelector('.effect-level__slider');

let currentEffect = DEFAULT_EFFECT;

const setEffect = (name) => {
  currentEffect = name;
  const effect = EFFECTS[currentEffect];

  effectLevel.classList.toggle('hidden', currentEffect === DEFAULT_EFFECT);
  effectSlider.noUiSlider.updateOptions(effect.sliderOptions);
};

const resetEffects = () => {
  originalEffect.checked = true;
  setEffect(DEFAULT_EFFECT);
};

const onEffectsListChange = (evt) => {
  if (evt.target.matches('.effects__radio')) {
    setEffect(evt.target.value);
  }
};

const applyEffect = (previewImage, value) => {
  if (currentEffect === DEFAULT_EFFECT) {
    previewImage.style.removeProperty('filter');
    effectInput.value = '';
    return;
  }

  const effect = EFFECTS[currentEffect];
  effectInput.value = value;
  previewImage.style.filter = `${effect.filter}(${Number(value)}${effect.unit})`;
};

const initEffects = (previewImage) => {
  noUiSlider.create(effectSlider, {
    ...EFFECTS[DEFAULT_EFFECT].sliderOptions,
    connect: 'lower'
  });

  const onSliderUpdate = (values, handle) => {
    applyEffect(previewImage, values[handle]);
  };

  effectSlider.noUiSlider.on('update', onSliderUpdate);
  effectsList.addEventListener('change', onEffectsListChange);

  resetEffects();
  return resetEffects;
};

export { initEffects };
