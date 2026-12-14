// Scene 4: the storm, and Dawn-over-Water inside it.

const dawn = (id, text, extra) => line('dawn', id, text, extra);

const PELL_STORM = [
  pell('storm_01', "Stay close to the light. If the colours go, don't follow anything that looks like a path. The Quiet makes paths. They don't go anywhere."),
];

const PELL_PARTING = [
  pell('storm_02', '...Did it just go around us?'),
  { options: [
    { id: 'storm_02a', text: 'Lucky.' },
    { id: 'storm_02b', text: "I don't know." },
    { id: 'storm_02c', text: "Maybe it doesn't like me." },
  ] },
  pell('storm_03', "Storms don't like or dislike. They're weather."),
  pell('storm_04', 'Mostly.', { note: 'a pause' }),
];

const dawnStays = [
  pell('dawn_stayed_01', 'You just left her there.'),
  { options: [
    { id: 'dawn_stayed_01a', text: 'It was her choice.' },
    { id: 'dawn_stayed_01b', text: "I didn't have the right to drag her out." },
    { id: 'dawn_stayed_01c', text: "I know. I'm not sure it was right." },
  ] },
  pell('dawn_stayed_02', 'Maybe.'),
  pell('dawn_stayed_03', 'It just seems like a choice the Quiet made for her and let her think was hers.', { mood: 'violet' }),
];
const dawnReturns = [
  pell('dawn_back_01', "She'll hate you for a week. Then she'll bring you food. That's how it works with us."),
];

const leaveDawn = id => ({ id, text: 'Leave her.', effect: s => { s.dawn = 'stayed'; }, then: dawnStays });
const bringDawn = (id, text, trustGained) => ({
  id, text, effect: s => { s.dawn = 'returned'; s.trust += trustGained; }, then: dawnReturns,
});

const DAWN_SCENE = [
  tell('dawn_00', 'A Vell sits quietly in the fog with folded wings, their glow nearly gone, looking peaceful.'),
  pell('dawn_01', "That's Dawn-over-Water. She went out three days ago. Her family thought..."),
  dawn('dawn_02', "You can stop worrying. It doesn't hurt. Nothing hurts here."),
  dawn('dawn_03', "Nobody needs anything from me here. Do you know how long it's been since nobody needed anything from me?", { note: 'a slow, faint glow' }),
  { options: [
    { id: 'dawn_03a', text: "Your family's looking for you.", then: [
      dawn('dawn_04', "I know. I could hear them for the first day. That's why I came further in."),
      { options: [
        bringDawn('dawn_04a', "They haven't stopped. Get up.", 0),
        leaveDawn('dawn_04b'),
      ] }] },
    // A question comes back to the other answers.
    { id: 'dawn_03b', text: "Is it peace if you can't feel anything?", back: true, then: [
      dawn('dawn_05', "You sound like someone who's never been tired enough to find out.", { note: 'a flicker' })] },
    { id: 'dawn_03c', text: "Stay, if that's what you want. It's your choice.", effect: s => { s.dawn = 'stayed'; }, then: [
      dawn('dawn_06', "Thank you. Nobody's said that.", { mood: 'gold', note: 'grateful' }),
      ...dawnStays] },
    { id: 'dawn_03d', text: 'Come back. You can rest at home too. Just differently.', then: [
      dawn('dawn_07', 'Home is where everyone needs me to be all right.'),
      dawn('dawn_08', '...Differently how?', { note: 'a pause' }),
      { options: [
        bringDawn('dawn_08a', 'Nobody has to hear that you are all right. Not yet.', 1),
        leaveDawn('dawn_08b'),
      ] }] },
    leaveDawn('dawn_03e'),
  ] },
];
