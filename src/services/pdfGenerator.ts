import { jsPDF } from 'jspdf'
import { PROGRAM_INFO } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import { SubmissionResult } from '@/types/application'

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
        ctx.drawImage(img, 0, 0, 128, 128)
        resolve(canvas.toDataURL('image/png'))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export async function downloadAcknowledgementPdf(
  submission: SubmissionResult,
  logoSrc: string
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  // Header Banner
  doc.setFillColor(15, 23, 42) // #0F172A
  doc.rect(0, 0, 210, 44, 'F')

  doc.setFillColor(37, 99, 235) // #2563EB accent strip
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

  // Title
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('OFFICIAL APPLICATION ACKNOWLEDGEMENT', 16, 62)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text(
    'This document confirms that your candidate profile and supporting credentials were received by TRUSTGRID.AI Talent Engineering.',
    16,
    70,
    { maxWidth: 178 }
  )

  // Application ID Highlight Box
  doc.setFillColor(241, 245, 249)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(16, 82, 178, 26, 3, 3, 'FD')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text('VERIFIED APPLICATION ID', 22, 91)

  doc.setFontSize(16)
  doc.setTextColor(37, 99, 235)
  doc.text(submission.applicationId, 22, 101)

  doc.setFontSize(9)
  doc.setTextColor(16, 185, 129)
  doc.text('STATUS: SUBMITTED & VERIFIED', 135, 96)

  // Details Table
  const rows: [string, string][] = [
    ['Candidate Name', submission.candidateName],
    ['Email Address', submission.email],
    ['Program Name', submission.programName],
    ['Target Role', submission.position],
    ['Submission Date', formatDateReadable(submission.timestamp)],
    ['Timestamp (UTC)', submission.timestamp],
    ['Pipeline Mode', submission.mode === 'live' ? 'Production ATS (Google Sheets + Drive)' : 'Local Evaluation Mode'],
  ]

  let y = 122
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
    doc.text(value, 76, y + 1.5, { maxWidth: 114 })
    y += 11
  })

  // Footer
  doc.setDrawColor(226, 232, 240)
  doc.line(16, 260, 194, 260)
  doc.setFontSize(8.5)
  doc.setTextColor(100, 116, 139)
  doc.text(
    `Generated automatically by TRUSTGRID.AI Recruitment Platform • ${PROGRAM_INFO.supportEmail}`,
    16,
    268
  )
  doc.text('Retain this acknowledgement for technical assessment & interview verification.', 16, 274)

  doc.save(`${submission.applicationId}-Acknowledgement.pdf`)
}
