// Plays a conversation: a list of lines and choices, one step at a time.

function createTalk(story, onStep, onAnswer, onEnd) {
  let queue = [], options = null, active = false;

  function next() {
    const step = queue.shift();
    if (!step) {
      active = false;
      options = null;
      onEnd();
      return;
    }
    options = step.options || null;
    onStep(step);
  }

  return {
    get active() { return active; },
    start(steps) {
      queue = [...steps];
      active = true;
      next();
    },
    advance() {
      if (active && !options) next();
    },
    choose(index) {
      const option = options?.[index];
      if (!option) return;
      onAnswer(option.text);
      option.effect?.(story);
      // A question returns to the same list, without itself.
      const again = option.back ? [{ options: options.filter(o => o !== option) }] : [];
      queue = [...(option.then || []), ...again, ...queue];
      next();
    },
  };
}
