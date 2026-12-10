import { PROGRAM_INFO } from '@/lib/constants'
import { normalizePhone, sanitizeText } from '@/lib/utils'
import {
  generateCandidateApplicationPdfBase64,
  generateUndertakingAgreementPdfBase64,
} from '@/services/pdfGenerator'
import {
  ApplicationFormValues,
  ExtraCurricularDetails,
  RecruiterCandidateRecord,
  SubmissionResult,
} from '@/types/application'

const SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL as string | undefined
const RECRUITER_KEY =
  (import.meta.env.VITE_RECRUITER_ACCESS_KEY as string | undefined) || 'TGAI-ADMIN-2028'

const LOCAL_SUBMISSIONS_KEY = 'trustgrid_local_submissions_v2'
const LEGACY_SUBMISSIONS_KEY = 'trustgrid_local_submissions_v1'
const LOCAL_DRAFT_IDS_KEY = 'trustgrid_local_draft_ids_v1'
const RATE_LIMIT_KEY = 'trustgrid_last_submit_ts_v1'
const RATE_LIMIT_WINDOW_MS = 15_000

const SEEDED_DEMO_CANDIDATES: RecruiterCandidateRecord[] = []

function getLocalSubmissions(): RecruiterCandidateRecord[] {
  try {
    // Purge legacy cached candidates registered prior to admin reset
    localStorage.removeItem(LEGACY_SUBMISSIONS_KEY)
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

export async function createApplicationDraft(details: {
  fullName: string
  email: string
  mobileNumber: string
}): Promise<string> {
  const duplicate = checkLocalDuplicate(details.email, details.mobileNumber)
  if (duplicate) throw new Error(duplicate)

  if (isLiveBackendConfigured() && SCRIPT_URL) {
    let response: Response
    try {
      response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'createApplicationDraft', personalDetails: details }),
      })
    } catch {
      throw new Error('Unable to create a draft with Google Sheets. Please try again.')
    }

    if (!response.ok) {
      throw new Error(`Backend responded with status ${response.status}`)
    }
    const result = await response.json()
    if (!result.success || !result.applicationId) {
      throw new Error(result.message || 'The server could not create your draft.')
    }
    return String(result.applicationId)
  }

  const existingDrafts = JSON.parse(localStorage.getItem(LOCAL_DRAFT_IDS_KEY) || '[]') as {
    applicationId: string
  }[]
  const existingIds = new Set([
    ...getLocalSubmissions().map((candidate) => candidate.applicationId),
    ...existingDrafts.map((draft) => draft.applicationId),
  ])
  const applicationId = generateUniqueApplicationId(existingIds)
  localStorage.setItem(
    LOCAL_DRAFT_IDS_KEY,
    JSON.stringify([...existingDrafts, { applicationId, ...details }])
  )
  return applicationId
}

function sanitizePayload(
  values: ApplicationFormValues,
  generatedPdfBase64: string | undefined,
  undertakingPdfBase64: string
) {
  const extra = values.extraCurricular || {}
  const sanitizedExtra: ExtraCurricularDetails = {
    leadershipPositions: sanitizeText(extra.leadershipPositions || ''),
    clubsChapters: sanitizeText(extra.clubsChapters || ''),
    hackathonsParticipated: sanitizeText(extra.hackathonsParticipated || ''),
    technicalEvents: sanitizeText(extra.technicalEvents || ''),
    workshopsAttended: sanitizeText(extra.workshopsAttended || ''),
    competitionsWon: sanitizeText(extra.competitionsWon || ''),
    sportsParticipation: sanitizeText(extra.sportsParticipation || ''),
    volunteerActivities: sanitizeText(extra.volunteerActivities || ''),
    nssNccParticipation: sanitizeText(extra.nssNccParticipation || ''),
    awardsAchievements: sanitizeText(extra.awardsAchievements || ''),
    researchPublications: sanitizeText(extra.researchPublications || ''),
    patents: sanitizeText(extra.patents || ''),
    additionalActivities: sanitizeText(extra.additionalActivities || ''),
  }

  return {
    websiteTrap: values.websiteTrap || '',
    programName: PROGRAM_INFO.programName,
    position: PROGRAM_INFO.position,
    appBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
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
        percentage: Number(values.tenthPercentage),
        scoreType: 'Percentage',
        score: Number(values.tenthPercentage),
      },
      twelfth: {
        institutionName: sanitizeText(values.twelfthInstitutionName),
        board: sanitizeText(values.twelfthBoard),
        passingYear: Number(values.twelfthPassingYear),
        percentage: Number(values.twelfthPercentage),
        mpeCutOff: Number(values.mpeCutOff),
        scoreType: 'Percentage',
        score: Number(values.twelfthPercentage),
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
      customSkills: values.customSkills || [],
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
    extraCurricular: sanitizedExtra,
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
      problemSolvingRating: values.problemSolvingRating || 'Intermediate',
      preferredDomain: values.preferredDomain || 'Full Stack Engineering',
      preferredWorkMode: values.preferredWorkMode || 'Hybrid',
      availableJoiningDate: values.availableJoiningDate || '',
    },
    declaration: {
      undertakingAccepted: values.undertakingAccepted === true,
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
      generatedPdf: generatedPdfBase64
        ? {
            fileName: 'Candidate-Application.pdf',
            mimeType: 'application/pdf',
            base64: generatedPdfBase64,
          }
        : null,
      undertakingPdf: {
        fileName: 'Undertaking-Agreement.pdf',
        mimeType: 'application/pdf',
        base64: undertakingPdfBase64,
      },
    },
  }
}

export async function submitApplication(
  values: ApplicationFormValues,
  draftApplicationId?: string,
  logoSrc = '/trustgrid-logo.png'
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

  const preAssignedId = draftApplicationId || 'TGAI-GETG3-2028-PENDING'
  const submissionTimestamp = new Date().toISOString()
  let generatedPdfBase64: string | undefined
  try {
    generatedPdfBase64 = await generateCandidateApplicationPdfBase64(
      values,
      preAssignedId,
      submissionTimestamp,
      logoSrc
    )
  } catch {
    generatedPdfBase64 = undefined
  }

  let undertakingPdfBase64: string
  try {
    undertakingPdfBase64 = generateUndertakingAgreementPdfBase64(
      values,
      preAssignedId,
      submissionTimestamp
    )
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown PDF generation error.'
    throw new Error(`Unable to generate your signed Undertaking Agreement PDF. ${reason}`)
  }

  const sanitized = sanitizePayload(values, generatedPdfBase64, undertakingPdfBase64)

  // Live Google Apps Script submission when configured
  if (isLiveBackendConfigured() && SCRIPT_URL) {
    let response: Response
    try {
      response = await fetch(SCRIPT_URL, {
        method: 'POST',
        // Use text/plain to prevent CORS preflight OPTIONS failure on Google Apps Script Web Apps
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'submitApplication',
          draftApplicationId,
          payload: sanitized,
        }),
      })
    } catch {
      throw new Error(
        'Unable to reach Google Apps Script backend (403 / CORS blocked). In Apps Script: save Code.gs, run getOrInitSheet_ to authorize, and deploy a New version with "Who has access: Anyone".'
      )
    }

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
      result.resumeUrl,
      result.generatedPdfUrl
    )
    saveLocalSubmission(localRecord)

    const snapshotCopy: ApplicationFormValues = {
      ...values,
      photoFile: null,
      resumeFile: null,
    }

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
      generatedPdfUrl: result.generatedPdfUrl || '',
      applicationSnapshot: snapshotCopy,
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
  const applicationId = draftApplicationId || generateUniqueApplicationId(idSet)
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
    resumeUrl,
    generatedPdfBase64 ? `data:application/pdf;base64,${generatedPdfBase64}` : ''
  )
  saveLocalSubmission(localRecord)
  if (draftApplicationId) {
    const drafts = JSON.parse(localStorage.getItem(LOCAL_DRAFT_IDS_KEY) || '[]') as {
      applicationId: string
    }[]
    localStorage.setItem(
      LOCAL_DRAFT_IDS_KEY,
      JSON.stringify(drafts.filter((draft) => draft.applicationId !== draftApplicationId))
    )
  }
  localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))

  const snapshotCopy: ApplicationFormValues = {
    ...values,
    photoFile: null,
    resumeFile: null,
  }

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
    generatedPdfUrl: generatedPdfBase64
      ? `data:application/pdf;base64,${generatedPdfBase64}`
      : '',
    applicationSnapshot: snapshotCopy,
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
  resumeUrl: string,
  generatedPdfUrl?: string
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
      ...(values.customSkills || []),
    ])
  )

  const extra = values.extraCurricular || {}
  const extraCurricularScore = Object.values(extra).filter(
    (val) => typeof val === 'string' && val.trim().length > 0
  ).length
  const hasHackathon = Boolean(extra.hackathonsParticipated?.trim())
  const hasLeadership = Boolean(extra.leadershipPositions?.trim())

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
    tenthPercentage: Number(values.tenthPercentage || 0),
    twelfthPercentage: Number(values.twelfthPercentage || 0),
    mpeCutOff: Number(values.mpeCutOff || 0),
    collegeName: values.ugCollegeName.trim(),
    degree: values.ugDegree.trim(),
    branch: values.ugBranch.trim(),
    cgpa: Number(values.ugCgpa),
    passingYear: Number(values.ugPassingYear),
    programmingLanguages: values.programmingLanguages,
    allSkills,
    extraCurricular: extra,
    extraCurricularScore,
    hasHackathon,
    hasLeadership,
    projectsCount: values.projects.length,
    projects: values.projects,
    internshipsCount: values.internships.length,
    internships: values.internships,
    workExperiences: values.workExperiences,
    problemSolvingRating: values.problemSolvingRating || 'Intermediate',
    preferredDomain: values.preferredDomain || 'Full Stack Engineering',
    preferredWorkMode: values.preferredWorkMode || 'Hybrid',
    availableJoiningDate: values.availableJoiningDate || '',
    photoUrl,
    resumeUrl,
    generatedPdfUrl,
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

export async function deleteRecruiterCandidate(applicationId: string): Promise<void> {
  const existing = getLocalSubmissions().filter(
    (c) => c.applicationId !== applicationId
  )
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(existing))

  if (isLiveBackendConfigured() && SCRIPT_URL) {
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'deleteApplication',
          adminKey: RECRUITER_KEY,
          applicationId,
        }),
      })
    } catch {
      // Ignore network errors on optional remote delete
    }
  }
}

export async function clearAllRecruiterCandidates(): Promise<void> {
  if (isLiveBackendConfigured() && SCRIPT_URL) {
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'clearAllApplications',
          adminKey: RECRUITER_KEY,
        }),
      })
      if (!response.ok) {
        throw new Error(`Backend responded with status ${response.status}`)
      }
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.message || 'The server could not clear candidate records.')
      }
    } catch (error) {
      if (error instanceof Error) throw error
      throw new Error('Unable to clear candidate records from Google Sheets.')
    }
  }

  localStorage.removeItem(LEGACY_SUBMISSIONS_KEY)
  localStorage.removeItem(LOCAL_SUBMISSIONS_KEY)
}
