// What makes each conversation start.

// What E would do right now, or null.
function offerScene({ story, actors, storm, world, beacon, distance, begin }, player) {
  if (storm.active) return null;
  const { skiff } = world;
  if (Math.hypot(player.x - skiff.x, player.z - skiff.z) < 3.6) {
    return { kind: 'skiff', prompt: '<b>E</b> · Look at the skiff', run: () => begin(SKIFF_LOG, null, player, skiff) };
  }
  if (!story.metEmber || story.debated || !beacon('brightfall').lit) return null;
  if (distance(actors.ember, player) > 4) return null;
  return { kind: 'talk', prompt: '<b>E</b> · Talk to Ember', run() { story.debated = true; begin(EMBER_DEBATE, 'ember', player); } };
}

// Scenes inside the storm. Nothing else starts until it has passed.
function stormScene({ story, actors, storm, distance, begin }, player) {
  if (storm.partingDue) {
    storm.partingDue = false;
    begin(PELL_PARTING, 'pell', player);
  } else if (!story.metDawn && distance(actors.dawn, player) < 4.5) {
    story.metDawn = true;
    begin(DAWN_SCENE, 'pell', player);
  }
}

// The Cold Ring: it opens to you after Pell's scene, Pell watches it wake, Ysvi waits beyond.
function gateScene({ story, crossing, arrive, begin }, player) {
  crossing.open();
  if (crossing.phase === 'open' && !story.sawGate) {
    story.sawGate = true;
    begin(PELL_GATE, 'pell', player);
  } else if (crossing.phase === 'arrived' && !story.metYsvi) {
    story.metYsvi = true;
    arrive(player);
  }
}

// Scenes that start by themselves.
function startScene(stage, player) {
  const { story, world, actors, grandmother, storm, beacon, distance, stand, gather, begin, welcome, flying } = stage;
  if (storm.active) return stormScene(stage, player);
  if (story.flower) return gateScene(stage, player);

  const near = (place, metres) => Math.hypot(player.x - place.x, player.z - place.z) < metres;
  const oneLit = beacon('brightfall').lit || beacon('lowhum').lit;
  if (!story.metPell) {
    // Once the beacon is lit they fly in, and the talking starts when Pell has landed.
    if (!beacon('paleward').lit) return;
    if (!stage.welcomed) {
      stage.welcomed = true;
      welcome(player);
    } else if (!flying(actors.pell)) {
      story.metPell = true;
      begin(PELL_INTRO, 'pell', player);
    }
  } else if (!story.marks && story.following && world.marks.seen) {
    story.marks = true;
    begin(PELL_MARKS, 'pell', player);
  } else if (!story.walked && !story.metEmber && distance(grandmother, player) < 7) {
    story.walked = true;
    begin(PELL_GRANDMOTHER, 'pell', player);
  } else if (!story.metEmber && distance(actors.ember, player) < 5) {
    story.metEmber = true;
    gather(beacon('undergold'));
    begin(EMBER_MEETING, 'ember', player);
  } else if (story.metEmber && !storm.happened && oneLit &&
             near(tileCenter(ANCHORS.ridge.x, ANCHORS.ridge.z), STORM.trigger)) {
    storm.begin(world, player);
    begin(PELL_STORM, 'pell', player);
  } else if (story.metEmber && !story.choice && !story.reminded && beacon('brightfall').lit && beacon('lowhum').lit) {
    story.reminded = true;
    begin(PELL_BOTH_LIT, 'pell', player);
  } else if (story.metEmber && !story.choice && !story.ringEarly && near(tileCenter(ANCHORS.flower.x, ANCHORS.flower.z), 10)) {
    story.ringEarly = true;
    begin(PELL_RING_EARLY, 'pell', player);
  } else if (!story.drawings && beacon('lowhum').lit && near(OLD_POD, 6) && player.z < OLD_POD.z - 1.5) {
    story.drawings = true;
    stand(actors.pell, OLD_POD.x + 1.6, OLD_POD.z - 2.2);
    begin(PELL_DRAWINGS, 'pell', player, OLD_POD);
  } else if (story.metEmber && !story.choice && distance(actors.ember, player) < 5 &&
             beacon('brightfall').lit && beacon('lowhum').lit) {
    gather(beacon('undergold'));
    begin(EMBER_CHOICE, 'ember', player);
  } else if (story.choice && !story.flower && near(tileCenter(ANCHORS.flower.x, ANCHORS.flower.z), 10)) {
    story.flower = true;
    begin(PELL_FLOWER, 'pell', player);
  }
}
