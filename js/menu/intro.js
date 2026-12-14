// The prologue and character creator: in the dark you remember your shape, then your name.

const PROLOGUE = ['It is dark. The kind of dark a room has after everyone has left it.',
                  'Threads are finding each other.', 'You remember a shape.'];

function createIntro(renderer) {
  const el = document.getElementById('intro');
  const stage = new THREE.Scene();
  stage.background = new THREE.Color(0x07080f);
  stage.add(new THREE.HemisphereLight(0xaebcff, 0x2a1f38, 0.8));
  const lamp = new THREE.DirectionalLight(0xffe9c8, 0.6);
  lamp.position.set(2, 3, 4);
  stage.add(lamp);
  const eye = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  eye.position.set(0, 1.35, 5.2);

  let step, choice, figure, done, turn = 0;

  const make = (tag, text = '', className = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  };
  const button = (text, onClick, chosen) => {
    const node = make('button', text, chosen ? 'chosen' : '');
    node.type = 'button';
    node.addEventListener('click', e => { e.stopPropagation(); onClick(); });
    return node;
  };

  function remake() {
    if (figure) { stage.remove(figure); disposePerson(figure); }
    figure = makeHero(choice);
    stage.add(figure);
  }
  const pick = (key, value) => { choice[key] = value; remake(); showCreator(); };

  function row(label, key, values, render) {
    const line = make('div', '', 'row');
    line.append(make('span', label), ...values.map((value, i) => {
      const [id, text, color] = render(value, i);
      const node = button(text, () => pick(key, id), choice[key] === id);
      if (color !== undefined) {
        node.classList.add('swatch');
        node.style.background = cssColor(color);
        node.setAttribute('aria-label', `${label} ${i + 1}`);
      }
      return node;
    }));
    return line;
  }
  const names = (item, i) => [i, item.name];
  const swatches = (color, i) => [i, '', color];

  function showCreator() {
    const colors = PEOPLES[choice.people], echoed = choice.people === 'echoed';
    const panel = make('div', '', 'panel');
    panel.append(
      row('People', 'people', Object.keys(PEOPLES), id => [id, PEOPLES[id].name]),
      ...(echoed ? [row('In life', 'life', Object.keys(PEOPLES).filter(id => id !== 'echoed'), id => [id, PEOPLES[id].name])] : []),
      row('Gender', 'gender', Object.keys(GENDERS), id => [id, GENDERS[id].name]),
      row('Build', 'build', BUILDS, names),
      row(echoed ? 'Colour' : 'Skin', 'skin', colors.skins, swatches),
      row('Hair', 'hair', colors.hairs, swatches),
      row('Face', 'face', FACES, names),
      row('Light lines', 'light', LIGHT_COLORS, swatches),
      ...(echoed ? [] : [row('Work clothes', 'clothes', CLOTHES, swatches)]),
      button('This is me', showName),
    );
    el.replaceChildren(panel);
  }

  function showName() {
    step = 'name';
    const form = make('form', '', 'panel');
    const input = make('input');
    input.maxLength = 20;
    input.value = choice.name;
    input.setAttribute('aria-label', 'Your name');
    form.addEventListener('submit', e => {
      e.preventDefault();
      choice.name = input.value.trim();
      if (!choice.name) return;
      close();
      done(choice);
    });
    const back = button('Back', () => { choice.name = input.value; step = 'shape'; showCreator(); });
    form.append(make('p', 'You remember a name.'), input, make('button', 'Wake'), back);
    el.replaceChildren(form);
    input.focus();
  }

  function showLine() {
    el.replaceChildren(make('p', PROLOGUE[step], 'line'));
  }

  function advance() {
    if (typeof step !== 'number') return;
    step++;
    if (step < PROLOGUE.length) showLine();
    else {
      step = 'shape';
      remake();
      showCreator();
    }
  }

  function close() {
    step = null;
    el.replaceChildren();
    el.style.display = 'none';
    stage.remove(figure);
    disposePerson(figure);
    figure = null;
  }

  el.addEventListener('click', advance);

  return {
    get active() { return step !== null && step !== undefined; },
    open(onDone) {
      done = onDone;
      choice = { ...DEFAULT_CHARACTER };
      step = 0;
      el.style.display = 'flex';
      showLine();
    },
    press(code) {
      if (code === 'KeyE' || code === 'Enter' || code === 'Space') advance();
    },
    render(dt) {
      eye.aspect = innerWidth / innerHeight;
      // Keep the figure in the space left of the panel.
      eye.setViewOffset(innerWidth, innerHeight, innerWidth > 800 ? 210 : 0, 0, innerWidth, innerHeight);
      if (figure) figure.rotation.y = Math.sin(turn += dt * 0.5) * 0.9;
      renderer.render(stage, eye);
    },
  };
}
