import { debounce, getRandomInteger } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const ACTIVE_CLASS = 'img-filters__button--active';

const filters = document.querySelector('.img-filters');
const buttons = filters.querySelectorAll('.img-filters__button');

const getRandomPhotos = (photos) => {
  const availablePhotos = photos.slice();
  const count = Math.min(RANDOM_PHOTOS_COUNT, availablePhotos.length);

  // Убираем выбранное фото из копии списка, чтобы оно не попалось дважды.
  return Array.from({ length: count }, () => {
    const index = getRandomInteger(0, availablePhotos.length - 1);
    const [photo] = availablePhotos.splice(index, 1);
    return photo;
  });
};

const createPhotoFilter = (photos) => {
  // Сортируем копию один раз, сохраняя порядок фотографий с сервера.
  const discussedPhotos = photos.slice().sort((a, b) => b.comments.length - a.comments.length);

  return (filterId) => {
    switch (filterId) {
      case 'filter-random':
        return getRandomPhotos(photos);
      case 'filter-discussed':
        return discussedPhotos;
      default:
        return photos;
    }
  };
};

const initFilters = (photos, renderPhotos) => {
  const getFilteredPhotos = createPhotoFilter(photos);
  const updatePhotos = debounce((filterId) => {
    renderPhotos(getFilteredPhotos(filterId));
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
