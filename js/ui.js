// Everything drawn on top of the 3D view.

// The controls, shown for the first half minute of a game only.
const helpEl = document.getElementById('help');
const updateHelp = played => { helpEl.style.opacity = played < 30 ? 1 : 0; };

// The prompt next to a beacon, and short messages that fade by themselves.
const promptEl = document.getElementById('prompt');
const noticeEl = document.getElementById('notice');
let promptText = null, noticeTimer = 0;

function showPrompt(text) {
  if (text && text !== promptText) promptEl.innerHTML = text; // our own fixed strings only
  promptText = text;
  promptEl.style.opacity = text ? 1 : 0;
}
function notice(text) {
  noticeEl.textContent = text;
  noticeTimer = 3;
}
function updateNotice(dt) {
  noticeTimer -= dt;
  noticeEl.style.opacity = noticeTimer > 0 ? 1 : 0;
}

// Name of the place you are in.
const placeEl = document.getElementById('place');
let currentPlace = null, placeTimer = 0;
function updatePlace(dt, player) {
  const near = player && Object.values(ANCHORS).find(a => {
    const m = tileCenter(a.x, a.z);
    return Math.hypot(player.x - m.x, player.z - m.z) < 10;
  });
  if (near && near !== currentPlace) {
    placeEl.textContent = near.name;
    placeTimer = 3.5;
  }
  currentPlace = near;
  placeTimer -= dt;
  placeEl.style.opacity = placeTimer > 0 ? 1 : 0;
}

const mapCtx = document.getElementById('map').getContext('2d');
const mapBase = document.createElement('canvas'); // tiles plus fog, redrawn only on change
mapBase.width = mapBase.height = SIZE * 4;
let mapVersion = '';

function drawMapBase(world) {
  const g = mapBase.getContext('2d');
  g.drawImage(world.map, 0, 0);
  for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
    const centre = tileCenter(x, z);
    g.fillStyle = `rgba(70,74,92,${0.85 * (1 - revealedAt(centre.x, centre.z))})`;
    g.fillRect(x * 4, z * 4, 4, 4);
  }
  g.fillStyle = 'rgba(160,165,185,.7)';
  const k = mapBase.width / (SIZE * TILE);
  for (const p of HUSH_PATCHES) {
    g.beginPath();
    g.arc((p.x + HALF) * k, (p.z + HALF) * k, p.r * k, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#fff1c9';
  for (const a of Object.values(ANCHORS)) g.fillRect(a.x * 4, a.z * 4, 5, 5);
}

function drawMap(world, player, heading) {
  const version = world.map.id + ':' + reveal.version;
  if (version !== mapVersion) { mapVersion = version; drawMapBase(world); }
  mapCtx.drawImage(mapBase, 0, 0);
  const k = mapBase.width / (SIZE * TILE);
  mapCtx.save();
  mapCtx.translate((player.x + HALF) * k, (player.z + HALF) * k);
  mapCtx.rotate(-heading);
  mapCtx.fillStyle = '#ffffff';
  mapCtx.beginPath();
  mapCtx.moveTo(0, 8); mapCtx.lineTo(5, -5); mapCtx.lineTo(-5, -5);
  mapCtx.fill();
  mapCtx.restore();
}
