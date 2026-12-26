import { debounce, getRandomInteger } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const ACTIVE_CLASS = 'img-filters__button--active';

const filters = document.querySelector('.img-filters');
const buttons = filters.querySelectorAll('.img-filters__button');

const getRandomPhotos = (photos) => {
  const availablePhotos = photos.slice();
  const randomPhotos = [];

  // Убираем выбранное фото из копии списка, чтобы оно не попалось дважды.
  while (randomPhotos.length < RANDOM_PHOTOS_COUNT && availablePhotos.length > 0) {
    const index = getRandomInteger(0, availablePhotos.length - 1);
    const [photo] = availablePhotos.splice(index, 1);
    randomPhotos.push(photo);
  }

  return randomPhotos;
};

const getFilteredPhotos = (photos, filterId) => {
  switch (filterId) {
    case 'filter-random':
      return getRandomPhotos(photos);
    case 'filter-discussed':
      return photos.slice().sort((a, b) => b.comments.length - a.comments.length);
    default:
      return photos;
  }
};

const initFilters = (photos, renderPhotos) => {
  const updatePhotos = debounce((filterId) => {
    renderPhotos(getFilteredPhotos(photos, filterId));
  });

  const onFilterClick = (evt) => {
    const selectedButton = evt.currentTarget;
    buttons.forEach((button) => {
      button.classList.toggle(ACTIVE_CLASS, button === selectedButton);
    });
    updatePhotos(selectedButton.id);
  };

  buttons.forEach((button) => button.addEventListener('click', onFilterClick));
  filters.classList.remove('img-filters--inactive');
};

export { initFilters };
