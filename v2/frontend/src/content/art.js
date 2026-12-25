// The drawings used in the articles, as data: ![alt](name) in an article shows ART[name]
// (components/ArticleArt.jsx). `cover` is a project card with one big number; `flow` is steps in order.
export const ART = {
  'mockvue-hero': {
    kind: 'cover', kicker: 'Full-stack AI assessment platform', title: 'MockVue',
    text: 'React 19 + FastAPI + TiDB Cloud + Groq Whisper and Llama 3.3 70B, with real-time gaze and eye-contact tracking by face-api.js.',
    tags: ['React 19', 'FastAPI', 'TiDB Cloud', 'Whisper AI', 'Llama 3.3 70B', 'face-api.js', 'Vercel'],
    stat: ['270+', 'Curated interview questions', '13 top companies and 5 core tech roles']
  },
  'mockvue-architecture': {
    kind: 'flow', title: 'MockVue end to end', note: 'Browser to cloud',
    steps: [
      ['Frontend recording', 'Camera + mic + face-api.js', 'Tracks gaze ratio and WPM live'],
      ['Whisper transcription', 'Groq Whisper API', 'Generates exact text and pauses'],
      ['Llama 70B grading', 'Rubric-based scorecard', 'Evaluates answer quality (40% max)'],
      ['TiDB Cloud database', 'Serverless MySQL', 'Stores session score (100 pts max)']
    ]
  }
}
