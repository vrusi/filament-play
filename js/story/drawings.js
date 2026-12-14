// Scene 5: the drawings in the old pod.

const PELL_DRAWINGS = [
  tell('drawing_00', 'An empty petal pod, older than the rest. Faded drawings cover the inside of the petals.'),
  pell('drawing_01', "Come and look at this. That's your spiral. Same turn. See how it doubles back before it branches? Beacons don't grow like that. Yours does."),
  { options: [
    { id: 'drawing_01a', text: 'Who drew this?', then: [
      pell('drawing_02', "The pod's older than the Quiet. Lightweavers used to come through here, before. They stayed in the old pods. My grandmother said they never slept, just sat up all night talking about how to fix everything.")] },
    { id: 'drawing_01b', text: 'Coincidence.', then: [
      pell('drawing_03', "Sure. Ember says a coincidence is just a pattern that hasn't introduced itself yet.")] },
    { id: 'drawing_01c', text: 'Touch the drawing.', then: [
      tell('drawing_04', 'The drawing is warm under your fingers. Nothing else happens.'),
      pell('drawing_05', '...Well?'),
      { options: [
        { id: 'drawing_05a', text: 'Nothing.' },
        { id: 'drawing_05b', text: "It's warm." },
      ] },
      pell('drawing_06', 'Lightweaver drawings do that to people. They look like they should mean something.')] },
  ] },
];
