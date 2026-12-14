// Who stands where, and how they behave during and between conversations.

function createCast(scene, storm, crossing) {
  const actors = {
    pell: makeVell({ size: 0.92 }),
    ember: makeVell({ size: 1, rest: MOODS.gold, strength: 0.25, spread: 0.6, look: 'ember' }),
    dawn: makeVell({ size: 0.9, rest: MOODS.pale, strength: 0.15, spread: 0 }),
    ysvi: makeYsvi(),
    oss: makeOss(),
  };
  const grandmother = makeVell({ size: 0.85, rest: MOODS.pale, strength: 0.18, spread: 0, look: 'grey' });
  const watchers = Array.from({ length: 5 }, (_, i) => makeVell({ size: 0.82, strength: 0.2, spread: 0.3, look: i % 2 ? 'ember' : 'pell' }));
  const everyone = [...Object.values(actors), grandmother, ...watchers];
  scene.add(...everyone.map(v => v.group));

  let story, world, talk, speaker, subject, flashing, stage;
  const flights = createFlights();
  let you = { x: 0, z: 0 }; // where the player is

  const stand = (vell, x, z) =>
    vell.group.position.set(x, Math.max(world.heightAt(x, z), WATER_Y), z);
  const face = (vell, to) => { vell.group.rotation.y = Math.atan2(to.x - vell.group.position.x, to.z - vell.group.position.z); };
  const distance = (vell, to) => Math.hypot(to.x - vell.group.position.x, to.z - vell.group.position.z);
  const beacon = key => world.beacons.find(b => b.key === key);

  // The way the camera looks, and to its right. Arrivals happen out there, in view.
  const ahead = () => ({ x: -Math.sin(view.yaw), z: -Math.cos(view.yaw) });
  const aside = f => ({ x: -f.z, z: f.x });
  const ground = (x, z) => new THREE.Vector3(x, Math.max(world.heightAt(x, z), WATER_Y), z);

  // Onlookers fly in and settle in an arc beyond `at`, facing it.
  function gather(at) {
    const centre = { x: at.x, z: at.z }, f = ahead();
    watchers.forEach((w, i) => {
      const a = Math.atan2(f.x, f.z) + (i - 2) * 0.55;
      const spot = ground(centre.x + Math.sin(a) * 7.5, centre.z + Math.cos(a) * 7.5);
      flights.arrive(w, () => spot, f, centre, 0.3 + i * 0.4);
    });
  }
  // When the talking is over they take off again, away from you.
  const dismiss = () => watchers.forEach((w, i) => flights.leave(w,
    { x: w.group.position.x - you.x, z: w.group.position.z - you.z }, i * 0.25));

  // The first time: Pell glides down ahead of you while the others settle further off.
  function welcome(at) {
    const f = ahead(), r = aside(f), spot = new THREE.Vector3();
    flights.arrive(actors.pell, () => spot.copy(ground(at.x + f.x * 2.6 + r.x * 1.8, at.z + f.z * 2.6 + r.z * 1.8)),
      f, at, 1);
    gather(at);
  }

  function onStep(step) {
    showStep(step);
    if (step.options) return;
    for (const [name, vell] of Object.entries(actors)) vell.setMood(name === step.who ? step.mood : null);
    if (step.dark) actors[step.dark].setMood('none');
    flashing = !!step.flash;
    if (step.who) {
      speaker = actors[step.who];
      if (!PLAIN_VOICES[step.who]) chime(step.mood, storm.active); // only the Vell hum
    }
  }
  function onEnd() {
    hidePanel();
    dismiss();
    flashing = false;
    for (const vell of Object.values(actors)) vell.setMood(null);
    story.following = story.metPell;
    subject = null;
  }

  function reset(next) {
    world = next;
    story = { trust: 0, following: false };
    talk = createTalk(story, onStep, recordAnswer, onEnd);
    talkLog.clear();
    stage.welcomed = false;
    onEnd();
    flights.clear();
    for (const w of watchers) w.group.visible = false;
    for (const name of ['pell', 'ysvi', 'oss']) actors[name].group.visible = false;
    const lamp = beacon('undergold');
    stand(actors.ember, lamp.x - 2, lamp.z + 1);
    stand(grandmother, GRANDMOTHER.x, GRANDMOTHER.z);
    face(grandmother, tileCenter(ANCHORS.paleward.x, ANCHORS.paleward.z));
    stand(actors.dawn, DAWN_SPOT.x, DAWN_SPOT.z);
    face(actors.dawn, tileCenter(ANCHORS.ridge.x, ANCHORS.ridge.z));
  }

  // `thing` is a place to look at instead of the speaker.
  function begin(steps, who, player, thing = null) {
    subject = thing && { ...thing, behind: true };
    if (who) {
      speaker = actors[who];
      face(speaker, player);
    }
    talk.start(steps);
  }

  // Ysvi waits on the terrace by the twin gate, with Oss behind her.
  function placeHosts(player) {
    for (const [name, spot] of Object.entries(crossing.terraceSpots())) {
      actors[name].group.position.copy(spot);
      actors[name].group.visible = true;
      face(actors[name], player);
    }
  }
  function arrive(player) {
    placeHosts(player);
    begin(ysviMeeting(character.people), 'ysvi', player);
  }

  // Put everyone where a saved story left them.
  function restore(saved, player) {
    Object.assign(story, saved);
    if (story.metPell) {
      actors.pell.group.visible = true;
      stand(actors.pell, player.x + 1.2, player.z + 1.2);
    }
    if (story.metYsvi) placeHosts(player);
  }

  // Pell flies a little behind your shoulder.
  function follow(dt, player, heading) {
    const x = player.x - Math.sin(heading) * 1.4 + Math.cos(heading) * 1.1;
    const z = player.z - Math.cos(heading) * 1.4 - Math.sin(heading) * 1.1;
    const at = actors.pell.group.position, k = Math.min(1, dt * 2.5);
    at.x += (x - at.x) * k;
    at.z += (z - at.z) * k;
    at.y += (Math.max(world.heightAt(at.x, at.z), WATER_Y) - at.y) * k;
    face(actors.pell, player);
  }

  // If Pell has fallen behind when talk starts, she comes up to you.
  function closeIn(dt, player) {
    const at = actors.pell.group.position, gap = distance(actors.pell, player);
    if (gap < 2.4) return;
    const k = Math.min(1, dt * 4) * (gap - 2.4) / gap;
    at.x += (player.x - at.x) * k;
    at.z += (player.z - at.z) * k;
    face(actors.pell, player);
  }

  function update(dt, time, player, heading) {
    you = player;
    flights.update(dt);
    if (talk.active && story.following) closeIn(dt, player);
    if (!talk.active) {
      if (story.following) follow(dt, player, heading);
      startScene(stage, player);
    }
    // Dawn sits out in the storm, and afterwards too if you left her there.
    actors.dawn.group.visible = story.dawn === 'stayed' || (storm.active && story.dawn !== 'returned');
    for (const vell of everyone) vell.animate(time);
    if (flashing) for (const w of watchers) w.setMood(Math.sin(time * 9) > 0 ? 'gold' : 'none');
    face(actors.ember, player);
  }

  // What the scene triggers need to see and do.
  stage = {
    actors, grandmother, storm, crossing, arrive, welcome, welcomed: false,
    flying: flights.flying,
    get story() { return story; },
    get world() { return world; },
    beacon, distance, stand, gather, begin,
  };

  return {
    reset, update, restore,
    get story() { return story; },
    offer: player => offerScene(stage, player),
    get talking() { return talk.active; },
    get speaker() { return talk.active ? subject || speaker.group.position : null; },
    advance: () => talk.advance(),
    choose: i => talk.choose(i),
  };
}
