// Who Shlok is, in one place: the AI assistant, /portfolio.json and the MCP server all read this.
// Keep it factual and public. Part of the site's content (src/content/).
import { PROJECTS } from './projects.js'

export const PROFILE = {
  name: 'Shlok Bam',
  title: 'AI / Generative AI Engineer',
  tagline: "I'm an IT student at VIT Pune who turns messy, real-world problems into systems that think, and ships them end to end: agents, retrieval, APIs, interfaces and the pipelines that deploy them.",
  summary: 'AI/Generative AI engineer with hands-on experience shipping agentic and LLM-powered systems to production, from multi-agent pipelines to LLM-as-judge evaluation frameworks, alongside full-stack (React/FastAPI) and DevOps (Docker/Terraform) delivery.',
  current: 'Associate AI Engineer at PharmaACE Innovations (from January 2027, after interning there since June 2026), on healthcare data and agentic AI pipelines for pharma clients.',
  education: 'B.Tech in Information Technology, Vishwakarma Institute of Technology (VIT), Pune, Sept 2023 to May 2027 (expected). CGPA 9.11 / 10.',
  focus: ['Agentic AI', 'LLM evaluation', 'RAG', 'Full-stack'],
  location: 'Pune, Maharashtra, India',
  timezone: 'IST (UTC+5:30)',
  relocation: true,
  openTo: ['Full-time roles (after graduating in May 2027)', 'Internships', 'Collaboration', 'Freelance'],
  personality: 'Learns quickly, enjoys working with people, likes making systems easier, faster and more efficient.',
  story: [
    ['Learn', 'Information Technology at VIT Pune: 9.11 / 10 CGPA, graduating May 2027. Programming, data-driven applications and cloud are where most of his curiosity goes.'],
    ['Lead', 'As Founding Chairperson of ITSA he led a 50+ member team: a 500+ attendee AI workshop, mock GD/PIs, an INR 1 lakh-budget event, and a QR attendance system used by 750+ attendees.'],
    ['Build', `At PharmaACE Innovations he builds healthcare-data and agentic AI pipelines for pharma clients. Outside work: ${PROJECTS.length} projects across agents, evals, full-stack apps and cloud, and three patents as co-inventor.`]
  ],
  stats: { googleArcadeBadges: '90+', studentsMentored: '100+', cgpa: '9.11 / 10' },
  contact: {
    email: 'shlokbam19103@gmail.com',
    phone: '+91 79746 70370',
    phoneHours: 'Mon to Fri, 9am to 6pm IST',
    form: '/contact'
  },
  links: {
    website: '/',
    resumePdf: '/static/Resume/Shlok_Bam_Resume.pdf',
    resumePage: '/resume',
    linkedin: 'https://www.linkedin.com/in/shlokbam/',
    github: 'https://github.com/shlokbam',
    x: 'https://x.com/shlok_bam',
    leetcode: 'https://leetcode.com/u/shlokbam05/',
    codechef: 'https://www.codechef.com/users/shlokbam',
    journal: 'https://journal-murex-three.vercel.app/journal'
  }
}
