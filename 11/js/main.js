import './functions.js';
import './form.js';
import { getPhotos } from './api.js';
import { showLoadError } from './messages.js';
import { renderThumbnails } from './pictures.js';
import { openBigPicture } from './bigpictures.js';

getPhotos()
  .then((photos) => renderThumbnails(photos, openBigPicture))
  .catch(showLoadError);
