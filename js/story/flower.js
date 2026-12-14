// Scene 7: the highest flower and the Cold Ring.

// At the ring before Ember has had her answer.
const PELL_RING_EARLY = [
  pell('ring_early_01', "Dead, like Ember said. She won't feed it until you've done your side and gone back to her.", { note: 'looking up at the ring', mood: 'dim' }),
];

const PELL_FLOWER = [
  tell('flower_00', 'The tallest bloom on the moon. At its heart, half wrapped in petals, stands the Cold Ring: a grey crystal gate, dead since before Pell was born. The Zirevi planet fills the sky, with crystal cities glittering on its night side.'),
  pell('flower_00b', "The Zirevi built a door to us, and when the Quiet came they shut it. That's the story, anyway."),
  pell('flower_01', "If you do this, they can reach us. Sixty years of stories about the Zirevi, and now we find out which ones are true."),
  { options: [
    { id: 'flower_01a', text: 'What if none of them are?', then: [
      pell('flower_02', "Then we spent sixty years hating people who didn't deserve it."),
      pell('flower_03', "Somehow that's worse than them being awful.", { note: 'a pause' })] },
    { id: 'flower_01b', text: 'What stories?', then: [
      pell('flower_04', "That they hoard light. That they watched us go dark and didn't lift a finger. That they think anyone without crystal in their bones is a kind of furniture."),
      pell('flower_05', "That last one is my grandmother's. She met one, once.", { mood: 'dim' })] },
    { id: 'flower_01c', text: "You don't have to come.", then: [
      pell('flower_06', "I'm coming. My family read these threads for three generations. If someone's going to see what's at the other end, it should be one of us.")] },
  ] },
  pell('flower_07', 'Would you rather know something disappointing, or keep believing something good that might not be true?'),
  { options: [
    { id: 'flower_07a', text: "I'd rather know.", then: [
      pell('flower_08', "Everyone says that. I'm not sure everyone means it.")] },
    { id: 'flower_07b', text: 'Depends what it costs to know.', effect: trust(1), then: [
      pell('flower_09', "Honest. Most people pretend there's no price.", { mood: 'violet' })] },
    { id: 'flower_07c', text: "Do you think there's a right answer?", then: [
      pell('flower_10', "I think there's a right answer for each person, and they never get to find out whether they picked it.")] },
  ] },
];

const PELL_GATE = [
  pell('gate_01', "It's beautiful.", { note: 'watching it wake' }),
  pell('gate_02', "I hate that it's this easy for you.", { note: 'a pause' }),
  pell('gate_03', "Sixty years, and nobody's crossed this.", { note: 'at the edge of the light' }),
  pell('gate_04', 'You first.', { note: 'a pause' }),
];
