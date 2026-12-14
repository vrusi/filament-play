// Scene 8: Ysvi, at the twin of the Cold Ring.

const ysvi = (id, text, extra) => line('ysvi', id, text, extra);

// What Ysvi makes of you depends on the people you look like.
const YSVI_ORIGIN = {
  zirevi: ysvi('ysvi_zirevi', "One of ours, then. Strange that I don't... No. Your vowels. You talk like someone raised in a storm. Murren crews. Half of them are Ruvaa. That'll be it.", { note: 'listening, then a shrug' }),
  ruvaa: ysvi('ysvi_ruvaa', 'A Ruvaa crossing the Hush on a thread of light. The council will love that. Hate it. I meant hate it.'),
  ordro: ysvi('ysvi_ordro', "Ordro. You're a long way from any wall worth walking up."),
  menis: ysvi('ysvi_menis', "You'll find our water disappointingly flat."),
  echoed: ysvi('ysvi_echoed', "Echoed. And solid enough to walk through a gate. That's new.", { note: 'a long pause' }),
};

const ysviMeeting = people => [
  tell('ysvi_00', "A crystal terrace around the twin of the Cold Ring, the moon huge in the sky above it. A Zirevi woman stands alone with an instrument in her hand, watching you as if you were a result she can't make sense of. Behind her, a big Ruvaa in Zirevi clothing waits with arms folded."),
  ysvi('ysvi_01', "Sixty-one years and four months. That's how long we've kept this gate lit and listened at it for a single thread from that moon. And it arrives with a... tourist.", { note: 'a glance at Pell' }),
  pell('ysvi_02', 'Guide.'),
  ysvi('ysvi_03', 'Of course.'),
  ysvi('ysvi_04', "Ysvi Zarreze, of the Archive of the Third Refraction. I'd say welcome, but I haven't decided yet whether you're a miracle or a malfunction."),
  YSVI_ORIGIN[people],
  { options: [
    { id: 'ysvi_04a', text: "You've been listening for sixty years?", then: [
      ysvi('ysvi_05', "Some of us. Most stopped after the first decade. I'm told I'm very bad at stopping.", { note: 'a slight smile' })] },
    { id: 'ysvi_04b', text: 'The Vell say you abandoned them.', then: [
      ysvi('ysvi_06', 'Do they.', { note: 'still' }),
      ysvi('ysvi_07', 'We sent fourteen expeditions into the Hush. Nine came back. The other five are on a wall in the Archive, in a colour we stopped using.'),
      pell('ysvi_08', "...We didn't know.", { mood: 'dim' }),
      ysvi('ysvi_09', "No. You wouldn't have. That's the trouble with silence, isn't it? Everyone fills it with whatever they were already afraid of.")] },
    { id: 'ysvi_04c', text: 'Miracle. Definitely miracle.', then: [
      ysvi('ysvi_10', "The council will want a second opinion. They always do. It's the only thing they agree on.")] },
  ] },
  ysvi('ysvi_11', "Your thread. It doesn't read like a new one. It reads like it's been here before.", { note: 'raising the instrument toward you, then frowning' }),
  { options: [
    { id: 'ysvi_11a', text: 'What does that mean?' },
    { id: 'ysvi_11b', text: 'Is that bad?' },
    { id: 'ysvi_11c', text: 'Say nothing.' },
  ] },
  ysvi('ysvi_12', "It means you're either very interesting, or this instrument has spent sixty years in a drawer."),
  ysvi('ysvi_13', "I'll find out which. Come. The council will want to see you.", { note: 'turning' }),
  line('oss', 'ysvi_14', 'She means that as a welcome. You get used to it.', { note: 'falling in beside you as Ysvi walks ahead' }),
  tell('ysvi_15', 'End of the first version.'),
];
