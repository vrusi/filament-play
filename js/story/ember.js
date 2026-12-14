// Scene 3: meeting Ember, and the question after Brightfall.

const EMBER_MEETING = [
  tell('ember_meet_01', 'A settlement of petal pods, half lit. Vell gather at a distance. An older Vell with wings worn thin at the edges waits by the main beacon.'),
  ember('ember_meet_02', 'So. The beacon in the Quiet was you.'),
  ember('ember_meet_03', "When the Quiet came there were eleven settlements on this moon. For sixty years I've kept as many lit as the Filament would carry. Today that's six. You walk out of the dark and wake a dead beacon with your bare hands. Forgive me if I don't sing."),
  { options: [
    { id: 'ember_meet_03a', text: "I'm not here to take anything from you.", then: [
      ember('ember_meet_04', 'Everyone who has ever taken something from me said that first.')] },
    { id: 'ember_meet_03b', text: 'Eleven. What happened to the other five?', then: [
      ember('ember_meet_05', "What happens to anything you can't afford. Every year at the turning, I chose which threads to feed and which to let thin. Paleward was the last, nine years ago."),
      ember('ember_meet_06', "Pell's family lived in Paleward. Ask her about it. She'd love to tell you.", { note: 'a glance at Pell' }),
      pell('ember_meet_07', "Paleward was the last to go dark. We left with what we could carry. My family read Filament patterns for three generations. Now we sweep pollen off the light-bearers' steps.", { mood: 'hardViolet' }),
      ember('ember_meet_08', "And Paleward's people are alive to sweep. Six settlements lit is better than eleven half-lit and failing. I'd make the same choice again tomorrow."),
      pell('ember_meet_09', 'You say that like it should comfort me.', { mood: 'violet' }),
      ember('ember_meet_10', "It's not meant to comfort you. It's meant to be true.")] },
    { id: 'ember_meet_03c', text: "You sound like someone who's had to make hard choices.", then: [
      ember('ember_meet_11', "Hard choices. That's what people call them when they didn't have to make them.", { note: 'a dry flicker' })] },
    { id: 'ember_meet_03d', text: 'You could try being grateful.', then: [
      ember('ember_meet_12', 'Grateful is for people who know what something costs. Neither of us knows yet what you cost.')] },
  ] },
  ember('ember_meet_13', "Two settlements on the eastern ridge, Brightfall and Lowhum, are on threads so thin I can count the seasons they have left. If you can do to their beacons what you did in the Quiet, do it. Then we'll talk about what you are."),
  ember('ember_meet_14', "Both roads went into the Quiet years ago. Before that, the lightweavers reached Lowhum another way: east along the ridge, and down from above. There was a beacon up there once. If it's still standing, nobody has touched it in sixty years."),
  { options: [
    { id: 'ember_meet_14a', text: 'And in return? I need a way off this moon.' },
    { id: 'ember_meet_14b', text: "Your settlements aren't my problem. Getting off this moon is.", then: [
      ember('ember_meet_15', 'They are if you want to leave.')] },
  ] },
  ember('ember_meet_16', "There's one way off this moon that doesn't need a ship: the Cold Ring, in the highest flower. It's been dead sixty years. We've tried."),
  ember('ember_meet_17', "Light Brightfall and Lowhum, then come back to me, and I'll feed a thread up to it. What it does with the thread is your affair."),
  pell('ember_meet_18', "She's selling you a dead gate.", { note: 'to you', mood: 'dimViolet' }),
  ember('ember_meet_19', "I'm selling what I have. So is she.", { note: 'a glance at Pell' }),
];

const EMBER_DEBATE = [
  ember('ember_debate_01', "Let me give you a problem. Your beacon in Paleward is one light in the fog. Nobody can live on one light. To make Paleward a home again, I'd have to pull thread from Lowhum, and Lowhum goes dim for a season. Some of the old won't see the spring. Do you do it?"),
  { options: [
    { id: 'ember_debate_01a', text: 'Paleward has more people. Yes.', then: [
      ember('ember_debate_02', 'Good. Now you know what I am.'),
      ember('ember_debate_03', 'The difference is that I had to watch.', { note: 'a pause' })] },
    { id: 'ember_debate_01b', text: "No. You don't take from people who already have little.", then: [
      ember('ember_debate_04', "Then Paleward stays one light in the fog, and those people never go home. Doing nothing is a choice too. It's just one you get to feel clean about.")] },
    { id: 'ember_debate_01c', text: 'Would the people of Lowhum agree to it?', then: [
      ember('ember_debate_05', "I asked them once. They said no. Then they asked me why I'd asked, if I'd already decided. I hadn't. But I never asked anyone again.", { note: 'a long look' })] },
    { id: 'ember_debate_01d', text: 'Is this a hypothetical, Ember?', then: [
      ember('ember_debate_06', 'It was. For about thirty years.')] },
  ] },
];
