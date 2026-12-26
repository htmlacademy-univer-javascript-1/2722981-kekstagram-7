const picturesContainer = document.querySelector('.pictures');
const pictureTemplate = document.querySelector('#picture').content.querySelector('.picture');

// Создание одной миниатюры по данным фотографии
const createThumbnail = (photo, onThumbnailClick) => {
  const { url, description, likes, comments } = photo;
  const thumbnail = pictureTemplate.cloneNode(true);
  const image = thumbnail.querySelector('.picture__img');

  image.src = url;
  image.alt = description;
  thumbnail.querySelector('.picture__likes').textContent = likes;
  thumbnail.querySelector('.picture__comments').textContent = comments.length;

  thumbnail.addEventListener('click', (evt) => {
    evt.preventDefault();
    onThumbnailClick(photo);
  });

  return thumbnail;
};

// Отрисовка всех миниатюр в блок .pictures через DocumentFragment
const renderThumbnails = (photos, onThumbnailClick) => {
  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    fragment.append(createThumbnail(photo, onThumbnailClick));
  });

  // Удаляем только старые миниатюры, оставляя форму загрузки на месте.
  picturesContainer.querySelectorAll('.picture').forEach((picture) => picture.remove());
  picturesContainer.append(fragment);
};

export { renderThumbnails };
