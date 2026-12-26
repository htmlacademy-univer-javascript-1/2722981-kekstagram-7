import './form.js';
import { getPhotos } from './api.js';
import { showLoadError } from './messages.js';
import { renderThumbnails } from './pictures.js';
import { openBigPicture } from './big-picture.js';
import { initFilters } from './filters.js';

const renderPhotos = (photos) => renderThumbnails(photos, openBigPicture);

getPhotos()
  .then((photos) => {
    renderPhotos(photos);
    initFilters(photos, renderPhotos);
  })
  .catch(showLoadError);
