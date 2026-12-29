const DEFAULT_EFFECT = 'none';

const DEFAULT_SLIDER_OPTIONS = {
  range: { min: 0, max: 1 },
  start: 1,
  step: 0.1
};

const EFFECTS = {
  none: { filter: '', unit: '', sliderOptions: DEFAULT_SLIDER_OPTIONS },
  chrome: { filter: 'grayscale', unit: '', sliderOptions: DEFAULT_SLIDER_OPTIONS },
  sepia: { filter: 'sepia', unit: '', sliderOptions: DEFAULT_SLIDER_OPTIONS },
  marvin: {
    filter: 'invert',
    unit: '%',
    sliderOptions: { range: { min: 0, max: 100 }, start: 100, step: 1 }
  },
  phobos: {
    filter: 'blur',
    unit: 'px',
    sliderOptions: { range: { min: 0, max: 3 }, start: 3, step: 0.1 }
  },
  heat: {
    filter: 'brightness',
    unit: '',
    sliderOptions: { range: { min: 1, max: 3 }, start: 3, step: 0.1 }
  }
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
