// Scene 6: who gets to light beacons from now on.

const emberChoice = (choice, change) => s => { s.choice = choice; s.trust += change; };

// Both cold beacons are lit: time to go back.
const PELL_BOTH_LIT = [
  pell('both_lit_01', "That's both. Now we go back and find out whether Ember keeps her word."),
];

const EMBER_CHOICE = [
  tell('ember_choice_01', 'Both beacons are lit. Vell crowd around the main beacon, some reaching for it. Ember and the light-bearers stand in front of it.'),
  ember('ember_choice_02', "You see what you've done. They all want to touch it now."),
  pell('ember_choice_03', "Because it works when someone does. That's what they've just seen."),
  ember('ember_choice_04', 'Filament thins when you use it carelessly. The light-bearers exist because someone has to say no.'),
  pell('ember_choice_05', 'The light-bearers exist because they liked being the ones who say no.'),
  ember('ember_choice_06', "You can teach them, I suppose. Whatever you did. Or you can leave it with us, and we'll learn it properly and spend it carefully. Your call. You've made yourself important; that comes with this.", { note: 'to you' }),
  pell('ember_choice_07', "Or the pattern-readers could watch the threads. We'd know when they're thinning before anyone else would. That's what my family did, before."),
  ember('ember_choice_08', 'Of course.'),
  ember('ember_choice_09', "Ask her if she's choosing for the Vell or for her mother.", { note: 'to you' }),
  pell('ember_choice_10', 'Ask Ember the same question about the light-bearers.', { mood: 'hardViolet' }),
  { options: [
    { id: 'ember_choice_10a', text: 'Teach everyone. The light belongs to all the Vell.', effect: emberChoice('open', 1), then: [
      ember('ember_choice_11', "Then I hope you're as wise as you are lucky.", { mood: 'dim', note: 'very still' }),
      ember('ember_choice_12', "I'll be there when it goes wrong. Someone will have to be.", { note: 'turning away' }),
      pell('ember_choice_13', 'Thank you.', { mood: 'gold', note: 'held a moment longer than usual' }),
      pell('ember_choice_14', "She'll be waiting for us to fail. She'll be ready to help when we do, too. That's the annoying part.", { mood: 'dim' })] },
    { id: 'ember_choice_10b', text: "It stays with the light-bearers. Ember's kept you alive this long.", effect: emberChoice('order', -1), then: [
      ember('ember_choice_15', "I didn't expect that.", { note: 'a long look' }),
      ember('ember_choice_16', "Thank you. I'll remember it.", { note: 'a pause' }),
      tell('ember_choice_17', "Pell's light goes out entirely for a moment.", { dark: 'pell' }),
      pell('ember_choice_18', 'Paleward has a light again. And they still decide who gets to live by it.', { mood: 'dimViolet' }),
      { options: [
        { id: 'ember_choice_18a', text: "They'll decide better with eight." },
        { id: 'ember_choice_18b', text: "I'm sorry, Pell." },
        { id: 'ember_choice_18c', text: "It wasn't about your family.", then: [
          pell('ember_choice_19', "Everything is about someone's family."),
          pell('ember_choice_20', "I'm still coming with you. Don't read anything into that.", { note: 'a pause' })] },
      ] }] },
    { id: 'ember_choice_10c', text: 'Both. The light-bearers wake beacons, the pattern-readers watch the threads, and neither answers to the other.', effect: emberChoice('balance', 1), then: [
      ember('ember_choice_21', 'Two councils, then. Twice the arguments.', { note: 'dry' }),
      pell('ember_choice_22', 'Twice the people paying attention.'),
      ember('ember_choice_23', "We'll see."),
      ember('ember_choice_24', "This only works while you're watching. You know that.", { note: 'to you' }),
      { options: [
        { id: 'ember_choice_24a', text: "Then don't make me come back to check." },
        { id: 'ember_choice_24b', text: 'It only works if you both want it to.' },
      ] },
      ember('ember_choice_25', "Spoken like someone who's never sat on a council.", { note: 'a faint flicker, almost amused' })] },
    // Questions that can be asked first. Each comes back to the choice.
    { id: 'ember_choice_10d', text: 'Ember, what happens if everyone can light beacons?', back: true, then: [
      ember('ember_choice_26', "For a season, everything glows. Then the threads thin and we're back to choosing who stays lit. Only this time nobody's in charge of the choosing, so it happens by accident. I've watched accidents. I prefer decisions.")] },
    { id: 'ember_choice_10e', text: "Pell, and if Ember's right about the thinning?", back: true, then: [
      pell('ember_choice_27', "Then we watch for it. We're not children."),
      pell('ember_choice_28', "Ember's not wrong that it could happen. She's wrong that only she can be trusted to stop it.", { note: 'a pause' })] },
    { id: 'ember_choice_10f', text: 'Both of you. Has anyone asked the Vell what they want?', back: true, then: [
      ember('ember_choice_29', "They want light. Everyone wants light. That isn't a policy."),
      pell('ember_choice_30', "For once she's right. Wanting isn't a plan.")] },
  ] },
  ember('ember_choice_31', "The thread's going up to the Ring. That was the bargain."),
];
