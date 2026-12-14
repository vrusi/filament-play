// Scene 2 and the walk. Words come from docs/dialogue-first-version.md.
// Every spoken line has an id, so voice can be attached later.

const line = (who, id, text, extra = {}) => ({ who, id, text, ...extra });
const pell = (id, text, extra) => line('pell', id, text, extra);
const ember = (id, text, extra) => line('ember', id, text, extra);
const tell = (id, text, extra) => line(null, id, text, extra); // no speaker

const PELL_INTRO = [
  tell('pell_intro_01', 'A Vell lands a few steps away. Wings folded tight, light low and steady. Others watch from the edge of the light. She comes no closer than she has to.'),
  pell('pell_intro_02', 'You lit that.'),
  tell('pell_intro_03', "It isn't a question."),
  pell('pell_intro_04', "That beacon's been dead for nine years.", { note: 'a pause' }),
  pell('pell_intro_05', 'Who are you?'),
  { options: [
    { id: 'pell_intro_05a', text: '{name}. Surveyor, House Eluumaaranosh. My skiff came down.', then: [
      pell('pell_intro_06', 'Surveying for a Murren house. They send people into the Quiet in that?', { note: 'looking past you at the wreck' })] },
    { id: 'pell_intro_05b', text: 'Someone who could use some help. My skiff came down out there.', then: [
      pell('pell_intro_07', "So I see. Most people who come down in the Quiet don't walk out of it.", { note: 'looking past you at the wreck' })] },
    { id: 'pell_intro_05c', text: 'Where am I?', then: [
      pell('pell_intro_08', "Paleward. What's left of it. My family lived three pods down from where you're standing.", { mood: 'calm' }),
      pell('pell_intro_09', "Nobody's lived here for nine years.", { mood: 'dimViolet' }),
      pell('pell_intro_10', 'You came down in that?', { note: 'looking past you at the wreck' })] },
    { id: 'pell_intro_05d', text: 'Say nothing.', then: [
      tell('pell_intro_11', 'She waits. You say nothing. She looks past you at the wreck.'),
      pell('pell_intro_12', 'Murren markings. A surveyor, then. Or you stole it.')] },
  ] },
  pell('pell_intro_13', "I've seen surveyors use beacons. I've never seen one wake a dead one."),
  { options: [
    { id: 'pell_intro_13a', text: "It's the job." },
    { id: 'pell_intro_13b', text: 'First time for everything.' },
    { id: 'pell_intro_13c', text: 'Neither have I.' },
  ] },
  pell('pell_intro_14', 'Murren grafts, I suppose. They never tell anyone what they put in their crews.', { note: 'a glance at the faint light under the skin of your hands' }),
  tell('pell_intro_15', 'Behind her, the watching Vell flash the same short pattern to one another, again and again.', { flash: true }),
  pell('pell_intro_16', 'See that? They’ve named you. “The one the light follows.”', { flash: true }),
  pell('pell_intro_17', 'We name things quickly. Keeping a name is harder.', { note: 'a pause' }),
  pell('pell_intro_18', 'You read us well. Spent time around Vell before?'),
  { options: [
    { id: 'pell_intro_18a', text: 'Surveyors get around.' },
    { id: 'pell_intro_18b', text: 'Some.' },
  ] },
  pell('pell_intro_19', 'Plenty of offworlders did, before the Quiet. Traders, scholars.'),
  pell('pell_intro_20', 'Not many since.', { mood: 'dim' }),
  pell('pell_intro_21', "I'm Pell. Ember will want to see you. Walk in with me and the light-bearers will let you speak first. Walk in alone and they'll have decided what you are before you open your mouth."),
  pell('pell_intro_21b', "Don't mistake it for kindness. Whoever walks you in will be standing next to you when Ember decides what you are. My family hasn't stood next to anything that mattered in nine years."),
  pell('pell_intro_21c', "That's the reason I'd give Ember, anyway.", { note: 'a pause', mood: 'pale' }),
  tell('pell_intro_22', 'Pell joins you.'),
];

// The first time the pattern-readers' marks show for you.
const PELL_MARKS = [
  pell('marks_01', "Pattern-readers' marks. It takes a reader years to learn to see those. You just walked up to one.", { mood: 'violet' }),
  { options: [
    { id: 'marks_01a', text: 'Murren grafts. They see more than eyes do.', then: [
      pell('marks_02', "That's what everyone says about Murren grafts.", { mood: 'dim' })] },
    { id: 'marks_01b', text: 'Where do they lead?', then: [
      pell('marks_03', 'Somewhere a reader wanted the next reader to go. My family left marks like these.')] },
  ] },
  pell('marks_04', 'They always lead somewhere.'),
];

const trust = amount => story => { story.trust += amount; };
const grandmother = answer => story => { story.grandmother = answer; };

const PELL_GRANDMOTHER = [
  pell('pell_walk_01', 'My grandmother. She forgets us a little more every season.', { note: "quietly, once you're past" }),
  pell('pell_walk_02', "She's kinder than she used to be. Softer. My mother says it isn't really her anymore.", { note: 'a pause' }),
  { options: [
    { id: 'pell_walk_02a', text: 'What do you think?' },
    { id: 'pell_walk_02b', text: "I'm sorry, Pell." },
    { id: 'pell_walk_02c', text: 'Say nothing.' },
  ] },
  pell('pell_walk_03', "I think I liked her better before. And I think she's happier now. I don't know which of those should count.", { mood: 'violet' }),
  { options: [
    { id: 'pell_walk_03a', text: "You don't have to choose. You can love both.", effect: grandmother('both') },
    { id: 'pell_walk_03b', text: "The one who's here is the one you have.", effect: s => { grandmother('here')(s); trust(1)(s); } },
    { id: 'pell_walk_03c', text: "Kinder isn't nothing. Maybe she's more herself now.", effect: grandmother('herself') },
  ] },
  pell('pell_walk_04', "Maybe. Don't tell my mother you said that.", { mood: 'pale' }),
];
