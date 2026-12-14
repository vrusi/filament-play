// Saves and settings in the browser's local storage. Without storage the game still runs.

const SAVE_SLOTS = ['1', '2', '3', '4', '5'];
const AUTO_SLOT = 'auto';

const store = {
  available: (() => {
    try {
      localStorage.setItem('filament.test', '1');
      localStorage.removeItem('filament.test');
      return true;
    } catch { return false; }
  })(),
  read(key) {
    try { return JSON.parse(localStorage.getItem('filament.' + key)); } catch { return null; }
  },
  write(key, value) {
    try {
      localStorage.setItem('filament.' + key, JSON.stringify(value));
      return true;
    } catch { return false; }
  },
};

const SAVE_VERSION = 1;
const readSlot = slot => {
  const data = store.read('save.' + slot);
  return data?.version === SAVE_VERSION ? data : null;
};
const writeSlot = (slot, data) => store.write('save.' + slot, data);

// Sound volume and how fast dragging turns the camera, both 1 by default.
const settings = { volume: 1, look: 1, ...store.read('settings') };
const saveSettings = () => store.write('settings', settings);
