export interface UploadedAsset {
  fileName: string
  mimeType: string
  size: number
  base64: string
  previewUrl?: string
}

export interface ProjectEntry {
  title: string
  techStack: string
  duration: string
  role: string
  githubUrl?: string
  liveUrl?: string
  description: string
}

export interface InternshipEntry {
  companyName: string
  role: string
  duration: string
}

export interface WorkExperienceEntry {
  companyName: string
  designation: string
  duration: string
}

export interface ExtraCurricularDetails {
  leadershipPositions?: string
  clubsChapters?: string
  hackathonsParticipated?: string
  technicalEvents?: string
  workshopsAttended?: string
  competitionsWon?: string
  sportsParticipation?: string
  volunteerActivities?: string
  nssNccParticipation?: string
  awardsAchievements?: string
  researchPublications?: string
  patents?: string
  additionalActivities?: string
}

export interface EntranceExamDetails {
  examTypes: string[]
  jeeMainYear?: number | ''
  jeeMainAttempt?: number | ''
  jeeMainPercentile?: number | ''
  jeeMainScore?: number | ''
  jeeMainRank?: number | ''
  jeeAdvancedYear?: number | ''
  jeeAdvancedScore?: number | ''
  jeeAdvancedRank?: number | ''
  bitsatYear?: number | ''
  bitsatScore?: number | ''
  otherExamName?: string
  otherExamScore?: number | ''
  otherExamRank?: number | ''
}

export interface MpcSubjectMarks {
  mathematicsObtained: number | ''
  mathematicsTotal: number | ''
  physicsObtained: number | ''
  physicsTotal: number | ''
  chemistryObtained: number | ''
  chemistryTotal: number | ''
  englishObtained: number | ''
  englishTotal: number | ''
  computerScienceObtained: number | ''
  computerScienceTotal: number | ''
}

export interface ApplicationFormValues {
  // Honeypot anti-spam field (must remain empty)
  websiteTrap?: string

  // Step 1: Personal Information
  fullName: string
  gender: 'Male' | 'Female' | 'Non-Binary' | 'Prefer not to say'
  dateOfBirth: string
  email: string
  mobileNumber: string
  alternateMobileNumber?: string
  currentAddress: string
  permanentAddress?: string
  sameAsCurrentAddress?: boolean
  city: string
  state: string
  country: string
  pincode: string
  linkedinUrl: string
  githubUrl: string
  portfolioUrl?: string
  photoFile?: UploadedAsset | null

  // Step 2: Academic Details
  tenthSchoolName: string
  tenthBoard: string
  tenthPassingYear: number
  tenthPercentage: number
  tenthMedium: string
  tenthMarksObtained: number
  tenthTotalMarks: number
  tenthMarksheetFile?: UploadedAsset | null
  tenthTransferCertificateFile?: UploadedAsset | null
  tenthScoreType?: 'Percentage' | 'CGPA'
  tenthScore?: number

  twelfthInstitutionName: string
  twelfthBoard: string
  twelfthStream: string
  twelfthPassingYear: number
  twelfthPercentage: number
  twelfthMarksObtained: number
  twelfthTotalMarks: number
  twelfthMarksheetFile?: UploadedAsset | null
  twelfthTransferCertificateFile?: UploadedAsset | null
  mpeCutOff: number
  twelfthScoreType?: 'Percentage' | 'CGPA'
  twelfthScore?: number

  ugCollegeName: string
  ugUniversity: string
  ugDegree: string
  ugBranch: string
  ugCgpa: number
  ugPassingYear: number

  pgCollegeName?: string
  pgUniversity?: string
  pgDegree?: string
  pgBranch?: string
  pgCgpa?: number | ''
  pgPassingYear?: number | ''

  currentBacklogs: number
  historyOfBacklogs: 'No' | 'Yes'
  academicGap: 'No' | 'Yes'
  semesterCgpas: (number | '')[]
  entranceExams: EntranceExamDetails
  mpcMarks: MpcSubjectMarks
  resumeFile?: UploadedAsset | null

  // Step 3: Technical Skills
  programmingLanguages: string[]
  frontendSkills: string[]
  backendSkills: string[]
  databaseSkills: string[]
  cloudSkills: string[]
  devopsSkills: string[]
  aiMlSkills: string[]
  customSkills?: string[]
  frameworksKnown?: string
  openSourceContributions?: string
  certifications?: string
  leetcodeUrl?: string
  hackerrankUrl?: string
  codechefUrl?: string
  codeforcesUrl?: string

  // Step 4: Extra Curricular Activities
  extraCurricular: ExtraCurricularDetails
  extraCurricularFiles: UploadedAsset[]

  // Step 5: Projects
  projects: ProjectEntry[]

  // Step 6: Internship & Experience
  internships: InternshipEntry[]
  workExperiences: WorkExperienceEntry[]

  // Step 7: Assessment
  problemSolvingRating?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  preferredDomain?:
    | 'Frontend Engineering'
    | 'Backend Engineering'
    | 'Full Stack Engineering'
    | 'AI/ML Engineering'
    | 'DevOps'
    | 'Cloud Engineering'
    | 'Data Engineering'
    | 'QA Automation'
  preferredWorkMode?: 'Remote' | 'Hybrid' | 'Onsite'
  availableJoiningDate?: string

  // Undertaking & Step 8: Declaration
  undertakingAccepted?: boolean
  declarationAccepted: boolean
  digitalSignature: string
  submissionDate: string
}

export interface SubmissionResult {
  success: boolean
  applicationId: string
  timestamp: string
  candidateName: string
  email: string
  programName: string
  position: string
  photoUrl: string
  resumeUrl: string
  generatedPdfUrl?: string
  generatedPdfDownloadUrl?: string
  applicationSnapshot?: ApplicationFormValues
  mode: 'live' | 'demo'
  emailStatus?: {
    candidate: { accepted: boolean; queued?: boolean; error?: string }
    recruiters: { accepted: boolean; queued?: boolean; error?: string }
    recorded?: boolean
    recordError?: string
  }
  message?: string
}

export interface RegisteredUser {
  candidateId: string
  fullName: string
  email: string
  mobileNumber: string
  dateOfBirth: string
  registeredAt: string
  accountStatus: string
  applicationStatus: string
  applicationId: string
}

export interface RecruiterCandidateRecord {
  applicationId: string
  timestamp: string
  fullName: string
  email: string
  mobileNumber: string
  gender: string
  city: string
  state: string
  country: string
  linkedinUrl: string
  githubUrl: string
  tenthPercentage: number
  tenthSchoolName: string
  tenthBoard: string
  tenthPassingYear: number
  tenthMedium: string
  tenthMarksObtained: number
  tenthTotalMarks: number
  twelfthPercentage: number
  twelfthInstitutionName: string
  twelfthBoard: string
  twelfthStream: string
  twelfthPassingYear: number
  twelfthMarksObtained: number
  twelfthTotalMarks: number
  mpeCutOff: number
  collegeName: string
  degree: string
  branch: string
  cgpa: number
  passingYear: number
  programmingLanguages: string[]
  allSkills: string[]
  extraCurricular: ExtraCurricularDetails
  entranceExams: EntranceExamDetails
  certifications: string
  semesterCgpas: (number | '')[]
  mpcMarks: MpcSubjectMarks
  academicDocuments: Record<string, { previewUrl: string; downloadUrl: string }>
  extraCurricularFiles: { fileName: string; previewUrl: string; downloadUrl: string }[]
  extraCurricularScore: number
  hasHackathon: boolean
  hasLeadership: boolean
  projectsCount: number
  projects: ProjectEntry[]
  internshipsCount: number
  internships: InternshipEntry[]
  workExperiences: WorkExperienceEntry[]
  problemSolvingRating: string
  preferredDomain: string
  preferredWorkMode: string
  availableJoiningDate: string
  photoUrl: string
  resumeUrl: string
  generatedPdfUrl?: string
  generatedPdfDownloadUrl?: string
  emailStatus?: {
    candidate: { accepted: boolean; queued?: boolean; error?: string }
    recruiters: { accepted: boolean; queued?: boolean; error?: string }
    recorded?: boolean
  }
  status: 'Submitted' | 'Shortlisted' | 'Technical Screen' | 'Interview' | 'Offered'
}
