const SERVER_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const getPhotos = async () => {
  const response = await fetch(`${SERVER_URL}/data`);
  if (!response.ok) {
    throw new Error('Не удалось загрузить фотографии');
  }

  const photos = await response.json();
  if (!Array.isArray(photos)) {
    throw new Error('Получен неверный список фотографий');
  }
  return photos;
};

const sendPhoto = async (formData, signal) => {
  const response = await fetch(SERVER_URL, {
    method: 'POST',
    body: formData,
    signal
  });

  if (!response.ok) {
    throw new Error('Не удалось отправить фотографию');
  }
};

export { getPhotos, sendPhoto };
