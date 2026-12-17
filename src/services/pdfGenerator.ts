import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { PROGRAM_INFO } from '@/lib/constants'
import { UNDERTAKING_CLAUSES } from '@/lib/undertaking'
import { formatDateReadable } from '@/lib/utils'
import { ApplicationFormValues, SubmissionResult } from '@/types/application'

async function loadImageAsPngDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 128
        canvas.height = 128
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(null)
          return
        }
        const scale = Math.min(128 / img.width, 128 / img.height)
        const width = img.width * scale
        const height = img.height * scale
        ctx.drawImage(img, (128 - width) / 2, (128 - height) / 2, width, height)
        resolve(canvas.toDataURL('image/png'))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function addFooters(doc: jsPDF) {
  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p)
    doc.setDrawColor(226, 232, 240)
    doc.line(15, 280, 195, 280)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(37, 99, 235)
    doc.text('TRUSTGRID.AI', 15, 286)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text(
      `SDE/FDE Skill Acceleration Internship 2028 • Confidential Candidate Profile`,
      42,
      286
    )
    doc.text(`Page ${p} of ${totalPages}`, 178, 286)
  }
}

export async function buildCandidateApplicationPdf(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  logoSrc: string
): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  let y = 52

  // Branded Header Banner on Page 1
  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, 210, 42, 'F')
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 42, 210, 2.5, 'F')

  const logoPng = await loadImageAsPngDataUrl(logoSrc)
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', 15, 9, 24, 24)
  }
  const candidatePhoto = values.photoFile?.previewUrl
    ? await loadImageAsPngDataUrl(values.photoFile.previewUrl)
    : null
  if (candidatePhoto) doc.addImage(candidatePhoto, 'PNG', 155, 9, 20, 24)
  const applicationQr = await QRCode.toDataURL(applicationId, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 128,
  })
  doc.addImage(applicationQr, 'PNG', 179, 9, 22, 22)

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('TRUSTGRID.AI', logoPng ? 44 : 15, 18)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(191, 219, 254)
  doc.text(PROGRAM_INFO.programName, logoPng ? 44 : 15, 25)
  doc.text(PROGRAM_INFO.position, logoPng ? 44 : 15, 31)

  // Application ID Pill
  doc.setFillColor(239, 246, 255)
  doc.setDrawColor(191, 219, 254)
  doc.roundedRect(15, y, 180, 18, 2.5, 2.5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(71, 85, 105)
  doc.text('APPLICATION ID', 20, y + 6.5)
  doc.text('SUBMISSION TIMESTAMP', 120, y + 6.5)

  doc.setFontSize(12)
  doc.setTextColor(37, 99, 235)
  doc.text(applicationId, 20, y + 13.5)
  doc.setFontSize(9.5)
  doc.setTextColor(15, 23, 42)
  doc.text(`${formatDateReadable(timestamp)} (${new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`, 120, y + 13.5)
  y += 26

  const ensureSpace = (needed = 16) => {
    if (y + needed > 272) {
      doc.addPage()
      y = 18
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(14)
    doc.setFillColor(241, 245, 249)
    doc.rect(15, y, 180, 7.5, 'F')
    doc.setFillColor(37, 99, 235)
    doc.rect(15, y, 2.2, 7.5, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(15, 23, 42)
    doc.text(title.toUpperCase(), 20, y + 5.2)
    y += 11
  }

  const drawKeyValue = (label: string, value: string) => {
    const cleanVal = value && value.trim().length > 0 ? value.trim() : '—'
    const lines = doc.splitTextToSize(cleanVal, 122) as string[]
    const blockHeight = Math.max(6, lines.length * 4.6)
    ensureSpace(blockHeight + 2)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.8)
    doc.setTextColor(71, 85, 105)
    doc.text(label, 17, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(lines, 72, y)
    y += blockHeight + 1.5
  }

  // 1. Candidate Information
  drawSectionHeading('Candidate Information')
  drawKeyValue('Full Name', values.fullName)
  drawKeyValue('Email Address', values.email)
  drawKeyValue('Mobile Number', values.mobileNumber)
  if (values.alternateMobileNumber) drawKeyValue('Alternate Mobile', values.alternateMobileNumber)
  drawKeyValue('Gender / DOB', `${values.gender} • ${values.dateOfBirth}`)
  drawKeyValue(
    'Location',
    `${values.currentAddress}, ${values.city}, ${values.state}, ${values.country} - ${values.pincode}`
  )
  drawKeyValue('LinkedIn URL', values.linkedinUrl)
  drawKeyValue('GitHub URL', values.githubUrl)
  if (values.portfolioUrl) drawKeyValue('Portfolio URL', values.portfolioUrl)

  // 2. Academic Details
  drawSectionHeading('Academic Details')
  drawKeyValue(
    '10th Standard',
    `${values.tenthSchoolName} (${values.tenthBoard}, ${values.tenthPassingYear}) — ${values.tenthMarksObtained}/${values.tenthTotalMarks} (${values.tenthPercentage}%), Medium: ${values.tenthMedium}`
  )
  drawKeyValue(
    '12th / Diploma',
    `${values.twelfthInstitutionName} (${values.twelfthBoard}, ${values.twelfthStream}, ${values.twelfthPassingYear}) — ${values.twelfthMarksObtained}/${values.twelfthTotalMarks} (${values.twelfthPercentage}%) • MPE Cut-Off: ${values.mpeCutOff}/200`
  )
  drawKeyValue(
    'Undergraduate',
    `${values.ugDegree} in ${values.ugBranch}, ${values.ugCollegeName} (${values.ugUniversity}) — CGPA: ${values.ugCgpa}, Passing: ${values.ugPassingYear}`
  )
  if (values.pgCollegeName || values.pgDegree) {
    drawKeyValue(
      'Postgraduate',
      `${values.pgDegree || ''} ${values.pgBranch || ''} at ${values.pgCollegeName || ''} (CGPA: ${values.pgCgpa || '—'})`
    )
  }
  drawKeyValue(
    'Backlogs & Gap',
    `Current Backlogs: ${values.currentBacklogs} • History: ${values.historyOfBacklogs} • Academic Gap: ${values.academicGap}`
  )
  const semesterScores = (values.semesterCgpas || [])
    .map((cgpa, index) => (cgpa === '' ? '' : `Sem ${index + 1}: ${cgpa}`))
    .filter(Boolean)
  drawKeyValue('Semester-wise CGPA', semesterScores.join(' • ') || 'Not provided')
  const mpcMarks = values.mpcMarks
  if (mpcMarks) {
    drawKeyValue(
      'MPC Subject Marks',
      `Mathematics ${mpcMarks.mathematicsObtained}/${mpcMarks.mathematicsTotal} • Physics ${mpcMarks.physicsObtained}/${mpcMarks.physicsTotal} • Chemistry ${mpcMarks.chemistryObtained}/${mpcMarks.chemistryTotal} • English ${mpcMarks.englishObtained}/${mpcMarks.englishTotal} • Computer Science ${mpcMarks.computerScienceObtained}/${mpcMarks.computerScienceTotal}`
    )
  }
  const entrance = values.entranceExams
  drawKeyValue(
    'Entrance Examinations',
    entrance?.examTypes?.includes('Not Attempted')
      ? 'Not Attempted'
      : (entrance?.examTypes || []).map((exam) => {
          if (exam === 'JEE Main') {
            return `JEE Main ${entrance.jeeMainYear}: attempt ${entrance.jeeMainAttempt}, percentile ${entrance.jeeMainPercentile}, score ${entrance.jeeMainScore}, AIR ${entrance.jeeMainRank}`
          }
          if (exam === 'JEE Advanced') {
            return `JEE Advanced ${entrance.jeeAdvancedYear}: score ${entrance.jeeAdvancedScore}, rank ${entrance.jeeAdvancedRank}`
          }
          if (exam === 'BITSAT') return `BITSAT ${entrance.bitsatYear}: score ${entrance.bitsatScore}`
          if (exam === 'Other') {
            return `${entrance.otherExamName}: score ${entrance.otherExamScore}, rank ${entrance.otherExamRank}`
          }
          return exam
        }).join(' • ') || 'Not provided'
  )
  drawKeyValue('Academic Documents', [
    values.tenthMarksheetFile?.fileName,
    values.tenthTransferCertificateFile?.fileName,
    values.twelfthMarksheetFile?.fileName,
    values.twelfthTransferCertificateFile?.fileName,
  ].filter(Boolean).join(', ') || 'Not provided')

  // 3. Technical Skills
  drawSectionHeading('Technical Skills')
  drawKeyValue('Programming Languages', (values.programmingLanguages || []).join(', '))
  const stackSkills = [
    ...(values.frontendSkills || []),
    ...(values.backendSkills || []),
    ...(values.databaseSkills || []),
    ...(values.cloudSkills || []),
    ...(values.devopsSkills || []),
    ...(values.aiMlSkills || []),
    ...(values.customSkills || []),
  ]
  drawKeyValue('Technical Stack', stackSkills.join(', '))
  if (values.frameworksKnown) drawKeyValue('Frameworks', values.frameworksKnown)
  if (values.certifications) drawKeyValue('Certifications', values.certifications)
  if (values.extraCurricularFiles.length) {
    drawKeyValue('Activity Certificates', values.extraCurricularFiles.map((file) => file.fileName).join(', '))
  }
  if (values.openSourceContributions) drawKeyValue('Open Source', values.openSourceContributions)

  // 4. Extra Curricular Activities
  const extra = values.extraCurricular || {}
  const extraPairs: [string, string | undefined][] = [
    ['Leadership Positions', extra.leadershipPositions],
    ['Clubs & Chapters', extra.clubsChapters],
    ['Hackathons Participated', extra.hackathonsParticipated],
    ['Technical Events', extra.technicalEvents],
    ['Workshops Attended', extra.workshopsAttended],
    ['Competitions Won', extra.competitionsWon],
    ['Sports Participation', extra.sportsParticipation],
    ['Volunteer Activities', extra.volunteerActivities],
    ['NSS / NCC', extra.nssNccParticipation],
    ['Awards & Achievements', extra.awardsAchievements],
    ['Research Publications', extra.researchPublications],
    ['Patents', extra.patents],
    ['Additional Activities', extra.additionalActivities],
  ].filter(([, val]) => Boolean(val && val.trim().length > 0)) as [string, string][]

  drawSectionHeading('Extra Curricular Activities')
  if (extraPairs.length === 0) {
    drawKeyValue('Activities', 'None provided')
  } else {
    extraPairs.forEach(([k, v]) => drawKeyValue(k, v || ''))
  }

  // 5. Projects
  drawSectionHeading('Projects')
  if (!values.projects || values.projects.length === 0) {
    drawKeyValue('Projects', 'No projects listed')
  } else {
    values.projects.forEach((p, idx) => {
      drawKeyValue(
        `Project ${idx + 1}`,
        `${p.title} (${p.techStack}) • Role: ${p.role} • Duration: ${p.duration}\n${p.description}`
      )
    })
  }

  // 6. Experience
  drawSectionHeading('Experience & Assessment')
  if (values.internships?.length) {
    values.internships.forEach((i, idx) =>
      drawKeyValue(`Internship ${idx + 1}`, `${i.companyName} — ${i.role} (${i.duration})`)
    )
  } else {
    drawKeyValue('Internships', 'None')
  }
  if (values.workExperiences?.length) {
    values.workExperiences.forEach((w, idx) =>
      drawKeyValue(`Work ${idx + 1}`, `${w.companyName} — ${w.designation} (${w.duration})`)
    )
  } else {
    drawKeyValue('Work Experience', 'None')
  }
  drawKeyValue(
    'Assessment Preferences',
    `Rating: ${values.problemSolvingRating || '—'} • Domain: ${values.preferredDomain || '—'} • Mode: ${values.preferredWorkMode || '—'} • Joining: ${values.availableJoiningDate || '—'}`
  )

  // 7. Declaration
  drawSectionHeading('Declaration')
  drawKeyValue(
    'Undertaking & Consent',
    'Candidate accepted all TRUSTGRID.AI Undertaking, Consent, Release & Indemnity terms.'
  )
  drawKeyValue(
    'Internship Evaluation Process',
    values.declarationAccepted
      ? 'Accepted: I agree to participate in the evaluation process for the internship.'
      : 'Not accepted'
  )
  drawKeyValue('Digital Signature', values.digitalSignature)
  drawKeyValue('Submission Date', values.submissionDate)

  addFooters(doc)
  return doc
}

export async function buildUndertakingAgreementPdf(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  logoSrc = '/trustgrid-logo.png'
): Promise<jsPDF> {
  if (values.undertakingAccepted !== true || values.declarationAccepted !== true) {
    throw new Error('The accepted undertaking and consent are required to create this PDF.')
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 16
  const contentWidth = pageWidth - margin * 2
  let y = 50

  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, pageWidth, 38, 'F')
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 38, pageWidth, 2, 'F')
  const logoPng = await loadImageAsPngDataUrl(logoSrc)
  if (logoPng) {
    doc.setFillColor(255, 255, 255)
    doc.setDrawColor(226, 232, 240)
    doc.roundedRect(margin, 5, 28, 28, 3, 3, 'FD')
    doc.addImage(logoPng, 'PNG', margin + 1, 6, 26, 26)
  }
  const brandTextX = logoPng ? margin + 34 : margin
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text('TRUSTGRID.AI', brandTextX, 17)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(191, 219, 254)
  doc.text(PROGRAM_INFO.programName, brandTextX, 25)
  doc.text(PROGRAM_INFO.position, brandTextX, 31)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(15, 23, 42)
  doc.text('CANDIDATE UNDERTAKING & CONSENT AGREEMENT', margin, y)
  y += 9

  const writeParagraph = (text: string, fontSize = 9, bold = false) => {
    const lineHeight = 4.5
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(fontSize)
    doc.setTextColor(bold ? 15 : 51, bold ? 23 : 65, bold ? 42 : 85)
    const lines = doc.splitTextToSize(text, contentWidth) as string[]
    const height = Math.max(lineHeight, lines.length * lineHeight)
    if (y + height > 273) {
      doc.addPage()
      y = 18
    }
    doc.text(lines, margin, y)
    y += height + 2
  }

  const displayApplicationId = applicationId.includes('PENDING')
    ? 'Assigned when the application is received'
    : applicationId

  writeParagraph(`Application ID: ${displayApplicationId}`, 9, true)
  writeParagraph(`Candidate: ${values.fullName}`, 9, true)
  writeParagraph(`Email: ${values.email}    Mobile: ${values.mobileNumber}`, 9)
  writeParagraph(`Program: ${PROGRAM_INFO.programName}`, 9)
  y += 2

  UNDERTAKING_CLAUSES.forEach((clause) => {
    writeParagraph(clause.title, 10, true)
    writeParagraph(clause.body)
  })

  y += 3
  const hasDigitalSignature = Boolean(values.digitalSignature.trim())
  writeParagraph(
    hasDigitalSignature ? 'CANDIDATE ACCEPTANCE RECORD' : 'CANDIDATE CONSENT ACKNOWLEDGMENT',
    11,
    true
  )
  writeParagraph('Decision: ACCEPTED', 9, true)
  writeParagraph('Consent: Accepted for the evaluation process for the internship.', 9)
  writeParagraph(
    `Digital signature: ${
      hasDigitalSignature ? values.digitalSignature : 'Pending final application submission'
    }`,
    9,
    true
  )
  writeParagraph(`Submission date: ${values.submissionDate}`, 9)
  writeParagraph(
    `Submission timestamp: ${formatDateReadable(timestamp)} (${new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })})`,
    9
  )

  const totalPages = doc.getNumberOfPages()
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page)
    doc.setDrawColor(226, 232, 240)
    doc.line(margin, 280, pageWidth - margin, 280)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text('TRUSTGRID.AI - Candidate Undertaking & Consent Agreement', margin, 286)
    doc.text(`Page ${page} of ${totalPages}`, pageWidth - margin - 18, 286)
  }

  return doc
}

export async function generateUndertakingAgreementPdfBase64(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  logoSrc = '/trustgrid-logo.png'
): Promise<string> {
  const doc = await buildUndertakingAgreementPdf(values, applicationId, timestamp, logoSrc)
  const dataUri = doc.output('datauristring')
  const commaIndex = dataUri.indexOf(',')
  if (commaIndex === -1) throw new Error('Could not encode the undertaking PDF.')
  return dataUri.slice(commaIndex + 1)
}

export async function downloadUndertakingAgreementPdf(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  logoSrc = '/trustgrid-logo.png'
): Promise<void> {
  const doc = await buildUndertakingAgreementPdf(values, applicationId, timestamp, logoSrc)
  doc.save(`${applicationId}-Undertaking-Agreement.pdf`)
}

export async function generateCandidateApplicationPdfBase64(
  values: ApplicationFormValues,
  applicationId: string,
  timestamp: string,
  logoSrc: string
): Promise<string> {
  const doc = await buildCandidateApplicationPdf(values, applicationId, timestamp, logoSrc)
  const dataUri = doc.output('datauristring')
  const commaIdx = dataUri.indexOf(',')
  return commaIdx !== -1 ? dataUri.slice(commaIdx + 1) : dataUri
}

export async function downloadAcknowledgementPdf(
  submission: SubmissionResult,
  logoSrc: string
) {
  if (submission.applicationSnapshot) {
    const doc = await buildCandidateApplicationPdf(
      submission.applicationSnapshot,
      submission.applicationId,
      submission.timestamp,
      logoSrc
    )
    doc.save(`${submission.applicationId}-Application.pdf`)
    return
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  doc.setFillColor(15, 23, 42)
  doc.rect(0, 0, 210, 44, 'F')
  doc.setFillColor(37, 99, 235)
  doc.rect(0, 44, 210, 2.5, 'F')

  const logoPng = await loadImageAsPngDataUrl(logoSrc)
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', 16, 10, 22, 22)
  }

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('TRUSTGRID.AI', logoPng ? 44 : 16, 20)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(148, 163, 184)
  doc.text(PROGRAM_INFO.programName, logoPng ? 44 : 16, 27)
  doc.text(`Position: ${PROGRAM_INFO.position}`, logoPng ? 44 : 16, 33)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('APPLICATION ACKNOWLEDGEMENT', 16, 62)

  const rows: [string, string][] = [
    ['Application ID', submission.applicationId],
    ['Candidate Name', submission.candidateName],
    ['Email Address', submission.email],
    ['Program Name', submission.programName],
    ['Submission Date', formatDateReadable(submission.timestamp)],
  ]

  let y = 78
  rows.forEach(([label, value], index) => {
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252)
      doc.rect(16, y - 5, 178, 10, 'F')
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.setTextColor(51, 65, 85)
    doc.text(label, 20, y + 1.5)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(value, 76, y + 1.5)
    y += 11
  })

  addFooters(doc)
  doc.save(`${submission.applicationId}-Acknowledgement.pdf`)
}
