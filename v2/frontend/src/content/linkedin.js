// The LinkedIn series, shown on the Writing page (components/Series.jsx) and as the latest part on Home.
// To add a post: put one entry at the top of SERIES_POSTS (newest first). `arc` is the arc's number in ARCS;
// `url` is the post's link ("…" → Copy link to post). When an arc is finished or starts, update its `status`.
// Part of the site's content: the build publishes it in /portfolio.json.
export const SERIES = {
  name: 'Not What You Think',
  tag: '#NotWhatYouThink',
  about: 'Short posts on what people get wrong about AI, what is actually going on, and what it broke in my own builds.',
  follow: 'https://www.linkedin.com/in/shlokbam/recent-activity/all/'
}

// One arc: the series ran as 10 posts and is finished (3 Dec 2026).
export const ARCS = [
  { n: 1, name: 'What AI really does, versus what we assume', status: 'Complete · 10 posts' }
]

export const SERIES_POSTS = [
  {
    part: 10,
    arc: 1,
    date: '2026-12-03',
    topic: 'Genetic algorithms',
    title: 'When a search stops improving, shake it up',
    summary: 'A genetic algorithm seated 60 students with no training data. Most of the gain came in the first 50 generations: more variety beats running longer.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7534104133704966144/'
  },
  {
    part: 9,
    arc: 1,
    date: '2026-12-01',
    topic: 'Testing the steps',
    title: 'A clean final output can hide a broken step',
    summary: 'An end-to-end test let 0 of 6 bad items through, because my Skeptic agent was rejecting good ones too. Per-agent tests showed which step was weak.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7533379602531061760/'
  },
  {
    part: 8,
    arc: 1,
    date: '2026-11-26',
    topic: 'Test sets',
    title: 'A test set is a list of ways your AI could fail',
    summary: 'My Skeptic scored 64%; doing nothing would have scored 72%. Why DailyDiff’s 25 hand-picked cases, traps and a dumb baseline beat 1,000 random ones.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7531567792978878464/'
  },
  {
    part: 7,
    arc: 1,
    date: '2026-11-24',
    topic: 'LLM judges',
    title: 'An AI judge is a model, not a referee',
    summary: 'Shortening one prompt made my judge keep 4 of 7 items it should reject. Test a judge against answers you already know.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7530842922150227968/'
  },
  {
    part: 6,
    arc: 1,
    date: '2026-11-19',
    topic: 'Self-correction',
    title: 'An AI can’t grade its own homework',
    summary: 'Asking a model to double-check can turn right answers wrong. DailyDiff checks every claim against the source documentation instead.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7529031158727340032/'
  },
  {
    part: 5,
    arc: 1,
    date: '2026-11-17',
    topic: 'Explanations',
    title: 'Judge an AI by what it decides, not how it explains',
    summary: 'My Analyst agent made the wrong call and its explanation still scored 1.0. I grade decisions against my own answers.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7528305968464654337/'
  },
  {
    part: 4,
    arc: 1,
    date: '2026-11-05',
    topic: 'Model drift',
    title: 'My prompt didn’t change. The model did.',
    summary: 'A model my pipeline called disappeared from the API overnight. Pin model versions like you pin libraries, and test before you switch.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7523957298596286464/'
  },
  {
    part: 3,
    arc: 1,
    date: '2026-11-03',
    topic: 'Context windows',
    title: 'The context window is a ceiling, not a target',
    summary: 'A model with a 131,072-token window rejected my 10,411-token prompt: the rate limit hit first. Trimming, not a bigger model, fixed it.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7523232613835104256/'
  },
  {
    part: 2,
    arc: 1,
    date: '2026-10-29',
    topic: 'Temperature',
    title: 'Temperature 0 makes answers less random, not fixed',
    summary: 'Hosted APIs batch requests, so even temperature 0 can drift. Why my DailyDiff evals run three times and report ranges.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7521486557904580608/'
  },
  {
    part: 1,
    arc: 1,
    date: '2026-10-27',
    topic: 'Tokens',
    title: 'AI reads tokens, not words',
    summary: 'GPT-4o sees “strawberry” as three tokens, and one sentence costs 8 tokens in English but 27 in Hindi.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7520696039679471616/'
  }
]

// '2026-11-05' -> '5 Nov 2026' (fixed format, so prerendered pages don't change from day to day)
export function seriesDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + y
}
