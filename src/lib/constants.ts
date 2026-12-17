export const PROGRAM_INFO = {
  company: 'TRUSTGRID.AI',
  cohortYear: 2028,
  programName: 'TRUSTGRID.AI SDE/FDE Skill Acceleration Internship Batch : INT2028G3',
  shortProgramName: 'SDE/FDE Skill Acceleration Internship\nBatch: INT2028G3',
  position: 'College Graduate Engineering Trainee (GET) - G3',
  shortPosition: 'GET-G3',
  spreadsheetUrl:
    'https://docs.google.com/spreadsheets/d/1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw/edit',
  spreadsheetId: '1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw',
  supportEmail: 'careers@trustgrid.ai',
} as const

export const PROGRAMMING_LANGUAGES = [
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'C',
  'C++',
  'C#',
  'Go',
  'Rust',
  'PHP',
  'Kotlin',
  'Swift',
] as const

export const FRONTEND_SKILLS = [
  'React',
  'Next.js',
  'Angular',
  'Vue.js',
  'Tailwind CSS',
  'HTML5 / CSS3',
  'Redux / Zustand',
  'Framer Motion',
  'GraphQL Client',
  'Web Accessibility (a11y)',
] as const

export const BACKEND_SKILLS = [
  'Node.js',
  'Express / Fastify',
  'Spring Boot',
  'Django / FastAPI',
  'Go Fiber / Gin',
  'gRPC / Protobuf',
  'REST API Design',
  'Microservices',
  'WebSockets',
  'OAuth2 / JWT Security',
] as const

export const DATABASE_SKILLS = [
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'DynamoDB',
  'BigQuery',
  'Vector DB (Pinecone/Weaviate)',
  'Prisma / Drizzle ORM',
  'ElasticSearch',
] as const

export const CLOUD_SKILLS = [
  'AWS (EC2, S3, Lambda)',
  'Google Cloud Platform (GCP)',
  'Microsoft Azure',
  'Cloudflare Workers',
  'Serverless Architecture',
  'IAM & Cloud Security',
  'Cloud Networking / VPC',
] as const

export const DEVOPS_SKILLS = [
  'Docker',
  'Kubernetes',
  'GitHub Actions / CI-CD',
  'Terraform / IaC',
  'Linux Administration',
  'Nginx / Reverse Proxy',
  'Prometheus / Grafana',
  'Git & Release Automation',
] as const

export const AI_ML_SKILLS = [
  'LLM Integration & Agents',
  'RAG Pipelines',
  'PyTorch',
  'TensorFlow',
  'Scikit-Learn',
  'Prompt Engineering',
  'LangChain / LangGraph',
  'Vector Embeddings',
  'NLP / Transformers',
  'Computer Vision',
] as const

export const PREFERRED_DOMAINS = [
  'Frontend Engineering',
  'Backend Engineering',
  'Full Stack Engineering',
  'AI/ML Engineering',
  'DevOps',
  'Cloud Engineering',
  'Data Engineering',
  'QA Automation',
] as const

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'] as const

export const PROBLEM_SOLVING_RATINGS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
] as const

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-Binary',
  'Prefer not to say',
] as const

export const WIZARD_STEPS = [
  { id: 1, title: 'Personal Profile', shortTitle: 'Personal Profile', description: 'Identity, contact & photo' },
  { id: 2, title: 'Academic Details', shortTitle: 'Academic Details', description: '10th, 12th, UG & resume' },
  { id: 3, title: 'Technical Skills', shortTitle: 'Technical Skills', description: 'Languages, stack & profiles' },
  { id: 4, title: 'Extra Curricular Activities', shortTitle: 'Extra Curricular', description: 'Leadership, hackathons & awards' },
  { id: 5, title: 'Projects', shortTitle: 'Projects', description: 'Engineering builds & links' },
  { id: 6, title: 'Experience', shortTitle: 'Experience', description: 'Internships & work history' },
  { id: 7, title: 'Assessment', shortTitle: 'Assessment', description: 'Domain, work mode & availability' },
  { id: 8, title: 'Review & Submit', shortTitle: 'Review & Submit', description: 'Check details & submit' },
] as const

export const LANDING_BENEFITS = [
  {
    title: 'Production AI Systems',
    description:
      'Ship distributed microservices, agentic AI workflows, and enterprise trust infrastructure used at global scale.',
    metric: '100% Real Prod',
  },
  {
    title: '1-on-1 Principal Mentorship',
    description:
      'Weekly architecture reviews, code walkthroughs, and career calibration directly with Staff & Principal Engineers.',
    metric: '1:4 Mentor Ratio',
  },
  {
    title: 'Competitive Stipend + PPO',
    description:
      'Industry-leading monthly compensation, cloud sandbox credits, relocation assistance, and fast-track GET-G3 FTE conversion.',
    metric: 'Fast-Track PPO',
  },
  {
    title: 'Forward Deployed Track (FDE)',
    description:
      'Solve high-impact customer engineering challenges alongside AI architects and enterprise deployment leads.',
    metric: 'SDE + FDE Dual Path',
  },
  {
    title: 'Global Engineering Culture',
    description:
      'Async RFC writing, automated CI/CD rigor, observability-first design, and zero-ego engineering sprints.',
    metric: 'Top 1% Cohort',
  },
  {
    title: 'Verified Acceleration Credential',
    description:
      'Graduate with a TRUSTGRID.AI verified skill ledger covering distributed systems, cloud security, and applied AI.',
    metric: 'G3 Certification',
  },
]

export const CAREER_GROWTH_PATH = [
  {
    stage: 'Phase 01',
    role: 'SDE / FDE Skill Acceleration Intern',
    duration: 'Months 1–3',
    focus: 'Core Engineering Foundations, Cloud-Native Tooling, AI Safety & Production Codebases',
  },
  {
    stage: 'Phase 02',
    role: 'Graduate Engineering Trainee (GET - G3)',
    duration: 'Months 4–12',
    focus: 'Feature Ownership, Service Reliability, Forward Deployment & Cross-Team Delivery',
  },
  {
    stage: 'Phase 03',
    role: 'Software Development Engineer (SDE-I / FDE-I)',
    duration: 'Year 1–2',
    focus: 'End-to-End Architecture, Distributed Latency Optimization & Customer AI Solutions',
  },
  {
    stage: 'Phase 04',
    role: 'Senior / Staff AI Systems Engineer',
    duration: 'Year 3+',
    focus: 'Platform Strategy, Technical Leadership & Core TRUSTGRID.AI Infrastructure',
  },
]

export const SELECTION_PROCESS = [
  {
    step: '01',
    title: 'Smart Application & Portfolio Screening',
    description:
      'Holistic review of academic consistency, GitHub engineering artifacts, deployed projects, and core skill depth.',
  },
  {
    step: '02',
    title: 'Online Problem Solving & Systems Assessment',
    description:
      '90-minute algorithmic coding + practical debugging & API design challenge tailored to SDE/FDE engineering.',
  },
  {
    step: '03',
    title: 'Technical Deep-Dive & Architecture Round',
    description:
      'Live pair-programming, project walkthrough, data modeling, and system design discussion with TRUSTGRID.AI engineers.',
  },
  {
    step: '04',
    title: 'Engineering Leadership & FDE Calibration',
    description:
      'Values alignment, communication clarity, ownership mindset, and final GET-G3 cohort offer rollout.',
  },
]

export const PROGRAM_TIMELINE = [
  { date: 'Phase 1 • Applications Open', detail: 'Portal live for Class of 2028 / Eligible GET-G3 Graduates' },
  { date: 'Phase 2 • Technical Assessments', detail: 'Rolling online coding & systems evaluation windows' },
  { date: 'Phase 3 • Panel Interviews', detail: 'Virtual technical & architectural deep-dives with engineering leads' },
  { date: 'Phase 4 • Cohort Onboarding', detail: 'Offer acceptance, cloud workspace provisioning & Skill Acceleration kickoff' },
]

export const SKILLS_ACCELERATED = [
  { category: 'AI & Agentic Systems', items: ['LLM Orchestration', 'RAG Architectures', 'Evaluation Harnesses', 'Guardrails & Trust'] },
  { category: 'Distributed Backend', items: ['TypeScript / Go / Python', 'Event-Driven Systems', 'High-Throughput APIs', 'Zero-Trust Auth'] },
  { category: 'Modern Frontend', items: ['React 18 + TypeScript', 'Design Systems', 'State Machines', 'Core Web Vitals'] },
  { category: 'Cloud & Reliability', items: ['Kubernetes & Docker', 'GCP / AWS Infrastructure', 'CI/CD Pipelines', 'OpenTelemetry'] },
]

export const FAQ_ITEMS = [
  {
    question: 'Who is eligible for the TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028 (GET-G3)?',
    answer:
      'Final-year and graduating engineering students (B.E./B.Tech, M.E./M.Tech, MCA, or equivalent CS/IT/allied technical disciplines) with strong foundations in at least 3 programming languages, practical project experience, and high ownership mindset.',
  },
  {
    question: 'What is the difference between the SDE and FDE tracks in GET-G3?',
    answer:
      'SDE (Software Development Engineer) focuses on building core TRUSTGRID.AI platform infrastructure, APIs, and AI engines. FDE (Forward Deployed Engineer) embeds closely with enterprise partners to architect, customize, and deploy production AI solutions rapidly.',
  },
  {
    question: 'Can I save my application as a draft and complete it later?',
    answer:
      'Yes. The application wizard automatically saves your progress locally in real time and includes an explicit "Save Draft" control so you can resume seamlessly across sessions before final submission.',
  },
  {
    question: 'What file formats and sizes are accepted for Photo and Resume?',
    answer:
      'Candidate photos must be JPG, PNG, or WEBP under 5 MB. Resumes must be in PDF format under 10 MB. Both are securely validated and stored in dedicated TRUSTGRID.AI Google Drive recruitment folders.',
  },
  {
    question: 'How do I receive confirmation after submitting?',
    answer:
      'Immediately upon submission, you receive a unique Application ID (TGAI-GETG3-2028-XXXXX), an interactive confirmation screen with PDF Acknowledgement download, and an automated HTML confirmation email.',
  },
  {
    question: 'Is there a Pre-Placement Offer (PPO) pathway for GET-G3?',
    answer:
      'Yes. Top-performing interns who meet G3 engineering milestones during the acceleration cohort receive direct full-time conversion offers as College Graduate Engineering Trainees (GET-G3).',
  },
]
