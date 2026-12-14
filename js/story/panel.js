// The dialogue panel at the bottom of the screen. It keeps everything that has
// been said, so you can scroll back before you answer.

const SPEAKERS = { pell: 'PELL', ember: 'EMBER', dawn: 'DAWN', ysvi: 'YSVI', oss: 'OSS', you: 'YOU' };
// Those who do not speak in light have one colour each.
const PLAIN_VOICES = { ysvi: 0xffd98a, oss: 0x4fd6d0 };
const talkEl = document.getElementById('talk');
const logEl = document.getElementById('log');
const historyEl = document.getElementById('history');
const optionsEl = document.getElementById('options');
const moreEl = document.getElementById('more');
let opening = true; // the next line starts a new conversation

const cssColor = hex => '#' + hex.toString(16).padStart(6, '0');
const named = text => text.replace('{name}', () => character.name);

function show({ who, text, note, color, first }) {
  const entry = document.createElement('p');
  const add = (tag, content, className = '') => {
    const part = document.createElement(tag);
    part.textContent = content;
    part.className = className;
    entry.append(part, ' ');
  };
  if (who) add('b', SPEAKERS[who]);
  if (note) add('i', `(${note})`);
  add('span', text, who ? '' : 'narration');
  if (first) entry.className = 'opening';
  entry.style.setProperty('--mood', color);
  logEl.append(entry);
}

// Everything said so far, kept so a save can bring it back.
const talkLog = {
  entries: [],
  add(who, text, note, color) {
    const entry = { who, text, note, color, first: opening };
    opening = false;
    this.entries.push(entry);
    show(entry);
  },
  clear() {
    this.entries = [];
    logEl.replaceChildren();
  },
  restore(entries) {
    this.clear();
    this.entries = [...entries];
    this.entries.forEach(show);
  },
};

const recordAnswer = text => talkLog.add('you', named(text), null, '#e8c46a');

// Earlier lines stay folded away until asked for.
function showHistory(open) {
  talkEl.classList.toggle('open', open);
  historyEl.textContent = open ? 'Hide history (H)' : 'History (H)';
  logEl.scrollTop = logEl.scrollHeight;
}
const toggleHistory = () => showHistory(!talkEl.classList.contains('open'));

// A step is either a line, or a list of options shown under what was said.
function showStep(step) {
  talkEl.style.display = 'block';
  document.body.classList.add('talking');
  optionsEl.replaceChildren(...(step.options || []).map((option, i) => {
    const item = document.createElement('li');
    item.textContent = named(option.text);
    item.addEventListener('click', e => { e.stopPropagation(); onOption(i); });
    return item;
  }));
  moreEl.hidden = !!step.options;
  if (!step.options) {
    const color = cssColor(step.who ? PLAIN_VOICES[step.who] || MOODS[step.mood || 'calm'] : 0x77739a);
    talkEl.style.setProperty('--mood', color);
    talkLog.add(step.who, step.text, step.note, color);
  }
  historyEl.hidden = logEl.children.length < 2;
  logEl.scrollTop = logEl.scrollHeight;
}

function hidePanel() {
  showHistory(false);
  talkEl.style.display = 'none';
  document.body.classList.remove('talking');
  opening = true;
}

let onOption = () => {};
function setupPanel({ onContinue, onChoose }) {
  onOption = onChoose;
  // Dragging the scrollbar must not skip ahead.
  talkEl.addEventListener('click', e => {
    if (e.target !== logEl || e.offsetX < logEl.clientWidth) onContinue();
  });
  historyEl.addEventListener('mousedown', e => e.preventDefault()); // keep keys on the game
  historyEl.addEventListener('click', e => { e.stopPropagation(); toggleHistory(); });
  talkEl.addEventListener('wheel', e => e.stopPropagation()); // scroll the text, not the camera
}
