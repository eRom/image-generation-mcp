const $ = id => document.getElementById(id);
const main = document.querySelector('main');
const token = location.hash.slice(1);
const headers = { 'X-Drop-Token': token };

/** @type {{ element: HTMLElement, state: 'waiting' | 'uploading' | 'ready' | 'failed', file?: File, name?: string }[]} */
let photos = [];
let maxPhotos = 10;
let expiresAt = 0;
let sending = false;
let notice = '';

async function api(path, options) {
  const response = await fetch(path, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (response.status === 410) close();
  if (!response.ok) throw new Error(body.error ?? 'Something went wrong. Try again.');
  return body;
}

function close() {
  const ready = photos.filter(photo => photo.state === 'ready').length;
  main.dataset.state = 'closed';
  $('countdown').textContent = '';
  $('closed-title').textContent = ready > 0 ? `${count(ready)} sent` : 'This link has expired';
  $('closed-text').textContent = ready > 0 ? 'Tell Claude you are done.' : 'Ask Claude for a new one.';
}

const count = n => `${n} photo${n === 1 ? '' : 's'}`;

function render() {
  if (main.dataset.state === 'closed') return;
  const ready = photos.filter(photo => photo.state === 'ready').length;
  const busy = photos.some(photo => photo.state === 'waiting' || photo.state === 'uploading');
  main.dataset.state = photos.length > 0 ? 'photos' : 'empty';

  const status = $('status');
  const text = notice || (busy ? 'Sending…' : ready > 0 ? `${count(ready)} ready. Tell Claude you are done.` : '');
  if (status.textContent !== text) status.textContent = text;
  status.classList.toggle('ready', !notice && !busy && ready > 0);
  status.classList.toggle('problem', Boolean(notice));

  const choose = $('choose');
  choose.textContent = photos.length > 0 ? 'Add more' : 'Choose photos';
  choose.classList.toggle('primary', photos.length === 0);
  choose.disabled = $('paste').disabled = photos.length >= maxPhotos;
}

function tile(source) {
  const element = document.createElement('li');
  element.className = 'photo';
  const image = document.createElement('img');
  image.alt = '';
  // Some browsers cannot show HEIC: the converted photo replaces it once sent.
  image.onerror = () => image.classList.add('broken');
  image.onload = () => image.classList.remove('broken');
  image.src = source;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.setAttribute('aria-label', 'Remove photo');
  remove.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9"/></svg>';
  element.append(image, remove);
  $('photos').append(element);
  return { element, image, remove };
}

function add(photo) {
  photo.remove.onclick = () => removePhoto(photo);
  photos.push(photo);
}

async function removePhoto(photo) {
  notice = '';
  photo.request?.abort();
  if (photo.name) {
    try {
      await api(`/api/drop/${photo.name}`, { method: 'DELETE' });
    } catch (error) {
      notice = error.message;
      return render();
    }
  }
  photos = photos.filter(other => other !== photo);
  photo.element.remove();
  render();
}

function addFiles(files) {
  if (main.dataset.state === 'closed' || main.dataset.state === 'loading') return;
  // Some systems give HEIC files no type.
  const images = [...files].filter(file => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name));
  const room = maxPhotos - photos.length;
  notice = images.length === 0 ? 'No photo found.' : images.length > room ? `${maxPhotos} photos at most.` : '';
  for (const file of images.slice(0, room)) add({ ...tile(URL.createObjectURL(file)), file, state: 'waiting' });
  render();
  void send();
}

/** One at a time, so the photos keep their order. */
async function send() {
  if (sending) return;
  sending = true;
  for (let photo; (photo = photos.find(({ state }) => state === 'waiting')); ) {
    photo.state = 'uploading';
    photo.element.classList.add('uploading');
    const bar = document.createElement('progress');
    bar.max = 1;
    bar.value = 0;
    bar.setAttribute('aria-label', 'Sending');
    photo.element.append(bar);
    render();
    try {
      const { name, url } = await upload(photo, bar);
      const preview = photo.image.src;
      photo.image.src = url;
      photo.image.addEventListener('load', () => URL.revokeObjectURL(preview), { once: true });
      Object.assign(photo, { name, state: 'ready' });
      // Removed while the server was finishing it.
      if (!photos.includes(photo)) await api(`/api/drop/${name}`, { method: 'DELETE' }).catch(() => {});
    } catch (error) {
      photo.state = 'failed';
      photo.element.classList.add('failed');
      const message = document.createElement('p');
      message.className = 'error';
      message.textContent = error.message;
      photo.image.after(message);
    }
    photo.element.classList.remove('uploading');
    bar.remove();
    render();
  }
  sending = false;
}

/** fetch cannot report how much was sent. */
function upload(photo, bar) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    photo.request = request;
    request.open('POST', '/api/drop');
    request.setRequestHeader('X-Drop-Token', token);
    request.responseType = 'json';
    request.upload.onprogress = ({ loaded, total }) => (bar.value = loaded / total);
    request.onload = () => {
      if (request.status === 200) return resolve(request.response);
      if (request.status === 410) close();
      reject(new Error(request.response?.error ?? 'Not sent. Try again.'));
    };
    request.onerror = request.onabort = () => reject(new Error('Not sent. Try again.'));
    request.send(photo.file);
  });
}

function tick() {
  const left = Math.ceil((expiresAt - Date.now()) / 1000);
  if (left <= 0) return close();
  $('countdown').textContent = `Open for ${left > 60 ? `${Math.ceil(left / 60)} min` : `${left} s`}`;
  setTimeout(tick, 1000);
}

$('choose').onclick = () => $('file').click();
$('file').onchange = ({ target }) => {
  addFiles(target.files);
  target.value = '';
};

if (navigator.clipboard?.read) {
  $('paste').hidden = false;
  $('paste').onclick = async () => {
    try {
      const files = [];
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find(name => name.startsWith('image/'));
        if (type) files.push(new File([await item.getType(type)], 'pasted', { type }));
      }
      addFiles(files);
    } catch {
      notice = 'The browser did not allow pasting.';
      render();
    }
  };
}
document.addEventListener('paste', event => {
  event.preventDefault();
  addFiles(event.clipboardData.files);
});

let depth = 0;
const dragging = change => {
  depth = Math.max(0, depth + change);
  main.classList.toggle('dragging', depth > 0);
};
addEventListener('dragenter', () => dragging(1));
addEventListener('dragleave', () => dragging(-1));
addEventListener('dragover', event => event.preventDefault());
addEventListener('drop', event => {
  event.preventDefault();
  dragging(-depth);
  addFiles(event.dataTransfer.files);
});
// Another link opened in the same tab.
addEventListener('hashchange', () => location.reload());

if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('kbd').textContent = 'Ctrl';

try {
  const drop = await api('/api/drop');
  ({ maxPhotos, expiresAt } = drop);
  for (const { name, url } of drop.photos) add({ ...tile(url), name, state: 'ready' });
  render();
  tick();
} catch (error) {
  if (main.dataset.state !== 'closed') {
    close();
    $('closed-title').textContent = 'The page could not load';
    $('closed-text').textContent = error.message;
  }
}
