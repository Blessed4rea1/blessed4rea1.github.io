// Decides what to build (if anything) from a few plain answers.
// Pure functions only, so every rule can be tested without a browser.

const clean = (s) => (s ?? '').trim();

// Rules run in order. The first match wins, so the cheapest honest answer comes first.
export const RULES = [
  {
    id: 'talk',
    when: (a) => !clean(a.decision),
    title: "Don't build anything yet",
    why: () => "Nobody has named the decision this is meant to help with. Without one, there's no way to tell whether the thing you build has worked.",
    next: () => 'Ask: "What decision are you finding difficult to make at the moment?" Then come back.',
  },
  {
    id: 'no-action',
    when: (a) => a.wouldAct === 'no',
    title: "You don't need this number",
    why: () => 'The answer would not change what anyone does. It might be interesting, but nothing depends on it.',
    next: () => 'Ask what would have to be true for you to act differently. Measure that instead.',
  },
  {
    id: 'no-owner',
    when: (a) => !clean(a.owner),
    title: 'Find an owner first',
    why: () => 'There is a decision, but nobody is down to make it. A number that belongs to everyone tends to get read by no one.',
    next: () => 'Agree one named person who will act on the answer.',
  },
  {
    id: 'collect',
    when: (a) => a.data === 'no',
    title: 'Collect it by hand first',
    why: () => "The data doesn't exist yet, so a dashboard would only be an empty frame.",
    next: (a) => `Have ${clean(a.owner)} fill in a shared spreadsheet for two weeks. If nobody keeps it up, you've saved yourself a build.`,
  },
  {
    id: 'analysis',
    when: (a) => a.frequency === 'once',
    title: 'Do a one-off analysis',
    why: () => 'This decision gets made once. A dashboard would be out of use the day after.',
    next: () => 'Answer it on one page: the question, the number, the recommendation.',
  },
  {
    id: 'alert',
    when: (a) => Boolean(clean(a.trigger)),
    title: 'Send an alert',
    why: () => 'You already know the point at which you would act. Nobody should have to watch a screen waiting for it.',
    next: (a) => `Message ${clean(a.owner)} when this happens: ${clean(a.trigger)}. Stay quiet the rest of the time.`,
  },
  {
    id: 'report',
    when: (a) => a.frequency === 'quarterly',
    title: 'Write a short report',
    why: () => 'A few times a year is too rare for a live view. People will have forgotten how to read it.',
    next: (a) => `Send ${clean(a.owner)} one page, a week before the decision is due.`,
  },
  {
    id: 'dashboard',
    when: () => true,
    title: 'Build a small dashboard',
    why: () => 'The decision is real, it has an owner, it comes round often, and it needs judgement. This is what dashboards are for.',
    next: (a) => `Start with one number on one screen. After two weeks, ask ${clean(a.owner)} which decision it changed.`,
  },
];

export function recommend(answers) {
  const rule = RULES.find((r) => r.when(answers));
  return {
    id: rule.id,
    title: rule.title,
    why: rule.why(answers),
    next: rule.next(answers),
    // Partial data doesn't change what to build, but it does change how far to trust it.
    caution: answers.data === 'partly' && !['talk', 'no-action', 'no-owner'].includes(rule.id)
      ? 'Some of the data is missing. Check the gaps before anyone relies on the answer.'
      : '',
  };
}

export function toText(answers, r = recommend(answers)) {
  return [
    `Request: ${clean(answers.request) || 'Not given'}`,
    `Decision: ${clean(answers.decision) || 'Not named yet'}`,
    `Owner: ${clean(answers.owner) || 'Not named yet'}`,
    '',
    `Recommendation: ${r.title}`,
    r.why,
    r.caution,
    `Next step: ${r.next}`,
  ].filter((line, i) => line !== '' || i === 3).join('\n');
}
