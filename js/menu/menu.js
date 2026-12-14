// The title screen and the pause menu (Esc): resume, save, load and settings.

// actions: blocked() says why saving is impossible, save(slot), load(data), newGame().
function createMenu(actions) {
  const el = document.getElementById('menu');
  let root = null; // 'title', 'pause' or null when closed
  let back = null; // where Esc goes from the page you are on

  const make = (tag, text = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const button = (text, onClick, disabled = false) => {
    const node = make('button', text);
    node.type = 'button';
    node.disabled = disabled;
    node.addEventListener('click', () => { node.blur(); onClick(); });
    return node;
  };

  function page(heading, parts, previous = null) {
    back = previous;
    const panel = make('div');
    panel.className = 'panel';
    pauseSound();
    panel.append(make('h1', heading), ...parts, ...(previous ? [button('Back', previous)] : []));
    el.replaceChildren(panel);
    el.style.display = 'flex';
  }

  function close() {
    root = back = null;
    el.style.display = 'none';
    el.replaceChildren();
    resumeSound();
  }

  const home = () => (root === 'title' ? title() : pause());
  const confirm = (question, yes, no) => page(question, [button('Yes', yes), button('No', no)]);
  const load = data => { close(); actions.load(data); };
  const newGame = () => { close(); actions.newGame(); };

  function title() {
    root = 'title';
    const saves = [AUTO_SLOT, ...SAVE_SLOTS].map(readSlot).filter(Boolean).sort((a, b) => b.saved - a.saved);
    page('Filament', [
      button('Continue', () => load(saves[0]), !saves.length),
      button('Load', loadPage, !saves.length),
      button('New game', newGame),
      button('Settings', settingsPage),
    ]);
  }

  function pause() {
    root = 'pause';
    const reason = actions.blocked();
    page('Paused', [
      button('Resume', close),
      button('Save', savePage, !!reason),
      ...(reason ? [make('small', reason)] : []),
      button('Load', loadPage),
      button('Settings', settingsPage),
      button('New game', () => confirm('Start a new game? Unsaved progress is lost.', newGame, pause)),
    ]);
  }

  function describe(name, data) {
    if (!data) return `${name} · empty`;
    const minutes = Math.floor(data.played / 60);
    const when = new Date(data.saved).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    return `${name} · ${data.character.name} · ${data.place} · ${minutes} min · ${when}`;
  }

  function savePage(message = '') {
    const slots = SAVE_SLOTS.map(slot => {
      const data = readSlot(slot);
      const write = () => savePage(actions.save(slot) ? 'Saved.' : 'The browser would not store it.');
      return button(describe(`Slot ${slot}`, data), () => (data ? confirm('Overwrite this save?', write, savePage) : write()));
    });
    page('Save', [...slots, make('small', message)], home);
  }

  function loadPage() {
    const slots = [AUTO_SLOT, ...SAVE_SLOTS].map(slot => {
      const data = readSlot(slot);
      const ask = () => (root === 'title' ? load(data) : confirm('Load it? Unsaved progress is lost.', () => load(data), loadPage));
      return button(describe(slot === AUTO_SLOT ? 'Autosave' : `Slot ${slot}`, data), ask, !data);
    });
    page('Load', slots, home);
  }

  function slider(label, key, min, max) {
    const row = make('label', label);
    const input = make('input');
    Object.assign(input, { type: 'range', min, max, step: 0.1, value: settings[key] });
    input.addEventListener('input', () => { settings[key] = Number(input.value); saveSettings(); });
    row.append(input);
    return row;
  }

  function settingsPage() {
    page('Settings', [
      slider('Sound volume', 'volume', 0, 2),
      slider('Camera speed', 'look', 0.3, 2),
      make('small', document.getElementById('help').textContent),
    ], home);
  }

  return {
    get open() { return !!root; },
    title,
    escape() {
      if (back) back();
      else if (root === 'pause') close();
      else if (!root) pause();
    },
  };
}
