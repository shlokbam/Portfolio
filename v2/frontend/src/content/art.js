// The drawings used in the articles, as data: ![alt](name) in an article shows ART[name]
// (components/ArticleArt.jsx). `flow` is steps in order, `numbers` is results, `video` and `image` are files.
export const ART = {
  'mockvue-architecture': {
    kind: 'flow', title: 'MockVue end to end', note: 'Browser to cloud',
    steps: [
      ['Frontend recording', 'Camera + mic + face-api.js', 'Tracks gaze ratio and WPM live'],
      ['Whisper transcription', 'Groq Whisper API', 'Generates exact text and pauses'],
      ['Llama 70B grading', 'Rubric-based scorecard', 'Evaluates answer quality (40% max)'],
      ['TiDB Cloud database', 'Serverless MySQL', 'Stores session score (100 pts max)']
    ]
  },
  'datalens-flow': {
    kind: 'flow', title: 'How DataLens answers', note: 'CSV to PDF',
    steps: [
      ['CSV upload', 'User uploads a CSV', 'Stored locally and validated'],
      ['Pandas summary', 'Shrunk to compact text', 'Extracts stats, columns and samples'],
      ['Groq Llama 70B', 'Writes the insight', '3 separate API calls'],
      ['Chart and PDF', 'Matplotlib + ReportLab', 'Draws charts and exports the PDF']
    ]
  },
  'mukhauta-demo': {
    kind: 'video', src: '/static/mukhauta/demo-voice.mp4', poster: '/static/mukhauta/demo-voice.webp', captions: '/static/mukhauta/demo-voice.vtt', width: 1920, height: 1080,
    note: 'A 49-second demo, with voice. Every detail in it is made up.'
  },
  'mukhauta-ask': { kind: 'image', src: '/static/mukhauta/ask.webp', width: 1380, height: 801, note: 'The question comes from the app, not from the AI.' },
  'mukhauta-dashboard': { kind: 'image', src: '/static/mukhauta/dashboard.webp', width: 1920, height: 1200, note: 'The dashboard. It runs on your own computer only.' },
  'mukhauta-flow': {
    kind: 'flow', title: 'From your message to the reply', note: 'Runs before and after the AI',
    steps: [
      ['Clean up', 'Make messy text readable', 'Hindi digits, spelled-out numbers and odd spacing become plain text'],
      ['Find', 'Spot the private details', 'Patterns and check digits catch ID numbers; language models on your own machine catch names'],
      ['Mask', 'Swap them for labels', 'The AI reads <PAN_1>, never the real number'],
      ['Check the tool', 'Real value, label, or ask', 'Your rules decide what each tool may see and who may receive it']
    ]
  },
  'mukhauta-numbers': {
    kind: 'numbers', title: 'First run, on tests made by others', note: '24 December 2026',
    steps: [
      ['Hinglish', '90.3%', 'of private values hidden. Presidio: 77.9%'],
      ['Hindi and Indian English', '84.8%', 'of private values hidden. Presidio: 67.2%'],
      ['Look-alike numbers', '17.0%', 'hidden by mistake. Presidio: 82.1%'],
      ['Theft attacks', '36 of 155', 'values stolen in the first run; 16 after fixes']
    ]
  },
  'dailydiff-demo': {
    kind: 'video', src: '/static/dailydiff/demo-voice.mp4', poster: '/static/dailydiff/demo-voice.webp', captions: '/static/dailydiff/demo-voice.vtt', width: 1296, height: 900,
    note: 'A real recording of dailydiff.in, 91 seconds, with voice. It shows the earlier pipeline.'
  },
  'dailydiff-numbers': {
    kind: 'numbers', title: '21 December 2026', note: 'Earlier pipeline · 4 AI calls',
    steps: [
      ['Found', '53', 'headlines collected'],
      ['New', '42', 'left after removing repeats'],
      ['Useful', '10', 'worth reading in full, and all 10 passed the fact check'],
      ['Published', '5', 'stories on the site and in the email']
    ]
  },
  'dailydiff-flow': {
    kind: 'flow', title: 'Where work can be sent back', note: 'The team',
    steps: [
      ['Before writing', 'Too few good stories?', 'The Boss asks for the next best 10, and the Checker reads them'],
      ['While writing', 'A sentence without a quote?', 'Code removes it before anyone reads it'],
      ['After writing', 'A story with a problem?', 'The Boss chooses: one rewrite, a spare story, or drop it'],
      ['At the gate', 'Fewer than 3 stories?', 'Nothing is sent, and the next run tries again']
    ]
  }
}
