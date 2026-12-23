/**
 * Starters for a new sequence: one click fills in the name, description and steps; everything stays editable.
 * The wording makes no promises and names no rates, load counts or results. It uses only merge fields every carrier
 * and user has ({{company}}, {{first_name}}, {{my_name}}); the email signature is added when an email is sent.
 * A starter turns nothing on: emails still need a connected mailbox, and calls and texts are started by the user.
 */
const call = (dayOffset, instructions) => ({ dayOffset, type: 'call', instructions });
const task = (dayOffset, instructions) => ({ dayOffset, type: 'task', instructions });
const text = (dayOffset, body) => ({ dayOffset, type: 'text', body });
const email = (dayOffset, subject, body) => ({ dayOffset, type: 'email', subject, body });

export const SEQUENCE_STARTERS = [
  {
    key: 'new_mc',
    title: 'New MC launch',
    why: 'For carriers whose MC is one to four months old. Many brokers will not work with them yet, so the first weeks are the hardest.',
    pairsWith: 'Pairs with the New MC launch lead playbook',
    name: 'New MC launch',
    description: 'First contact for carriers with a new MC number: two calls, two emails and a text over nine days.',
    steps: [
      call(0, 'Intro call. Ask what equipment they run, which lanes they want and who books their loads today.'),
      email(0, 'Dispatch help for {{company}}',
        'Hi {{first_name}},\n\nI just tried you by phone. I saw that {{company}} has a new MC number, and I work with carriers in their first months.\n\nI find loads, talk to the brokers and handle the paperwork, so you can stay on the road. I know some brokers ask for more time on the authority, so I look for the ones that work with new carriers.\n\nDo you have 10 minutes this week for a call?\n'),
      text(1, 'Hi {{first_name}}, {{my_name}} here. I dispatch for new carriers like {{company}}. Open to a quick call this week?'),
      call(3, 'Second call. Mention the email. Ask what has been hardest since the MC went active.'),
      email(5, 'What I would need from {{company}} to start',
        'Hi {{first_name}},\n\nIf you want to try working with a dispatcher, this is what I ask for to get started:\n\n- Your MC authority letter\n- Your W-9\n- Your certificate of insurance\n- The lanes and equipment you want to run\n\nYou approve every load before I book it. Reply here or call me and we can go through it.\n'),
      task(8, 'Last follow-up: call or text once more. If there is no answer, set a follow-up for 30 days from now.'),
    ],
  },
  {
    key: 'broker_ready',
    title: 'Broker-ready follow-up',
    why: 'For carriers three to six months in. More brokers will work with them now, and they have more freight to choose from.',
    pairsWith: 'Pairs with the Broker-ready 90–180 days lead playbook',
    name: 'Broker-ready follow-up',
    description: 'For carriers three to six months after their MC went active: two calls, two emails and a text over ten days.',
    steps: [
      call(0, 'Intro call. Ask which brokers they work with now, which lanes pay best for them and what takes most of their time.'),
      email(0, 'More freight to choose from for {{company}}',
        'Hi {{first_name}},\n\nI just tried you by phone. {{company}} has had its MC for a few months now, and more brokers work with a carrier at that point.\n\nI am a dispatcher. I search the load boards, call the brokers, negotiate and send the paperwork. You pick the loads you want.\n\nCan we talk for 10 minutes this week?\n'),
      call(2, 'Second call. Ask how many hours a week they spend finding loads and on paperwork.'),
      text(4, 'Hi {{first_name}}, {{my_name}} here. I sent you an email about dispatching for {{company}}. Is this a good number to reach you?'),
      email(7, 'How I work with {{company}}',
        'Hi {{first_name}},\n\nA short note on how I work, in case it helps:\n\n- You tell me your lanes, equipment and the lowest rate you accept.\n- I bring you loads that fit and you say yes or no to each one.\n- I handle the rate confirmation, check calls and paperwork.\n\nIf that sounds useful, reply here or call me.\n'),
      task(9, 'Last follow-up: one more call. If there is no answer, set a follow-up for next month.'),
    ],
  },
  {
    key: 'owner_operator',
    title: 'Owner-operator cold outreach',
    why: 'For one to three truck carriers where the owner drives and books the loads between runs.',
    pairsWith: 'Pairs with the Owner-operators by equipment lead playbook',
    name: 'Owner-operator outreach',
    description: 'Cold outreach to owner-operators: two calls, an email, a text and a last follow-up over seven days.',
    steps: [
      call(0, 'Intro call. Confirm equipment and lanes, and ask whether they have a dispatcher today.'),
      email(0, 'Dispatch services for {{company}}',
        'Hi {{first_name}},\n\nI just tried you by phone. I am a dispatcher for owner-operators and small fleets.\n\nI find the loads, negotiate with the brokers and handle the paperwork while you drive. You approve every load.\n\nWould a 10-minute call this week work?\n'),
      text(1, 'Hi {{first_name}}, {{my_name}} here. I dispatch for small fleets like {{company}}. Open to a quick call this week?'),
      call(3, 'Second call. Mention the email and answer their questions about how dispatching works.'),
      task(6, 'Last follow-up: text or call. If there is no reply, set a follow-up for 30 days from now.'),
    ],
  },
  {
    key: 're_engage',
    title: 'Re-engage a quiet lead',
    why: 'For carriers you spoke to before who went quiet. Short, with long gaps, and easy to say no to.',
    pairsWith: 'For leads you already spoke to',
    name: 'Re-engage quiet leads',
    description: 'For carriers you spoke to before and have not heard from: an email, a call, a text and a closing email over two weeks.',
    steps: [
      email(0, 'Checking in, {{first_name}}',
        'Hi {{first_name}},\n\nWe spoke a while ago about dispatching for {{company}}. I wanted to check in and see how things are going.\n\nIf finding loads or the paperwork is taking too much of your time, I am glad to talk it through. If the timing is wrong, tell me and I will check back later.\n'),
      call(3, 'Check-in call. Ask what changed since you last spoke: trucks, lanes, or whoever books their loads.'),
      text(7, 'Hi {{first_name}}, {{my_name}} here. Still glad to help {{company}} with dispatching whenever the timing is right.'),
      email(13, 'Should I close your file?',
        'Hi {{first_name}},\n\nI have not heard back, so I will stop reaching out for now.\n\nIf you want help with dispatching later, reply to this email and I will pick it up from there.\n'),
    ],
  },
  {
    key: 'no_answer',
    title: 'After a call with no answer',
    why: 'For carriers you called once and did not reach. It tries other times of day and ends with an email.',
    pairsWith: 'For leads you called and did not reach',
    name: 'No answer follow-up',
    description: 'After a first call that was not answered: a text, three calls at different times of day and an email over eight days.',
    steps: [
      text(0, 'Hi {{first_name}}, {{my_name}} here. I just tried to call about dispatching for {{company}}. When is a good time to reach you?'),
      call(1, 'Call at a different time of day than the first try. Many drivers answer early in the morning or in the evening.'),
      email(2, 'Tried to reach you at {{company}}',
        'Hi {{first_name}},\n\nI called a couple of times and could not reach you, so I am writing here.\n\nI am a dispatcher: I find loads, negotiate with brokers and handle the paperwork for small carriers. If that would help {{company}}, tell me a good time to call, or call me back when you are parked.\n'),
      call(4, 'Third call. Leave a short voicemail with your name and number if nobody answers.'),
      task(7, 'Last try: one call or text. If there is still no answer, set a follow-up for next month.'),
    ],
  },
];

/** Steps of a starter in the shape the editor holds them (a fresh copy each time). */
export const starterSteps = (starter) => starter.steps.map((s) => ({
  dayOffset: s.dayOffset, type: s.type, instructions: s.instructions || '', subject: s.subject || '', body: s.body || '', templateId: '', aiMode: 'off', aiBrief: '',
}));

/** "6 steps over 9 days · 2 calls, 2 emails, 1 text, 1 task". */
export function starterSummary(starter) {
  const count = (type) => starter.steps.filter((s) => s.type === type).length;
  const parts = [['call', 'call'], ['email', 'email'], ['text', 'text'], ['task', 'task']]
    .map(([type, word]) => [count(type), word]).filter(([n]) => n > 0).map(([n, word]) => `${n} ${word}${n === 1 ? '' : 's'}`);
  const days = Math.max(...starter.steps.map((s) => s.dayOffset)) + 1;
  return `${starter.steps.length} steps over ${days} days · ${parts.join(', ')}`;
}
