import { z } from 'zod'
import { calculateAge } from '@/lib/utils'
import {
  GENDER_OPTIONS,
  PREFERRED_DOMAINS,
  PROBLEM_SOLVING_RATINGS,
  PROGRAM_INFO,
  WORK_MODES,
} from '@/lib/constants'
import { ApplicationFormValues } from '@/types/application'

const currentYear = new Date().getFullYear()

const rfcEmailRegex =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/

const fullNameRegex = /^[A-Za-z]+(?: [A-Za-z]+)*$/

const uploadedAssetSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().positive(),
  base64: z.string().min(1),
  previewUrl: z.string().optional(),
})

export const formZeroSchema = z.object({
  websiteTrap: z.string().max(0).optional(),
  fullName: z
    .string()
    .trim()
    .min(3, 'Please enter your full name (at least 3 characters).')
    .max(80, 'Full name should be 80 characters or fewer.')
    .regex(fullNameRegex, 'Please use letters and spaces only for your full name.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .regex(rfcEmailRegex, 'Please enter a valid email address (e.g. name@domain.com).'),
  mobileNumber: z
    .string()
    .trim()
    .refine((val) => /^\d{10,15}$/.test(val.replace(/[\s+\-()]/g, '')), {
      message: 'Please enter a valid 10 to 15 digit mobile number.',
    }),
})

function isValidDomainUrl(value: string, domain: string): boolean {
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
    const host = parsed.hostname.toLowerCase()
    return host === domain || host.endsWith(`.${domain}`)
  } catch {
    return false
  }
}

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const step1Schema = z.object({
  websiteTrap: z.string().max(0).optional(),
  fullName: z
    .string()
    .trim()
    .min(3, 'Full Name must be at least 3 characters')
    .max(80, 'Full Name must be 80 characters or fewer')
    .regex(fullNameRegex, 'Full Name must contain alphabets and single spaces only'),
  gender: z.enum(GENDER_OPTIONS, {
    required_error: 'Please select your gender',
  }),
  dateOfBirth: z
    .string()
    .min(1, 'Date of Birth is required')
    .refine((val) => calculateAge(val) >= 18, {
      message: 'Candidate must be at least 18 years old',
    }),
  email: z
    .string()
    .trim()
    .min(1, 'Email Address is required')
    .regex(rfcEmailRegex, 'Enter a valid RFC-compliant email address'),
  mobileNumber: z
    .string()
    .trim()
    .refine((val) => /^\d{10,15}$/.test(val.replace(/[\s+\-()]/g, '')), {
      message: 'Mobile Number must contain 10 to 15 digits',
    }),
  alternateMobileNumber: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^\d{10,15}$/.test(val.replace(/[\s+\-()]/g, '')),
      {
        message: 'Alternate Mobile Number must contain 10 to 15 digits',
      }
    ),
  currentAddress: z
    .string()
    .trim()
    .min(5, 'Current Address is required (min 5 characters)'),
  permanentAddress: z.string().trim().optional(),
  sameAsCurrentAddress: z.boolean().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  country: z.string().trim().min(2, 'Country is required'),
  pincode: z
    .string()
    .trim()
    .min(4, 'Valid Pincode / Postal Code is required')
    .max(12, 'Pincode is too long'),
  linkedinUrl: z
    .string()
    .trim()
    .min(1, 'Please enter your LinkedIn profile URL.')
    .refine((val) => isValidDomainUrl(val, 'linkedin.com'), {
      message: 'Please enter a valid LinkedIn profile URL.',
    }),
  githubUrl: z
    .string()
    .trim()
    .min(1, 'Please enter your GitHub profile URL.')
    .refine((val) => isValidDomainUrl(val, 'github.com'), {
      message: 'Please enter a valid GitHub profile URL.',
    }),
  portfolioUrl: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || isValidHttpsUrl(val), {
      message: 'Please enter a secure HTTPS portfolio URL (https://...).',
    }),
  photoFile: uploadedAssetSchema
    .nullable()
    .refine((val) => val !== null && val !== undefined, {
      message: 'Please upload your photograph (JPG, PNG, or WEBP).',
    })
    .refine(
      (val) =>
        !val ||
        ['image/jpeg', 'image/png', 'image/webp'].includes(val.mimeType),
      {
        message: 'Photo must be JPG, PNG, or WEBP format',
      }
    )
    .refine((val) => !val || val.size <= 5 * 1024 * 1024, {
      message: 'Photo must not exceed 5MB',
    }),
})

const yearSchema = (label: string, maxYear = currentYear) =>
  z.coerce
    .number({ invalid_type_error: `${label} passing year must be a number` })
    .int()
    .min(1990, 'Enter a valid year')
    .max(maxYear, `Passing year cannot exceed ${maxYear}`)

export const step2Schema = z
  .object({
    tenthSchoolName: z.string().trim().min(2, '10th School Name is required'),
    tenthBoard: z.string().trim().min(2, '10th Board is required'),
    tenthPassingYear: yearSchema('10th'),
    tenthPercentage: z.coerce
      .number({ invalid_type_error: 'Please enter your 10th Percentage' })
      .min(0, '10th Percentage must be between 0 and 100')
      .max(100, '10th Percentage must be between 0 and 100'),
    tenthMedium: z.string().trim().min(2, '10th medium of education is required'),
    tenthMarksObtained: z.coerce.number().min(0, '10th marks cannot be negative'),
    tenthTotalMarks: z.coerce.number().positive('Enter the 10th total marks'),
    tenthMarksheetFile: uploadedAssetSchema
      .nullable()
      .refine((value) => Boolean(value), 'Please upload your 10th marksheet.'),
    tenthTransferCertificateFile: uploadedAssetSchema.nullable().optional(),
    tenthScoreType: z.enum(['Percentage', 'CGPA']).optional(),
    tenthScore: z.coerce.number().optional(),

    twelfthInstitutionName: z
      .string()
      .trim()
      .min(2, '12th / Diploma Institution Name is required'),
    twelfthBoard: z.string().trim().min(2, '12th / Diploma Board is required'),
    twelfthStream: z.string().trim().min(2, '12th stream is required'),
    twelfthPassingYear: yearSchema('12th / Diploma'),
    twelfthPercentage: z.coerce
      .number({ invalid_type_error: 'Please enter your 12th Percentage' })
      .min(0, '12th Percentage must be between 0 and 100')
      .max(100, '12th Percentage must be between 0 and 100'),
    twelfthMarksObtained: z.coerce.number().min(0, '12th marks cannot be negative'),
    twelfthTotalMarks: z.coerce.number().positive('Enter the 12th total marks'),
    twelfthMarksheetFile: uploadedAssetSchema
      .nullable()
      .refine((value) => Boolean(value), 'Please upload your 12th marksheet.'),
    twelfthTransferCertificateFile: uploadedAssetSchema.nullable().optional(),
    mpeCutOff: z.coerce
      .number({ invalid_type_error: 'Please enter your MPE Cut-Off (0–200)' })
      .min(0, 'MPE Cut-Off must be between 0 and 200')
      .max(200, 'MPE Cut-Off must be between 0 and 200'),
    twelfthScoreType: z.enum(['Percentage', 'CGPA']).optional(),
    twelfthScore: z.coerce.number().optional(),

    ugCollegeName: z.string().trim().min(2, 'Undergraduate College Name is required'),
    ugUniversity: z.string().trim().min(2, 'Undergraduate University is required'),
    ugDegree: z.string().trim().min(2, 'Degree is required'),
    ugBranch: z.string().trim().min(2, 'Branch / Specialization is required'),
    ugCgpa: z.coerce
      .number({ invalid_type_error: 'UG CGPA is required' })
      .min(0, 'CGPA must be between 0 and 10')
      .max(10, 'CGPA must be between 0 and 10'),
    ugPassingYear: yearSchema('Undergraduate', PROGRAM_INFO.cohortYear),

    pgCollegeName: z.string().trim().optional(),
    pgUniversity: z.string().trim().optional(),
    pgDegree: z.string().trim().optional(),
    pgBranch: z.string().trim().optional(),
    pgCgpa: z
      .union([z.coerce.number().min(0).max(10), z.literal('')])
      .optional(),
    pgPassingYear: z
      .union([
        z.coerce
          .number()
          .int()
          .min(1995)
          .max(PROGRAM_INFO.cohortYear, `Passing year cannot exceed ${PROGRAM_INFO.cohortYear}`),
        z.literal(''),
      ])
      .optional(),

    currentBacklogs: z.coerce
      .number({ invalid_type_error: 'Specify current backlogs (0 if none)' })
      .int()
      .min(0, 'Cannot be negative')
      .max(20),
    historyOfBacklogs: z.enum(['No', 'Yes']),
    academicGap: z.enum(['No', 'Yes']),
    semesterCgpas: z.array(z.union([z.literal(''), z.coerce.number().min(0).max(10)])).max(8),
    mpcMarks: z
      .object({
        mathematicsObtained: z.union([z.literal(''), z.coerce.number().min(0)]),
        mathematicsTotal: z.union([z.literal(''), z.coerce.number().min(0)]),
        physicsObtained: z.union([z.literal(''), z.coerce.number().min(0)]),
        physicsTotal: z.union([z.literal(''), z.coerce.number().min(0)]),
        chemistryObtained: z.union([z.literal(''), z.coerce.number().min(0)]),
        chemistryTotal: z.union([z.literal(''), z.coerce.number().min(0)]),
        englishObtained: z.union([z.literal(''), z.coerce.number().min(0)]),
        englishTotal: z.union([z.literal(''), z.coerce.number().min(0)]),
        computerScienceObtained: z.union([z.literal(''), z.coerce.number().min(0)]),
        computerScienceTotal: z.union([z.literal(''), z.coerce.number().min(0)]),
      })
      .superRefine((marks, ctx) => {
        ;[
          ['mathematics', 'Mathematics'],
          ['physics', 'Physics'],
          ['chemistry', 'Chemistry'],
          ['english', 'English'],
          ['computerScience', 'Computer Science'],
        ].forEach(([key, label]) => {
          const obtained = marks[`${key}Obtained` as keyof typeof marks]
          const total = marks[`${key}Total` as keyof typeof marks]
          if (obtained !== '' && Number(obtained) > 0 && (total === '' || Number(total) <= 0)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [`${key}Total`],
              message: `Enter the total ${label} marks.`,
            })
          }
          if (obtained !== '' && total !== '' && Number(obtained) > Number(total)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [`${key}Obtained`],
              message: `${label} marks cannot exceed the total.`,
            })
          }
        })
      }),
    entranceExams: z
      .object({
        examTypes: z
          .array(z.enum(['JEE Main', 'JEE Advanced', 'BITSAT', 'Other', 'Not Attempted']))
          .min(1, 'Select an entrance exam or Not Attempted.'),
        jeeMainYear: z.union([z.literal(''), z.coerce.number().int().min(1990).max(currentYear)]).optional(),
        jeeMainAttempt: z.union([z.literal(''), z.coerce.number().int().min(1).max(10)]).optional(),
        jeeMainPercentile: z.union([z.literal(''), z.coerce.number().min(0).max(100)]).optional(),
        jeeMainScore: z.union([z.literal(''), z.coerce.number().min(0)]).optional(),
        jeeMainRank: z.union([z.literal(''), z.coerce.number().int().positive()]).optional(),
        jeeAdvancedYear: z.union([z.literal(''), z.coerce.number().int().min(1990).max(currentYear)]).optional(),
        jeeAdvancedScore: z.union([z.literal(''), z.coerce.number().min(0)]).optional(),
        jeeAdvancedRank: z.union([z.literal(''), z.coerce.number().int().positive()]).optional(),
        bitsatYear: z.union([z.literal(''), z.coerce.number().int().min(1990).max(currentYear)]).optional(),
        bitsatScore: z.union([z.literal(''), z.coerce.number().min(0)]).optional(),
        otherExamName: z.string().trim().optional(),
        otherExamScore: z.union([z.literal(''), z.coerce.number().min(0)]).optional(),
        otherExamRank: z.union([z.literal(''), z.coerce.number().int().positive()]).optional(),
      })
      .superRefine((exam, ctx) => {
        const requiredByExam: Record<string, (keyof typeof exam)[]> = {
          'JEE Main': ['jeeMainYear', 'jeeMainAttempt', 'jeeMainPercentile', 'jeeMainScore', 'jeeMainRank'],
          'JEE Advanced': ['jeeAdvancedYear', 'jeeAdvancedScore', 'jeeAdvancedRank'],
          BITSAT: ['bitsatYear', 'bitsatScore'],
          Other: ['otherExamName', 'otherExamScore', 'otherExamRank'],
        }
        exam.examTypes.forEach((type) => {
          ;(requiredByExam[type] || []).forEach((key) => {
            if (exam[key] === '' || exam[key] === undefined || exam[key] === null) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: [key],
                message: `${String(key).replace(/([A-Z])/g, ' $1')} is required for ${type}.`,
              })
            }
          })
        })
      }),
    resumeFile: uploadedAssetSchema
      .nullable()
      .refine((val) => val !== null && val !== undefined, {
        message: 'Resume upload (PDF, max 10MB) is required',
      })
      .refine((val) => !val || val.mimeType === 'application/pdf', {
        message: 'Resume must be a PDF document',
      })
      .refine((val) => !val || val.size <= 10 * 1024 * 1024, {
        message: 'Resume must not exceed 10MB',
      }),
  })
  .superRefine((data, ctx) => {
    if (data.tenthMarksObtained > data.tenthTotalMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tenthMarksObtained'],
        message: '10th marks obtained cannot exceed total marks.',
      })
    }
    if (data.twelfthMarksObtained > data.twelfthTotalMarks) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['twelfthMarksObtained'],
        message: '12th marks obtained cannot exceed total marks.',
      })
    }
    if (
      data.tenthTotalMarks > 0 &&
      Math.abs((data.tenthMarksObtained / data.tenthTotalMarks) * 100 - data.tenthPercentage) > 0.01
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tenthPercentage'],
        message: '10th percentage must match marks obtained and total marks.',
      })
    }
    if (
      data.twelfthTotalMarks > 0 &&
      Math.abs((data.twelfthMarksObtained / data.twelfthTotalMarks) * 100 - data.twelfthPercentage) > 0.01
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['twelfthPercentage'],
        message: '12th percentage must match marks obtained and total marks.',
      })
    }
  })

const optionalCodingUrl = (label: string) =>
  z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val) return true
        try {
          const parsed = new URL(val)
          return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        } catch {
          return false
        }
      },
      { message: `${label} must be a valid URL` }
    )

export const step3Schema = z
  .object({
    programmingLanguages: z
      .array(z.string())
      .min(3, 'Please select at least 3 programming languages.'),
    frontendSkills: z.array(z.string()),
    backendSkills: z.array(z.string()),
    databaseSkills: z.array(z.string()),
    cloudSkills: z.array(z.string()),
    devopsSkills: z.array(z.string()),
    aiMlSkills: z.array(z.string()),
    customSkills: z.array(z.string()).optional(),
    frameworksKnown: z.string().trim().optional(),
    openSourceContributions: z.string().trim().optional(),
    certifications: z.string().trim().optional(),
    leetcodeUrl: optionalCodingUrl('LeetCode URL'),
    hackerrankUrl: optionalCodingUrl('HackerRank URL'),
    codechefUrl: optionalCodingUrl('CodeChef URL'),
    codeforcesUrl: optionalCodingUrl('Codeforces URL'),
  })
  .superRefine((data, ctx) => {
    const totalSkills =
      data.programmingLanguages.length +
      data.frontendSkills.length +
      data.backendSkills.length +
      data.databaseSkills.length +
      data.cloudSkills.length +
      data.devopsSkills.length +
      data.aiMlSkills.length +
      (data.customSkills?.length || 0)

    if (totalSkills < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['programmingLanguages'],
        message: `Please add at least 5 technical skills in total (currently ${totalSkills}).`,
      })
    }
  })

export const projectItemSchema = z.object({
  title: z.string().trim().min(2, 'Project Title is required'),
  techStack: z.string().trim().min(2, 'Technology Stack is required'),
  duration: z.string().trim().min(2, 'Duration is required'),
  role: z.string().trim().min(2, 'Role is required'),
  githubUrl: optionalCodingUrl('GitHub URL'),
  liveUrl: optionalCodingUrl('Live URL'),
  description: z
    .string()
    .trim()
    .min(100, 'Please describe your project in at least 100 characters.'),
})

export const extraCurricularSchema = z.object({
  extraCurricular: z.object({
    leadershipPositions: z.string().trim().optional(),
    clubsChapters: z.string().trim().optional(),
    hackathonsParticipated: z.string().trim().optional(),
    technicalEvents: z.string().trim().optional(),
    workshopsAttended: z.string().trim().optional(),
    competitionsWon: z.string().trim().optional(),
    sportsParticipation: z.string().trim().optional(),
    volunteerActivities: z.string().trim().optional(),
    nssNccParticipation: z.string().trim().optional(),
    awardsAchievements: z.string().trim().optional(),
    researchPublications: z.string().trim().optional(),
    patents: z.string().trim().optional(),
    additionalActivities: z.string().trim().optional(),
  }),
  extraCurricularFiles: z.array(uploadedAssetSchema).max(10, 'Upload up to 10 certificates.'),
})

export const step4Schema = z.object({
  projects: z
    .array(projectItemSchema)
    .min(1, 'Please include at least 1 engineering project.'),
})

export const internshipItemSchema = z.object({
  companyName: z.string().trim().min(2, 'Company Name is required'),
  role: z.string().trim().min(2, 'Role is required'),
  duration: z.string().trim().min(2, 'Duration is required'),
})

export const workExpItemSchema = z.object({
  companyName: z.string().trim().min(2, 'Company Name is required'),
  designation: z.string().trim().min(2, 'Designation is required'),
  duration: z.string().trim().min(2, 'Duration is required'),
})

export const step5Schema = z.object({
  internships: z.array(internshipItemSchema),
  workExperiences: z.array(workExpItemSchema),
})

export const step6Schema = z.object({
  problemSolvingRating: z.enum(PROBLEM_SOLVING_RATINGS, {
    required_error: 'Select your problem solving rating',
  }),
  preferredDomain: z.enum(PREFERRED_DOMAINS, {
    required_error: 'Preferred Domain is required',
  }),
  preferredWorkMode: z.enum(WORK_MODES, {
    required_error: 'Preferred Work Mode is required',
  }),
  availableJoiningDate: z
    .string()
    .min(1, 'Available Joining Date is required'),
})

export const step7Schema = z.object({
  declarationAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the candidate declaration to submit',
  }),
  digitalSignature: z
    .string()
    .trim()
    .min(3, 'Enter your full name as your digital signature'),
  submissionDate: z.string().min(1, 'Submission Date is required'),
})

export const fullApplicationSchema = step1Schema
  .and(step2Schema)
  .and(step3Schema)
  .and(extraCurricularSchema)
  .and(step4Schema)
  .and(step5Schema)
  .and(step6Schema)
  .and(step7Schema)

export const STEP_FIELD_MAP: Record<number, (keyof ApplicationFormValues)[]> = {
  1: [
    'websiteTrap',
    'fullName',
    'email',
    'mobileNumber',
    'gender',
    'dateOfBirth',
    'alternateMobileNumber',
    'currentAddress',
    'permanentAddress',
    'city',
    'state',
    'country',
    'pincode',
    'linkedinUrl',
    'githubUrl',
    'portfolioUrl',
    'photoFile',
  ],
  2: [
    'tenthSchoolName',
    'tenthBoard',
    'tenthPassingYear',
    'tenthPercentage',
    'tenthMedium',
    'tenthMarksObtained',
    'tenthTotalMarks',
    'tenthMarksheetFile',
    'tenthTransferCertificateFile',
    'twelfthInstitutionName',
    'twelfthBoard',
    'twelfthStream',
    'twelfthPassingYear',
    'twelfthPercentage',
    'twelfthMarksObtained',
    'twelfthTotalMarks',
    'twelfthMarksheetFile',
    'twelfthTransferCertificateFile',
    'mpeCutOff',
    'ugCollegeName',
    'ugUniversity',
    'ugDegree',
    'ugBranch',
    'ugCgpa',
    'ugPassingYear',
    'pgCollegeName',
    'pgUniversity',
    'pgDegree',
    'pgBranch',
    'pgCgpa',
    'pgPassingYear',
    'currentBacklogs',
    'historyOfBacklogs',
    'academicGap',
    'semesterCgpas',
    'entranceExams',
    'mpcMarks',
    'resumeFile',
  ],
  3: [
    'programmingLanguages',
    'frontendSkills',
    'backendSkills',
    'databaseSkills',
    'cloudSkills',
    'devopsSkills',
    'aiMlSkills',
    'customSkills',
    'frameworksKnown',
    'openSourceContributions',
    'certifications',
    'leetcodeUrl',
    'hackerrankUrl',
    'codechefUrl',
    'codeforcesUrl',
  ],
  4: ['extraCurricular', 'extraCurricularFiles'],
  5: ['projects'],
  6: ['internships', 'workExperiences'],
  7: [
    'problemSolvingRating',
    'preferredDomain',
    'preferredWorkMode',
    'availableJoiningDate',
  ],
  8: ['declarationAccepted', 'digitalSignature', 'submissionDate'],
}

export function computeCompletionPercentage(values: Partial<ApplicationFormValues>): number {
  const checks: boolean[] = [
    Boolean(values.fullName && values.fullName.trim().length >= 3),
    Boolean(values.gender),
    Boolean(values.dateOfBirth),
    Boolean(values.email),
    Boolean(values.mobileNumber),
    Boolean(values.currentAddress),
    Boolean(values.city && values.state && values.country && values.pincode),
    Boolean(values.linkedinUrl && values.githubUrl),
    Boolean(values.photoFile),
    Boolean(values.tenthSchoolName && values.tenthBoard && values.tenthPassingYear && values.tenthMarksheetFile && (values.tenthPercentage ?? 0) > 0),
    Boolean(values.twelfthInstitutionName && values.twelfthBoard && values.twelfthPassingYear && values.twelfthMarksheetFile && (values.twelfthPercentage ?? 0) > 0 && values.mpeCutOff !== undefined),
    Boolean(values.entranceExams?.examTypes.length),
    Boolean(values.ugCollegeName && values.ugUniversity && values.ugDegree && values.ugBranch && values.ugCgpa),
    Boolean(values.resumeFile),
    (values.programmingLanguages?.length || 0) >= 3,
    (values.programmingLanguages?.length || 0) +
      (values.frontendSkills?.length || 0) +
      (values.backendSkills?.length || 0) +
      (values.databaseSkills?.length || 0) +
      (values.cloudSkills?.length || 0) +
      (values.devopsSkills?.length || 0) +
      (values.aiMlSkills?.length || 0) +
      (values.customSkills?.length || 0) >=
      5,
    Boolean(values.projects && values.projects.length >= 1 && (values.projects[0]?.description?.length || 0) >= 100),
    Boolean(values.problemSolvingRating),
    Boolean(values.preferredDomain && values.preferredWorkMode && values.availableJoiningDate),
    Boolean(values.declarationAccepted && values.digitalSignature),
  ]

  const completed = checks.filter(Boolean).length
  return Math.round((completed / checks.length) * 100)
}
