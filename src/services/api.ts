import { PROGRAM_INFO } from '@/lib/constants'
import { normalizePhone, sanitizeText } from '@/lib/utils'
import {
  ApplicationFormValues,
  RecruiterCandidateRecord,
  SubmissionResult,
} from '@/types/application'

const SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL as string | undefined
const RECRUITER_KEY =
  (import.meta.env.VITE_RECRUITER_ACCESS_KEY as string | undefined) || 'TGAI-ADMIN-2028'

const LOCAL_SUBMISSIONS_KEY = 'trustgrid_local_submissions_v1'
const RATE_LIMIT_KEY = 'trustgrid_last_submit_ts_v1'
const RATE_LIMIT_WINDOW_MS = 15_000

const SEEDED_DEMO_CANDIDATES: RecruiterCandidateRecord[] = [
  {
    applicationId: 'TGAI-GETG3-2028-10482',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@iitb.ac.in',
    mobileNumber: '9876543210',
    gender: 'Male',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    linkedinUrl: 'https://linkedin.com/in/aarav-sharma-dev',
    githubUrl: 'https://github.com/aaravsharma',
    collegeName: 'IIT Bombay',
    degree: 'B.Tech',
    branch: 'Computer Science & Engineering',
    cgpa: 9.24,
    passingYear: 2026,
    programmingLanguages: ['Python', 'TypeScript', 'Go', 'C++'],
    allSkills: ['Python', 'TypeScript', 'Go', 'C++', 'React', 'Node.js', 'PostgreSQL', 'Kubernetes', 'LLM Integration & Agents'],
    projectsCount: 2,
    projects: [
      {
        title: 'Distributed LLM Guardrail Proxy',
        techStack: 'Go, gRPC, Redis, React, OpenTelemetry',
        duration: '4 months',
        role: 'Lead Systems Engineer',
        githubUrl: 'https://github.com/aaravsharma/llm-guardrail-proxy',
        description:
          'Built a low-latency policy enforcement gateway for enterprise LLM inference pipelines with PII redaction, token rate limiting, and real-time OpenTelemetry dashboards.',
      },
    ],
    internshipsCount: 1,
    internships: [
      { companyName: 'CloudScale Systems', role: 'Backend Intern', duration: '3 months' },
    ],
    workExperiences: [],
    problemSolvingRating: 'Expert',
    preferredDomain: 'AI/ML Engineering',
    preferredWorkMode: 'Hybrid',
    availableJoiningDate: '2026-06-01',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    status: 'Shortlisted',
  },
  {
    applicationId: 'TGAI-GETG3-2028-23914',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    fullName: 'Ananya Krishnan',
    email: 'ananya.krishnan@nitk.edu.in',
    mobileNumber: '9845012345',
    gender: 'Female',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    linkedinUrl: 'https://linkedin.com/in/ananya-krishnan',
    githubUrl: 'https://github.com/ananyakrishnan',
    collegeName: 'NIT Karnataka, Surathkal',
    degree: 'B.Tech',
    branch: 'Information Technology',
    cgpa: 9.05,
    passingYear: 2026,
    programmingLanguages: ['TypeScript', 'Java', 'Python', 'JavaScript'],
    allSkills: ['TypeScript', 'Java', 'Python', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS', 'AWS (EC2, S3, Lambda)', 'Docker'],
    projectsCount: 2,
    projects: [
      {
        title: 'Zero-Trust Feature Flag Control Plane',
        techStack: 'React, TypeScript, Spring Boot, PostgreSQL, Docker',
        duration: '5 months',
        role: 'Full Stack Architect',
        githubUrl: 'https://github.com/ananyakrishnan/zt-flags',
        description:
          'Architected a multi-tenant rollout engine supporting deterministic percentage bucketing, RBAC audit logs, and sub-5ms edge SDK evaluation across distributed services.',
      },
    ],
    internshipsCount: 1,
    internships: [
      { companyName: 'FinStack Labs', role: 'Frontend Engineering Intern', duration: '2 months' },
    ],
    workExperiences: [],
    problemSolvingRating: 'Advanced',
    preferredDomain: 'Full Stack Engineering',
    preferredWorkMode: 'Remote',
    availableJoiningDate: '2026-05-15',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&q=80',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    status: 'Interview',
  },
  {
    applicationId: 'TGAI-GETG3-2028-55821',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    fullName: 'Rohan Deshmukh',
    email: 'rohan.d@vit.ac.in',
    mobileNumber: '9765432109',
    gender: 'Male',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    linkedinUrl: 'https://linkedin.com/in/rohan-deshmukh',
    githubUrl: 'https://github.com/rohandeshmukh',
    collegeName: 'VIT Vellore',
    degree: 'B.Tech',
    branch: 'Computer Science',
    cgpa: 8.78,
    passingYear: 2026,
    programmingLanguages: ['Go', 'Python', 'C++', 'TypeScript'],
    allSkills: ['Go', 'Python', 'C++', 'TypeScript', 'Kubernetes', 'Terraform / IaC', 'Google Cloud Platform (GCP)', 'Prometheus / Grafana'],
    projectsCount: 1,
    projects: [
      {
        title: 'Multi-Cluster Kubernetes Cost & Drift Operator',
        techStack: 'Go, Kubernetes CRDs, Prometheus, GCP',
        duration: '3 months',
        role: 'Platform Engineer',
        githubUrl: 'https://github.com/rohandeshmukh/k8s-drift-op',
        description:
          'Implemented a Kubernetes operator detecting Terraform state drift and idle GPU node pools, slashing sandbox cluster spend by 38% across staging namespaces.',
      },
    ],
    internshipsCount: 1,
    internships: [
      { companyName: 'InfraPulse', role: 'Cloud DevOps Intern', duration: '3 months' },
    ],
    workExperiences: [],
    problemSolvingRating: 'Advanced',
    preferredDomain: 'Cloud Engineering',
    preferredWorkMode: 'Hybrid',
    availableJoiningDate: '2026-07-01',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&q=80',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    status: 'Technical Screen',
  },
  {
    applicationId: 'TGAI-GETG3-2028-77419',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    fullName: 'Meera Nair',
    email: 'meera.nair@iiith.ac.in',
    mobileNumber: '9911223344',
    gender: 'Female',
    city: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    linkedinUrl: 'https://linkedin.com/in/meera-nair-ai',
    githubUrl: 'https://github.com/meeranair',
    collegeName: 'IIIT Hyderabad',
    degree: 'B.Tech',
    branch: 'AI & Data Science',
    cgpa: 9.41,
    passingYear: 2026,
    programmingLanguages: ['Python', 'Rust', 'TypeScript', 'C++'],
    allSkills: ['Python', 'Rust', 'TypeScript', 'C++', 'RAG Pipelines', 'PyTorch', 'Vector DB (Pinecone/Weaviate)', 'FastAPI'],
    projectsCount: 2,
    projects: [
      {
        title: 'Hybrid Semantic Search & Citation Verifier',
        techStack: 'Python, Rust, Qdrant, PyTorch, Next.js',
        duration: '6 months',
        role: 'ML Systems Lead',
        githubUrl: 'https://github.com/meeranair/rag-citation-verifier',
        description:
          'Created an adversarial RAG verification pipeline with Rust-based BM25+dense fusion and automated hallucination scoring across 120k enterprise technical documents.',
      },
    ],
    internshipsCount: 2,
    internships: [
      { companyName: 'VectorMind AI', role: 'Applied AI Intern', duration: '4 months' },
    ],
    workExperiences: [],
    problemSolvingRating: 'Expert',
    preferredDomain: 'AI/ML Engineering',
    preferredWorkMode: 'Onsite',
    availableJoiningDate: '2026-06-15',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&q=80',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    status: 'Offered',
  },
]

function getLocalSubmissions(): RecruiterCandidateRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_SUBMISSIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveLocalSubmission(record: RecruiterCandidateRecord) {
  const existing = getLocalSubmissions()
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify([record, ...existing]))
}

function generateUniqueApplicationId(existingIds: Set<string>): string {
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(10000 + Math.random() * 90000)
    const candidate = `TGAI-GETG3-2028-${num}`
    if (!existingIds.has(candidate)) return candidate
  }
  return `TGAI-GETG3-2028-${Date.now().toString().slice(-5)}`
}

export function isLiveBackendConfigured(): boolean {
  return Boolean(
    SCRIPT_URL &&
      SCRIPT_URL.startsWith('https://script.google.com/') &&
      !SCRIPT_URL.includes('YOUR_DEPLOYMENT_ID')
  )
}

export function checkLocalDuplicate(email: string, mobile: string): string | null {
  const normalizedEmail = email.trim().toLowerCase()
  const normalizedMobile = normalizePhone(mobile)
  const all = [...getLocalSubmissions(), ...SEEDED_DEMO_CANDIDATES]

  if (all.some((c) => c.email.toLowerCase() === normalizedEmail)) {
    return 'An application with this email address has already been submitted.'
  }
  if (all.some((c) => normalizePhone(c.mobileNumber) === normalizedMobile)) {
    return 'An application with this mobile number has already been submitted.'
  }
  return null
}

function sanitizePayload(values: ApplicationFormValues) {
  return {
    websiteTrap: values.websiteTrap || '',
    programName: PROGRAM_INFO.programName,
    position: PROGRAM_INFO.position,
    personalDetails: {
      fullName: sanitizeText(values.fullName),
      gender: values.gender,
      dateOfBirth: values.dateOfBirth,
      email: sanitizeText(values.email).toLowerCase(),
      mobileNumber: normalizePhone(values.mobileNumber),
      alternateMobileNumber: values.alternateMobileNumber
        ? normalizePhone(values.alternateMobileNumber)
        : '',
      currentAddress: sanitizeText(values.currentAddress),
      permanentAddress: values.permanentAddress
        ? sanitizeText(values.permanentAddress)
        : sanitizeText(values.currentAddress),
      city: sanitizeText(values.city),
      state: sanitizeText(values.state),
      country: sanitizeText(values.country),
      pincode: sanitizeText(values.pincode),
      linkedinUrl: values.linkedinUrl.trim(),
      githubUrl: values.githubUrl.trim(),
      portfolioUrl: values.portfolioUrl?.trim() || '',
    },
    academicDetails: {
      tenth: {
        schoolName: sanitizeText(values.tenthSchoolName),
        board: sanitizeText(values.tenthBoard),
        passingYear: Number(values.tenthPassingYear),
        scoreType: values.tenthScoreType,
        score: Number(values.tenthScore),
      },
      twelfth: {
        institutionName: sanitizeText(values.twelfthInstitutionName),
        board: sanitizeText(values.twelfthBoard),
        passingYear: Number(values.twelfthPassingYear),
        scoreType: values.twelfthScoreType,
        score: Number(values.twelfthScore),
      },
      undergraduate: {
        collegeName: sanitizeText(values.ugCollegeName),
        university: sanitizeText(values.ugUniversity),
        degree: sanitizeText(values.ugDegree),
        branch: sanitizeText(values.ugBranch),
        cgpa: Number(values.ugCgpa),
        passingYear: Number(values.ugPassingYear),
      },
      postgraduate: values.pgCollegeName
        ? {
            collegeName: sanitizeText(values.pgCollegeName),
            university: sanitizeText(values.pgUniversity || ''),
            degree: sanitizeText(values.pgDegree || ''),
            branch: sanitizeText(values.pgBranch || ''),
            cgpa: values.pgCgpa === '' ? null : Number(values.pgCgpa),
            passingYear: values.pgPassingYear === '' ? null : Number(values.pgPassingYear),
          }
        : null,
      currentBacklogs: Number(values.currentBacklogs),
      historyOfBacklogs: values.historyOfBacklogs,
      academicGap: values.academicGap,
    },
    skills: {
      programmingLanguages: values.programmingLanguages,
      frontendSkills: values.frontendSkills,
      backendSkills: values.backendSkills,
      databaseSkills: values.databaseSkills,
      cloudSkills: values.cloudSkills,
      devopsSkills: values.devopsSkills,
      aiMlSkills: values.aiMlSkills,
      frameworksKnown: sanitizeText(values.frameworksKnown || ''),
      openSourceContributions: sanitizeText(values.openSourceContributions || ''),
      certifications: sanitizeText(values.certifications || ''),
      codingProfiles: {
        leetcodeUrl: values.leetcodeUrl?.trim() || '',
        hackerrankUrl: values.hackerrankUrl?.trim() || '',
        codechefUrl: values.codechefUrl?.trim() || '',
        codeforcesUrl: values.codeforcesUrl?.trim() || '',
      },
    },
    projects: values.projects.map((p) => ({
      title: sanitizeText(p.title),
      techStack: sanitizeText(p.techStack),
      duration: sanitizeText(p.duration),
      role: sanitizeText(p.role),
      githubUrl: p.githubUrl?.trim() || '',
      liveUrl: p.liveUrl?.trim() || '',
      description: sanitizeText(p.description),
    })),
    experience: {
      internships: values.internships.map((i) => ({
        companyName: sanitizeText(i.companyName),
        role: sanitizeText(i.role),
        duration: sanitizeText(i.duration),
      })),
      workExperiences: values.workExperiences.map((w) => ({
        companyName: sanitizeText(w.companyName),
        designation: sanitizeText(w.designation),
        duration: sanitizeText(w.duration),
      })),
    },
    assessment: {
      problemSolvingRating: values.problemSolvingRating,
      preferredDomain: values.preferredDomain,
      preferredWorkMode: values.preferredWorkMode,
      availableJoiningDate: values.availableJoiningDate,
    },
    declaration: {
      declarationAccepted: values.declarationAccepted,
      digitalSignature: sanitizeText(values.digitalSignature),
      submissionDate: values.submissionDate,
    },
    files: {
      photo: values.photoFile
        ? {
            fileName: values.photoFile.fileName,
            mimeType: values.photoFile.mimeType,
            size: values.photoFile.size,
            base64: values.photoFile.base64,
          }
        : null,
      resume: values.resumeFile
        ? {
            fileName: values.resumeFile.fileName,
            mimeType: values.resumeFile.mimeType,
            size: values.resumeFile.size,
            base64: values.resumeFile.base64,
          }
        : null,
    },
  }
}

export async function submitApplication(
  values: ApplicationFormValues
): Promise<SubmissionResult> {
  // Honeypot anti-spam check
  if (values.websiteTrap && values.websiteTrap.trim().length > 0) {
    throw new Error('Automated spam submission detected and blocked.')
  }

  // Client-side rate limiting guard
  try {
    const lastTs = Number(localStorage.getItem(RATE_LIMIT_KEY) || '0')
    if (Date.now() - lastTs < RATE_LIMIT_WINDOW_MS) {
      throw new Error('Please wait a few seconds before submitting another application.')
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Please wait')) throw err
  }

  const sanitized = sanitizePayload(values)

  // Live Google Apps Script submission when configured
  if (isLiveBackendConfigured() && SCRIPT_URL) {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      // Use text/plain to prevent CORS preflight OPTIONS failure on Google Apps Script Web Apps
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'submitApplication',
        payload: sanitized,
      }),
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status ${response.status}`)
    }

    const result = await response.json()
    if (!result.success) {
      throw new Error(result.message || 'Submission rejected by server validation.')
    }

    localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))

    // Also mirror locally so the Recruiter Dashboard reflects immediately in this browser
    const localRecord = buildRecruiterRecord(
      values,
      result.applicationId,
      result.timestamp,
      result.photoUrl,
      result.resumeUrl
    )
    saveLocalSubmission(localRecord)

    return {
      success: true,
      applicationId: result.applicationId,
      timestamp: result.timestamp,
      candidateName: sanitized.personalDetails.fullName,
      email: sanitized.personalDetails.email,
      programName: PROGRAM_INFO.programName,
      position: PROGRAM_INFO.position,
      photoUrl: result.photoUrl || '',
      resumeUrl: result.resumeUrl || '',
      mode: 'live',
      message: result.message,
    }
  }

  // Demo / Sandbox Mode (when VITE_GOOGLE_SCRIPT_URL is not yet configured)
  await new Promise((resolve) => setTimeout(resolve, 1100))

  const dupMsg = checkLocalDuplicate(
    sanitized.personalDetails.email,
    sanitized.personalDetails.mobileNumber
  )
  if (dupMsg) {
    throw new Error(dupMsg)
  }

  const allExisting = [...getLocalSubmissions(), ...SEEDED_DEMO_CANDIDATES]
  const idSet = new Set(allExisting.map((c) => c.applicationId))
  const applicationId = generateUniqueApplicationId(idSet)
  const timestamp = new Date().toISOString()

  const photoUrl = values.photoFile?.previewUrl || ''
  const resumeUrl = values.resumeFile
    ? `data:application/pdf;base64,${values.resumeFile.base64}`
    : ''

  const localRecord = buildRecruiterRecord(
    values,
    applicationId,
    timestamp,
    photoUrl,
    resumeUrl
  )
  saveLocalSubmission(localRecord)
  localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))

  return {
    success: true,
    applicationId,
    timestamp,
    candidateName: sanitized.personalDetails.fullName,
    email: sanitized.personalDetails.email,
    programName: PROGRAM_INFO.programName,
    position: PROGRAM_INFO.position,
    photoUrl,
    resumeUrl,
    mode: 'demo',
    message:
      'Submitted in local demo mode. Configure VITE_GOOGLE_SCRIPT_URL to persist to Google Sheets & Drive.',
  }
}

function buildRecruiterRecord(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  photoUrl: string,
  resumeUrl: string
): RecruiterCandidateRecord {
  const allSkills = Array.from(
    new Set([
      ...values.programmingLanguages,
      ...values.frontendSkills,
      ...values.backendSkills,
      ...values.databaseSkills,
      ...values.cloudSkills,
      ...values.devopsSkills,
      ...values.aiMlSkills,
    ])
  )

  return {
    applicationId,
    timestamp,
    fullName: values.fullName.trim(),
    email: values.email.trim().toLowerCase(),
    mobileNumber: normalizePhone(values.mobileNumber),
    gender: values.gender,
    city: values.city.trim(),
    state: values.state.trim(),
    country: values.country.trim(),
    linkedinUrl: values.linkedinUrl.trim(),
    githubUrl: values.githubUrl.trim(),
    collegeName: values.ugCollegeName.trim(),
    degree: values.ugDegree.trim(),
    branch: values.ugBranch.trim(),
    cgpa: Number(values.ugCgpa),
    passingYear: Number(values.ugPassingYear),
    programmingLanguages: values.programmingLanguages,
    allSkills,
    projectsCount: values.projects.length,
    projects: values.projects,
    internshipsCount: values.internships.length,
    internships: values.internships,
    workExperiences: values.workExperiences,
    problemSolvingRating: values.problemSolvingRating,
    preferredDomain: values.preferredDomain,
    preferredWorkMode: values.preferredWorkMode,
    availableJoiningDate: values.availableJoiningDate,
    photoUrl,
    resumeUrl,
    status: 'Submitted',
  }
}

export async function fetchRecruiterCandidates(): Promise<{
  candidates: RecruiterCandidateRecord[]
  source: 'live' | 'demo'
}> {
  if (isLiveBackendConfigured() && SCRIPT_URL) {
    try {
      const url = `${SCRIPT_URL}?action=listApplications&adminKey=${encodeURIComponent(
        RECRUITER_KEY
      )}`
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        if (data.success && Array.isArray(data.applications)) {
          return { candidates: data.applications, source: 'live' }
        }
      }
    } catch {
      // Fallback seamlessly to local + demo data if remote list is disabled or unreachable
    }
  }

  return {
    candidates: [...getLocalSubmissions(), ...SEEDED_DEMO_CANDIDATES],
    source: 'demo',
  }
}
