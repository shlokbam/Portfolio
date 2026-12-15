import Layout from '../components/Layout'
import A from '../components/A'
import './Home.css'
import './Resume.css'

// The résumé as a plain web page, word for word the PDF (public/static/Resume/Shlok_Bam_Resume.pdf):
// same sections, wording, spelling and punctuation, nothing added. Real headings, lists and links, so
// search engines and applicant-tracking systems can read it; it prints as a clean page too.
// When the PDF changes, change this to match it exactly.
const PDF = '/static/Resume/Shlok_Bam_Resume.pdf'
const JOURNAL = 'https://journal-murex-three.vercel.app/journal/'

const EXPERIENCE = [
  {
    role: 'Associate AI Engineer', org: 'PharmaACE Innovations', when: 'January 2027 – Present',
    points: ['Healthcare data and agentic AI pipelines for pharma clients.']
  },
  {
    role: 'Intern', org: 'PharmaACE Innovations', when: 'June 2026 – December 2026',
    points: [
      'Engineered an NPI matching pilot (Python, Streamlit, Snowpark, rapidfuzz) for a Fortune 500 pharma client; auto-accepted 94% (163 of 174) of a real test batch and sent 11 records for review or rejection.',
      'Built two brand-specific NL-to-SQL agents end to end, covering workflow design, domain-config prompts on live PostgreSQL/Redshift databases.',
      'Designed and built Agent Builder (Python, FastAPI), now used by the team to generate NL-to-SQL agent prompts in under 40 minutes instead of weeks, at ~85% accuracy vs 87% for hand-written prompts.'
    ]
  }
]

const LEADERSHIP = [
  {
    role: 'Chairperson', org: 'Information Technology Student’s Association (ITSA), VIT Pune', when: 'July 2025 – June 2026',
    points: ['Led a 50+ member student team as Chairperson; organized a department-wide AI workshop (500+ attendees), mock GD/PIs and an INR 1 lakh-budget event; built a QR attendance system used at an event with 750+ attendees.']
  }
]

const PROJECTS = [
  {
    name: 'Enterprise Workforce Training Platform',
    links: [['Project Completion Letter', 'https://drive.google.com/file/d/1zk8QMcyoz0oRE8DoGNU6u3xcyiPSbhfa/view?usp=sharing'], ['GitHub', 'https://github.com/shlokbam/lms'], ['Blog', JOURNAL + 'i-built-an-enterprise-lms-with-local-cloud-devops-from-scratch-here-s-everything-that-went-wrong']],
    points: [
      'Developed a cross-platform LMS with role-based dashboards for trainers and trainees (module creation, scheduling, assessments, progress tracking), delivered as a containerized React web app (Docker Compose).',
      'Provisioned cloud storage with Terraform, secured routes with JWT/bcrypt, added server-side PDF/video watermarking per trainee, and configured a Jenkins CI/CD pipeline.'
    ],
    tech: 'Python, FastAPI, SQLAlchemy, MySQL, ReactJS, React Native, Docker, Terraform, AWS S3, Jenkins'
  },
  {
    name: 'DailyDiff: Autonomous Multi-Agent Tech Curation Platform',
    links: [['Live Link', 'https://www.dailydiff.in/'], ['GitHub', 'https://github.com/shlokbam/DailyDiff'], ['Blog', JOURNAL + 'i-built-dailydiff-an-autonomous-multi-agent-tech-research-editorial-team']],
    points: [
      'Built DailyDiff (dailydiff.in), a live LangGraph pipeline over 7 sources that emails a fact-checked brief 3x/week (185 briefs, 42 editions); cut LLM calls from up to 22 to 4, added a fail-closed publish gate.',
      'Per-agent evals, 3 runs (25 golden cases): Skeptic rejected 6-7/7 noise items (3/7 pre-fix), Verifier caught 14-15/16 bad items, Analyst matched 13-14/15 verdicts, Editor 5/5 briefs passed structure checks.'
    ],
    tech: 'Python, LangGraph, LangChain, FastAPI, Mistral AI, Gemini, PostgreSQL (Neon), React, Vite, GitHub Actions, Brevo API'
  }
]

const SKILLS = [
  ['Languages', 'Python, SQL, JavaScript'],
  ['GenAI Frameworks', 'LangChain, LangGraph, Hugging Face, MCP'],
  ['GenAI Techniques', 'RAG, Multi-Agent Systems, Tool/Function Calling, Prompt Engineering'],
  ['LLM Evaluation & Safety', 'LLM-as-Judge, Golden-Dataset Evaluation, DeepEval, GEval, Guardrails, LangSmith'],
  ['Machine Learning', 'Deep Learning, NLP, Transformers, Embeddings'],
  ['Web Development', 'FastAPI, Pydantic, REST APIs, React'],
  ['Databases', 'PostgreSQL, MySQL, Chroma (Vector DB)'],
  ['Cloud & DevOps', 'AWS, Docker, Terraform, Jenkins, GitHub Actions, Git'],
  ['Core CS', 'DSA, OOP, DBMS, OS']
]

function Role({ r }) {
  return (
    <div className="rs-item">
      <div className="rs-line">
        <h3><b>{r.role}</b> at {r.org}</h3>
        <span className="rs-when">({r.when})</span>
      </div>
      <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>
  )
}

export default function Resume() {
  return (
    <Layout page="home" chat footerStyle="padding: 56px 0 36px; border-top: 1px solid var(--line)">
      <section id="top" className="dots rs-hero" style={{ position: 'relative', paddingTop: '190px', paddingBottom: '64px', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap">
          <span className="mono" style={{ color: 'var(--muted)' }}>Web version · same as the PDF</span>
          <div className="mask" style={{ marginTop: '24px' }}>
            <span className="rise disp" style={{ '--d': '.1s', display: 'block', fontSize: 'clamp(48px, 13vw, 200px)', lineHeight: '.9' }}>Résumé<span style={{ color: 'var(--accent)' }}>.</span></span>
          </div>
          <div className="fade" style={{ '--d': '.4s', display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '32px' }}>
            <A className="btn mono" href={PDF} style={{ background: 'var(--accent)', color: 'var(--onaccent)' }}>Download PDF ↓</A>
          </div>
        </div>
      </section>

      <section style={{ padding: '72px 0 110px' }}>
        <div className="wrap">
          <article className="rs-paper">
            <div className="rs-top">
              <h1>Shlok Bam</h1>
              <p className="rs-title">AI / Generative AI Engineer</p>
              <p className="rs-contact">
                <A href="mailto:shlokbam19103@gmail.com">shlokbam19103@gmail.com</A> | +91-7974670370 | Pune, India | <A href="https://github.com/shlokbam">github.com/shlokbam</A> | <A href="https://www.linkedin.com/in/shlokbam/">linkedin.com/in/shlokbam</A> | <A href="/">shlokbam.in</A>
              </p>
            </div>

            <h2>SUMMARY</h2>
            <p>AI/Generative AI engineer with hands-on experience shipping agentic and LLM-powered systems to production, from multi-agent pipelines to LLM-as-judge evaluation frameworks alongside full-stack (React/FastAPI) and DevOps (Docker/Terraform) delivery. Currently interning at PharmaACE on healthcare data and agentic AI pipelines.</p>

            <h2>EXPERIENCE</h2>
            {EXPERIENCE.map((r) => <Role key={r.role + r.org} r={r} />)}

            <h2>LEADERSHIP &amp; ACTIVITIES</h2>
            {LEADERSHIP.map((r) => <Role key={r.role + r.org} r={r} />)}

            <h2>PROJECTS</h2>
            {PROJECTS.map((p) => (
              <div key={p.name} className="rs-item">
                <div className="rs-line">
                  <h3><b>{p.name}</b></h3>
                  <span className="rs-when rs-links">{p.links.map(([label, href], i) => <span key={label}>{i ? ' | ' : '('}{href ? <A href={href}>{label}</A> : label}</span>)})</span>
                </div>
                <ul>
                  {p.points.map((x) => <li key={x}>{x}</li>)}
                  <li><i>Technologies:</i> {p.tech}</li>
                </ul>
              </div>
            ))}

            <h2>SKILLS</h2>
            <ul className="rs-skills">
              {SKILLS.map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}
            </ul>

            <h2>EDUCATION</h2>
            <div className="rs-item">
              <div className="rs-line">
                <h3><b>B.Tech, Information Technology</b> at Vishwakarma Institute of Technology, Pune, India</h3>
                <span className="rs-when">(Sept 2023 – May 2027)</span>
              </div>
              <div className="rs-line">
                <ul><li>CGPA: 9.01/10</li></ul>
                <span className="rs-when">(Expected)</span>
              </div>
            </div>

            <h2>ACADEMIC &amp; EXTRACURRICULAR ACHIEVEMENTS</h2>
            <ul>
              <li>Winner, INDOvateAI Sprint 2025: Best Outstanding Project among 200+ teams.</li>
            </ul>
          </article>
        </div>
      </section>
    </Layout>
  )
}
