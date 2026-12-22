import { PROGRAM_INFO } from '@/lib/constants'
import { centralAuth } from '@/services/central-client'
import { normalizePhone, sanitizeText } from '@/lib/utils'
import {
  generateCandidateApplicationPdfBase64,
  generateUndertakingAgreementPdfBase64,
} from '@/services/pdfGenerator'
import {
  ApplicationFormValues,
  ExtraCurricularDetails,
  RecruiterCandidateRecord,
  RegisteredUser,
  SubmissionResult,
} from '@/types/application'

const LOCAL_SUBMISSIONS_KEY = 'trustgrid_local_submissions_v2'
const LEGACY_SUBMISSIONS_KEY = 'trustgrid_local_submissions_v1'
const RATE_LIMIT_KEY = 'trustgrid_last_submit_ts_v1'
const RATE_LIMIT_WINDOW_MS = 15_000

async function getClientIpAddress(): Promise<string | null> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 1500)
  let response: Response
  try {
    response = await fetch('/api/client-ip', {
      cache: 'no-store',
      signal: controller.signal,
    })
  } catch {
    return null
  } finally {
    window.clearTimeout(timeoutId)
  }
  if (!response.ok) return null

  let result: unknown
  try {
    result = await response.json()
  } catch {
    return null
  }
  if (
    typeof result !== 'object' ||
    result === null ||
    !('ipAddress' in result) ||
    typeof result.ipAddress !== 'string' ||
    !result.ipAddress.trim()
  ) {
    return null
  }
  return result.ipAddress.trim()
}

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

export async function createApplicationDraft(details: {
  fullName: string
  email: string
  mobileNumber: string
}): Promise<string> {
  const result = await centralAuth.sheet({
    action: 'createApplicationDraft',
    personalDetails: details,
  })
  if (!result.success || !result.applicationId) {
    throw new Error(result.message || 'The server could not create your draft.')
  }
  return String(result.applicationId)
}

export async function sendUndertakingAcceptanceEmail(
  values: ApplicationFormValues,
  draftApplicationId: string | undefined,
  logoSrc = '/trustgrid-logo.png'
): Promise<{ emailSent: boolean; emailQueued: boolean; message?: string }> {
  if (!draftApplicationId) {
    throw new Error('Your application draft is missing. Please restart the application.')
  }
  const agreementIpAddress = await getClientIpAddress()

  const acceptedValues: ApplicationFormValues = {
    ...values,
    undertakingAccepted: true,
    declarationAccepted: true,
  }
  const undertakingPdfBase64 = await generateUndertakingAgreementPdfBase64(
    acceptedValues,
    draftApplicationId,
    new Date().toISOString(),
    logoSrc
  )

  const result = await centralAuth.sheet({
    action: 'sendUndertakingEmail',
    applicationId: draftApplicationId,
    personalDetails: {
      fullName: sanitizeText(values.fullName),
      email: sanitizeText(values.email).toLowerCase(),
      mobileNumber: normalizePhone(values.mobileNumber),
    },
    agreement: { ipAddress: agreementIpAddress },
    undertakingPdf: {
      fileName: `${draftApplicationId}-Undertaking-Consent.pdf`,
      mimeType: 'application/pdf',
      base64: undertakingPdfBase64,
    },
  })
  if (!result.success || result.consentRecorded !== true) {
    throw new Error(result.message || 'The undertaking email request was not accepted.')
  }
  return {
    emailSent: result.emailStatus?.sent === true,
    emailQueued: result.emailStatus?.queued === true,
    message: result.emailStatus?.message || result.message,
  }
}

function sanitizePayload(
  values: ApplicationFormValues,
  generatedPdfBase64: string | undefined,
  undertakingPdfBase64: string
) {
  const serializeAsset = (asset: ApplicationFormValues['photoFile']) =>
    asset
      ? {
          fileName: sanitizeText(asset.fileName),
          mimeType: asset.mimeType,
          size: asset.size,
          base64: asset.base64,
        }
      : null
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
        medium: sanitizeText(values.tenthMedium),
        marksObtained: Number(values.tenthMarksObtained),
        totalMarks: Number(values.tenthTotalMarks),
        scoreType: 'Percentage',
        score: Number(values.tenthPercentage),
      },
      twelfth: {
        institutionName: sanitizeText(values.twelfthInstitutionName),
        board: sanitizeText(values.twelfthBoard),
        stream: sanitizeText(values.twelfthStream),
        passingYear: Number(values.twelfthPassingYear),
        percentage: Number(values.twelfthPercentage),
        marksObtained: Number(values.twelfthMarksObtained),
        totalMarks: Number(values.twelfthTotalMarks),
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
      semesterCgpas: values.semesterCgpas.map((value) => (value === '' ? '' : Number(value))),
      mpcMarks: values.mpcMarks,
      entranceExams: {
        ...values.entranceExams,
        otherExamName: sanitizeText(values.entranceExams.otherExamName || ''),
      },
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
    extraCurricularFiles: values.extraCurricularFiles.map((file) => ({
      fileName: sanitizeText(file.fileName),
      mimeType: file.mimeType,
      size: file.size,
      base64: file.base64,
    })),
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
        ? serializeAsset(values.photoFile)
        : null,
      resume: serializeAsset(values.resumeFile),
      academicDocuments: {
        tenthMarksheet: serializeAsset(values.tenthMarksheetFile),
        tenthTransferCertificate: serializeAsset(values.tenthTransferCertificateFile),
        twelfthMarksheet: serializeAsset(values.twelfthMarksheetFile),
        twelfthTransferCertificate: serializeAsset(values.twelfthTransferCertificateFile),
      },
      extraCurricularFiles: values.extraCurricularFiles.map((file) => ({
        fileName: sanitizeText(file.fileName),
        mimeType: file.mimeType,
        size: file.size,
        base64: file.base64,
      })),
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
  let generatedPdfBase64: string
  try {
    generatedPdfBase64 = await generateCandidateApplicationPdfBase64(
      values,
      preAssignedId,
      submissionTimestamp,
      logoSrc
    )
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown PDF generation error.'
    throw new Error(`Unable to generate your application PDF. ${reason}`)
  }

  let undertakingPdfBase64: string
  try {
    undertakingPdfBase64 = await generateUndertakingAgreementPdfBase64(
      values,
      preAssignedId,
      submissionTimestamp,
      logoSrc
    )
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown PDF generation error.'
    throw new Error(`Unable to generate your signed Undertaking Agreement PDF. ${reason}`)
  }

  const sanitized = sanitizePayload(values, generatedPdfBase64, undertakingPdfBase64)
  const uploadedFiles = [
    values.photoFile,
    values.resumeFile,
    values.tenthMarksheetFile,
    values.tenthTransferCertificateFile,
    values.twelfthMarksheetFile,
    values.twelfthTransferCertificateFile,
    ...values.extraCurricularFiles,
  ]
  const totalUploadBytes = uploadedFiles.reduce((total, file) => total + (file?.size || 0), 0)
  if (totalUploadBytes > 20 * 1024 * 1024) {
    throw new Error('Your selected uploads exceed the 20 MB combined limit. Remove or compress files and retry.')
  }

  const result = await centralAuth.sheet({
    action: 'submitApplication',
    draftApplicationId,
    payload: sanitized,
  })
  if (!result.success) {
    throw new Error(result.message || 'Submission rejected by server validation.')
  }

  localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))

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
    generatedPdfDownloadUrl: result.generatedPdfDownloadUrl || '',
    applicationSnapshot: snapshotCopy,
    mode: 'live',
    emailStatus: result.emailStatus,
    message: result.message,
  }
}

export async function fetchRecruiterCandidates(): Promise<{
  candidates: RecruiterCandidateRecord[]
  source: 'live'
}> {
  const data = await centralAuth.sheet({ action: 'listApplications' })
  if (!data.success || !Array.isArray(data.applications)) {
    throw new Error(data.message || 'Google Sheets returned an invalid applicant list.')
  }
  return { candidates: data.applications, source: 'live' }
}

/** Everyone who registered, whether or not they finished the application. */
export async function fetchRegisteredUsers(): Promise<{
  users: RegisteredUser[]
  warnings: string[]
}> {
  const data = await centralAuth.sheet({ action: 'listRegisteredUsers' })
  if (!data.success || !Array.isArray(data.users)) {
    throw new Error(data.message || 'Registered users could not be loaded.')
  }
  return { users: data.users, warnings: data.warnings ?? [] }
}

export async function deleteRecruiterCandidate(applicationId: string): Promise<void> {
  const existing = getLocalSubmissions().filter(
    (c) => c.applicationId !== applicationId
  )
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(existing))

  await centralAuth.sheet({ action: 'deleteApplication', applicationId })
}

export async function clearAllRecruiterCandidates(): Promise<void> {
  const result = await centralAuth.sheet({ action: 'clearAllApplications' })
  if (!result.success) {
    throw new Error(result.message || 'The server could not clear candidate records.')
  }

  localStorage.removeItem(LEGACY_SUBMISSIONS_KEY)
  localStorage.removeItem(LOCAL_SUBMISSIONS_KEY)
}
