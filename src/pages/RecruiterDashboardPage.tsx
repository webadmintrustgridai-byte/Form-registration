import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  User,
  Users,
  X,
} from 'lucide-react'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/common/BrandLogo'
import { MpcSubjectMarks, RecruiterCandidateRecord } from '@/types/application'
import { PREFERRED_DOMAINS, WORK_MODES } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import {
  fetchRecruiterCandidates,
} from '@/services/api'
import { centralAuth, type AuthenticatorSetup } from '@/services/central-client'
import {
  CANDIDATE_SCORE_WEIGHTS,
  meetsShortlistCriteria,
  scoreCandidate,
} from '@/lib/recruiterAnalytics'
import { RegisteredUsersPanel } from '@/components/admin/RegisteredUsersPanel'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/components/common/ToastProvider'

const CHART_COLORS = ['#2563EB', '#06B6D4', '#10B981', '#3B82F6', '#6366F1', '#14B8A6']
const ADMIN_AUTH_SESSION_KEY = 'trustgrid_admin_authenticated_v1'
const SKILL_HEATMAP = [
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'AWS',
  'Azure',
  'GCP',
  'Docker',
  'Kubernetes',
  'AI/ML',
]
const SCORE_BUCKETS = [
  { name: '0–39', min: 0, max: 39 },
  { name: '40–54', min: 40, max: 54 },
  { name: '55–69', min: 55, max: 69 },
  { name: '70–84', min: 70, max: 84 },
  { name: '85–100', min: 85, max: 100 },
]
const ADMIN_REVIEW_STORAGE_KEY = 'trustgrid_admin_review_notes_v1'
const ADMIN_STATUSES = [
  'Submitted',
  'Review Pending',
  'On Hold',
  'Shortlisted',
  'Rejected',
  'Interview Scheduled',
  'Selected',
  'Offer Released',
] as const
const TABLE_COLUMNS = [
  ['applicationId', 'Application ID'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['mobile', 'Mobile'],
  ['college', 'College'],
  ['degree', 'Degree'],
  ['branch', 'Branch'],
  ['cgpa', 'CGPA'],
  ['tenth', '10th %'],
  ['twelfth', '12th %'],
  ['mpe', 'MPE Cut-Off'],
  ['status', 'Status'],
  ['date', 'Submission Date'],
  ['score', 'Talent Score'],
] as const

type TableColumnKey = (typeof TABLE_COLUMNS)[number][0]
type CandidateAdminEvent = {
  type: 'note' | 'rating' | 'status'
  value: string
  timestamp: string
}
type CandidateAdminRecord = {
  status?: string
  rating?: number
  notes: string[]
  history: CandidateAdminEvent[]
}
function loadCandidateAdminRecords(): Record<string, CandidateAdminRecord> {
  try {
    const raw = localStorage.getItem(ADMIN_REVIEW_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, CandidateAdminRecord>)
      : {}
  } catch {
    return {}
  }
}

function genderGroup(value: unknown): 'Female' | 'Male' | 'Other / undisclosed' {
  const gender = String(value ?? '').trim().toLowerCase()
  if (gender === 'female') return 'Female'
  if (gender === 'male') return 'Male'
  return 'Other / undisclosed'
}

function aggregateMarksPercentage(
  marks: MpcSubjectMarks | undefined,
  subjects: (keyof MpcSubjectMarks)[]
): string {
  if (!marks) return '—'
  let obtainedTotal = 0
  let possibleTotal = 0
  subjects.forEach((subject) => {
    if (!subject.endsWith('Obtained')) return
    const totalField = `${subject.slice(0, -'Obtained'.length)}Total` as keyof MpcSubjectMarks
    const obtained = Number(marks[subject] || 0)
    const total = Number(marks[totalField] || 0)
    if (total > 0) {
      obtainedTotal += obtained
      possibleTotal += total
    }
  })
  return possibleTotal ? `${((obtainedTotal / possibleTotal) * 100).toFixed(2)}%` : '—'
}

export function RecruiterDashboardPage() {
  const { toast } = useToast()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_AUTH_SESSION_KEY) === 'true'
    } catch {
      return false
    }
  })
  const [loginEmail, setLoginEmail] = useState('')
  const [codeRequested, setCodeRequested] = useState(false)
  const [setup, setSetup] = useState<AuthenticatorSetup | null>(null)
  const [loginCode, setLoginCode] = useState('')
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [loginPassword, setLoginPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [candidates, setCandidates] = useState<RecruiterCandidateRecord[]>([])
  const [activeView, setActiveView] = useState<
    'overview' | 'users' | 'candidates' | 'analytics' | 'actions'
  >('overview')

  const [searchQuery, setSearchQuery] = useState('')
  const [domainFilter, setDomainFilter] = useState<string>('ALL')
  const [workModeFilter, setWorkModeFilter] = useState<string>('ALL')
  const [stateFilter, setStateFilter] = useState<string>('ALL')
  const [cgpaFilter, setCgpaFilter] = useState<string>('ALL')
  const [tenthFilter, setTenthFilter] = useState<string>('ALL')
  const [twelfthFilter, setTwelfthFilter] = useState<string>('ALL')
  const [mpeFilter, setMpeFilter] = useState<string>('ALL')
  const [skillFilter, setSkillFilter] = useState<string>('ALL')
  const [projectFilter, setProjectFilter] = useState<string>('ALL')
  const [experienceFilter, setExperienceFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [minimumScoreFilter, setMinimumScoreFilter] = useState<string>('ALL')
  const [shortlistOnly, setShortlistOnly] = useState(false)
  const [hackathonFilter, setHackathonFilter] = useState<string>('ALL')
  const [leadershipFilter, setLeadershipFilter] = useState<string>('ALL')
  const [researchFilter, setResearchFilter] = useState<string>('ALL')
  const [patentFilter, setPatentFilter] = useState<string>('ALL')
  const [extraScoreFilter, setExtraScoreFilter] = useState<string>('ALL')
  const [collegeFilter, setCollegeFilter] = useState('ALL')
  const [degreeFilter, setDegreeFilter] = useState('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [graduationYearFilter, setGraduationYearFilter] = useState('ALL')
  const [genderFilter, setGenderFilter] = useState('ALL')
  const [dateFromFilter, setDateFromFilter] = useState('')
  const [dateToFilter, setDateToFilter] = useState('')
  const [filtersExpanded, setFiltersExpanded] = useState(false)
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([])
  const [candidateDrilldown, setCandidateDrilldown] = useState<{ label: string; ids: string[] } | null>(null)
  const [columnVisibility, setColumnVisibility] = useState<Record<TableColumnKey, boolean>>(
    () => Object.fromEntries(TABLE_COLUMNS.map(([key]) => [key, true])) as Record<TableColumnKey, boolean>
  )
  const [sortKey, setSortKey] = useState<TableColumnKey>('date')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [adminCandidateRecords, setAdminCandidateRecords] =
    useState<Record<string, CandidateAdminRecord>>(loadCandidateAdminRecords)
  const [candidateNoteDraft, setCandidateNoteDraft] = useState('')

  const [selectedCandidate, setSelectedCandidate] =
    useState<RecruiterCandidateRecord | null>(null)
  const [candidateProfileTab, setCandidateProfileTab] = useState<
    'overview' | 'education' | 'skills' | 'projects' | 'experience' | 'activities' | 'documents' | 'review' | 'history'
  >('overview')
  const [previewResumeUrl, setPreviewResumeUrl] = useState<string | null>(null)
  const [previewPhoto, setPreviewPhoto] = useState<{
    name: string
    url: string
  } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_REVIEW_STORAGE_KEY, JSON.stringify(adminCandidateRecords))
    } catch {
      toast({
        type: 'error',
        title: 'Local review data was not saved',
        description: 'Check browser storage availability and try again.',
      })
    }
  }, [adminCandidateRecords, toast])

  const recordCandidateEvent = (
    candidate: RecruiterCandidateRecord,
    type: CandidateAdminEvent['type'],
    value: string
  ) => {
    const timestamp = new Date().toISOString()
    setAdminCandidateRecords((current) => {
      const existing = current[candidate.applicationId] || { notes: [], history: [] }
      const next = {
        ...existing,
        status: type === 'status' ? value : existing.status,
        rating: type === 'rating' ? Number(value) : existing.rating,
        notes: type === 'note' ? [...existing.notes, value] : existing.notes,
        history: [...existing.history, { type, value, timestamp }],
      }
      return { ...current, [candidate.applicationId]: next }
    })
  }

  const updateCandidateStatus = (candidate: RecruiterCandidateRecord, status: string) => {
    recordCandidateEvent(candidate, 'status', status)
    toast({
      type: 'success',
      title: 'Local review status updated',
      description: 'This change is saved in this browser only; server data was not changed.',
    })
  }

  const addCandidateNote = () => {
    if (!selectedCandidate || !candidateNoteDraft.trim()) return
    recordCandidateEvent(selectedCandidate, 'note', candidateNoteDraft.trim())
    setCandidateNoteDraft('')
    toast({
      type: 'success',
      title: 'Recruiter note saved',
      description: 'The note is stored locally in this browser.',
    })
  }

  const rateCandidate = (rating: number) => {
    if (!selectedCandidate) return
    recordCandidateEvent(selectedCandidate, 'rating', String(rating))
  }

  const selectedCandidates = candidates.filter((candidate) =>
    selectedCandidateIds.includes(candidate.applicationId)
  )

  const updateSelectedCandidates = (status: string) => {
    if (selectedCandidates.length === 0) return
    const timestamp = new Date().toISOString()
    setAdminCandidateRecords((current) => {
      const next = { ...current }
      selectedCandidates.forEach((candidate) => {
        const existing = next[candidate.applicationId] || { notes: [], history: [] }
        next[candidate.applicationId] = {
          ...existing,
          status,
          history: [...existing.history, { type: 'status', value: status, timestamp }],
        }
      })
      return next
    })
    toast({
      type: 'success',
      title: 'Local review statuses updated',
      description: `${selectedCandidates.length} candidate(s) updated in this browser only.`,
    })
  }

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    setLoading(true)
    setLoadError(null)
    fetchRecruiterCandidates()
      .then((res) => {
        if (!active) return
        setCandidates(res.candidates)
      })
      .catch((error: unknown) => {
        if (!active) return
        const message =
          error instanceof Error ? error.message : 'Unable to load applicant data.'
        setLoadError(message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAuthenticated])

  const refreshCandidates = async () => {
    setIsRefreshing(true)
    setLoadError(null)
    try {
      const result = await fetchRecruiterCandidates()
      setCandidates(result.candidates)
      toast({
        type: 'success',
        title: 'Applicant data refreshed',
        description: `${result.candidates.length} candidate records loaded.`,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to refresh applicant data.'
      setLoadError(message)
      toast({ type: 'error', title: 'Refresh failed', description: message })
    } finally {
      setIsRefreshing(false)
    }
  }

  // The stored flag only avoids a flash of the login form; the server decides who is signed in.
  useEffect(() => {
    void centralAuth.session().then((user) => {
      if (user !== undefined) setIsAuthenticated(user?.role === 'super_admin')
    })
  }, [])

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSigningIn) return
    setLoginError(null)
    setIsSigningIn(true)
    const result = codeRequested
      ? await centralAuth.verify('totp', loginCode)
      : await centralAuth.login(loginEmail, loginPassword, 'admin')
    setIsSigningIn(false)
    if (result.step) {
      setLoginCode('')
      setCodeRequested(true)
      setSetup(result.setup ?? null)
      return
    }
    if (result.success && result.user) {
      try {
        sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, 'true')
      } catch {
        // Ignore storage error
      }
      setIsAuthenticated(true)
      setCodeRequested(false)
      setSetup(null)
      setLoginPassword('')
      toast({
        type: 'success',
        title: 'Admin Authenticated',
        description: `Signed in as ${result.user.email}`,
      })
    } else {
      if (result.restart) {
        setCodeRequested(false)
        setSetup(null)
      }
      setLoginError(result.message || 'Invalid admin email or password. Access denied.')
      toast({
        type: 'error',
        title: 'Authentication Failed',
        description: 'Only authorized TRUSTGRID.AI admin credentials are permitted.',
      })
    }
  }

  const handleAdminLogout = () => {
    void centralAuth.logout()
    try {
      sessionStorage.removeItem(ADMIN_AUTH_SESSION_KEY)
    } catch {
      // Ignore
    }
    setIsAuthenticated(false)
    setLoginEmail('')
    setLoginPassword('')
    toast({ type: 'info', title: 'Signed Out', description: 'Admin session closed.' })
  }

  const uniqueStates = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.state).filter(Boolean))).sort(),
    [candidates]
  )
  const uniqueSkills = useMemo(
    () =>
      Array.from(new Set(candidates.flatMap((candidate) => candidate.allSkills)))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [candidates]
  )
  const uniqueStatuses = useMemo(
    () => Array.from(new Set([
      ...candidates.map((candidate) => candidate.status),
      ...ADMIN_STATUSES,
      ...Object.values(adminCandidateRecords).map((record) => record.status).filter((value): value is string => Boolean(value)),
    ])).sort(),
    [candidates, adminCandidateRecords]
  )
  const getCandidateStatus = useCallback(
    (candidate: RecruiterCandidateRecord) =>
      adminCandidateRecords[candidate.applicationId]?.status || candidate.status,
    [adminCandidateRecords]
  )
  const availableColleges = useMemo(
    () => Array.from(new Set(candidates
      .filter((candidate) => stateFilter === 'ALL' || candidate.state === stateFilter)
      .map((candidate) => candidate.collegeName)
      .filter(Boolean))).sort(),
    [candidates, stateFilter]
  )
  const availableDegrees = useMemo(
    () => Array.from(new Set(candidates
      .filter((candidate) =>
        (stateFilter === 'ALL' || candidate.state === stateFilter) &&
        (collegeFilter === 'ALL' || candidate.collegeName === collegeFilter)
      )
      .map((candidate) => candidate.degree)
      .filter(Boolean))).sort(),
    [candidates, stateFilter, collegeFilter]
  )
  const availableBranches = useMemo(
    () => Array.from(new Set(candidates
      .filter((candidate) =>
        (stateFilter === 'ALL' || candidate.state === stateFilter) &&
        (collegeFilter === 'ALL' || candidate.collegeName === collegeFilter) &&
        (degreeFilter === 'ALL' || candidate.degree === degreeFilter)
      )
      .map((candidate) => candidate.branch)
      .filter(Boolean))).sort(),
    [candidates, stateFilter, collegeFilter, degreeFilter]
  )
  const availableGraduationYears = useMemo(
    () => Array.from(new Set(candidates
      .filter((candidate) =>
        (stateFilter === 'ALL' || candidate.state === stateFilter) &&
        (collegeFilter === 'ALL' || candidate.collegeName === collegeFilter) &&
        (degreeFilter === 'ALL' || candidate.degree === degreeFilter) &&
        (branchFilter === 'ALL' || candidate.branch === branchFilter)
      )
      .map((candidate) => String(candidate.passingYear))
      .filter((year) => year !== '0'))).sort(),
    [candidates, stateFilter, collegeFilter, degreeFilter, branchFilter]
  )

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = candidates.filter((c) => {
      const matchesSearch =
        !q ||
        [
          c.fullName,
          c.email,
          c.mobileNumber,
          c.applicationId,
          c.collegeName,
          c.degree,
          c.branch,
          c.githubUrl,
          c.linkedinUrl,
          ...c.allSkills,
        ].some((value) => value.toLowerCase().includes(q))

      const matchesDomain =
        domainFilter === 'ALL' || c.preferredDomain === domainFilter
      const matchesMode =
        workModeFilter === 'ALL' || c.preferredWorkMode === workModeFilter
      const matchesState = stateFilter === 'ALL' || c.state === stateFilter
      const matchesCgpa =
        cgpaFilter === 'ALL' ||
        (cgpaFilter === '6-7' && c.cgpa >= 6 && c.cgpa < 7) ||
        (cgpaFilter === '7-8' && c.cgpa >= 7 && c.cgpa < 8) ||
        (cgpaFilter === '8-9' && c.cgpa >= 8 && c.cgpa < 9) ||
        (cgpaFilter === '9+' && c.cgpa >= 9)
      const matchesTenth =
        tenthFilter === 'ALL' || (c.tenthPercentage || 0) >= Number(tenthFilter)
      const matchesTwelfth =
        twelfthFilter === 'ALL' || (c.twelfthPercentage || 0) >= Number(twelfthFilter)
      const matchesMpe =
        mpeFilter === 'ALL' || (c.mpeCutOff || 0) >= Number(mpeFilter)
      const matchesSkill =
        skillFilter === 'ALL' ||
        c.allSkills.some((skill) => skill.toLowerCase() === skillFilter.toLowerCase())
      const matchesProjects =
        projectFilter === 'ALL' || c.projectsCount >= Number(projectFilter)
      const hasExperience = c.internships.length + c.workExperiences.length > 0
      const matchesExperience =
        experienceFilter === 'ALL' ||
        (experienceFilter === 'EXPERIENCED' ? hasExperience : !hasExperience)
      const matchesStatus = statusFilter === 'ALL' || getCandidateStatus(c) === statusFilter
      const matchesCollege = collegeFilter === 'ALL' || c.collegeName === collegeFilter
      const matchesDegree = degreeFilter === 'ALL' || c.degree === degreeFilter
      const matchesBranch = branchFilter === 'ALL' || c.branch === branchFilter
      const matchesYear =
        graduationYearFilter === 'ALL' || String(c.passingYear) === graduationYearFilter
      const matchesGender = genderFilter === 'ALL' || genderGroup(c.gender) === genderGroup(genderFilter)
      const submittedDate = new Date(c.timestamp)
      const dateKey = Number.isNaN(submittedDate.getTime())
        ? ''
        : submittedDate.toLocaleDateString('sv-SE')
      const matchesDateFrom = !dateFromFilter || (dateKey && dateKey >= dateFromFilter)
      const matchesDateTo = !dateToFilter || (dateKey && dateKey <= dateToFilter)
      const matchesScore =
        minimumScoreFilter === 'ALL' ||
        scoreCandidate(c).overall >= Number(minimumScoreFilter)
      const matchesShortlist = !shortlistOnly || meetsShortlistCriteria(c)
      const matchesResearch =
        researchFilter === 'ALL' ||
        (researchFilter === 'YES' ? Boolean(c.extraCurricular.researchPublications?.trim()) : !c.extraCurricular.researchPublications?.trim())
      const matchesPatent =
        patentFilter === 'ALL' ||
        (patentFilter === 'YES' ? Boolean(c.extraCurricular.patents?.trim()) : !c.extraCurricular.patents?.trim())
      const matchesHackathon =
        hackathonFilter === 'ALL' ||
        (hackathonFilter === 'YES' ? Boolean(c.hasHackathon) : !c.hasHackathon)
      const matchesLeadership =
        leadershipFilter === 'ALL' ||
        (leadershipFilter === 'YES' ? Boolean(c.hasLeadership) : !c.hasLeadership)
      const matchesExtraScore =
        extraScoreFilter === 'ALL' || (c.extraCurricularScore || 0) >= Number(extraScoreFilter)

      return (
        matchesSearch &&
        matchesDomain &&
        matchesMode &&
        matchesState &&
        matchesCgpa &&
        matchesTenth &&
        matchesTwelfth &&
        matchesMpe &&
        matchesSkill &&
        matchesProjects &&
        matchesExperience &&
        matchesStatus &&
        matchesCollege &&
        matchesDegree &&
        matchesBranch &&
        matchesYear &&
        matchesGender &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesScore &&
        matchesShortlist &&
        matchesResearch &&
        matchesPatent &&
        matchesHackathon &&
        matchesLeadership &&
        matchesExtraScore
      )
    })
    const sortValue = (candidate: RecruiterCandidateRecord): string | number => {
      switch (sortKey) {
        case 'applicationId': return candidate.applicationId
        case 'name': return candidate.fullName
        case 'email': return candidate.email
        case 'mobile': return candidate.mobileNumber
        case 'college': return candidate.collegeName
        case 'degree': return candidate.degree
        case 'branch': return candidate.branch
        case 'cgpa': return candidate.cgpa
        case 'tenth': return candidate.tenthPercentage
        case 'twelfth': return candidate.twelfthPercentage
        case 'mpe': return candidate.mpeCutOff
        case 'status': return getCandidateStatus(candidate)
        case 'date': return Date.parse(candidate.timestamp) || 0
        case 'score': return scoreCandidate(candidate).overall
      }
    }
    return filtered.sort((a, b) => {
      const left = sortValue(a)
      const right = sortValue(b)
      const comparison = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right))
      return comparison * (sortDirection === 'asc' ? 1 : -1)
    })
  }, [
    candidates,
    searchQuery,
    domainFilter,
    workModeFilter,
    stateFilter,
    cgpaFilter,
    tenthFilter,
    twelfthFilter,
    mpeFilter,
    skillFilter,
    projectFilter,
    experienceFilter,
    statusFilter,
    minimumScoreFilter,
    shortlistOnly,
    hackathonFilter,
    leadershipFilter,
    researchFilter,
    patentFilter,
    extraScoreFilter,
    collegeFilter,
    degreeFilter,
    branchFilter,
    graduationYearFilter,
    genderFilter,
    dateFromFilter,
    dateToFilter,
    getCandidateStatus,
    sortKey,
    sortDirection,
  ])

  useEffect(() => {
    setCurrentPage(1)
  }, [filteredCandidates, candidateDrilldown])
  const pageSize = 10
  const candidateResults = candidateDrilldown
    ? filteredCandidates.filter((candidate) => candidateDrilldown.ids.includes(candidate.applicationId))
    : filteredCandidates
  const pageCount = Math.max(1, Math.ceil(candidateResults.length / pageSize))
  const pageCandidates = candidateResults.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const activeFilterPills: { id: string; label: string; clear: () => void }[] = []
  const addActiveFilter = (id: string, label: string, clear: () => void) =>
    activeFilterPills.push({ id, label, clear })
  if (candidateDrilldown) {
    addActiveFilter('drilldown', `Chart drilldown: ${candidateDrilldown.label}`, () => setCandidateDrilldown(null))
  }
  if (searchQuery.trim()) addActiveFilter('search', `Search: ${searchQuery.trim()}`, () => setSearchQuery(''))
  if (domainFilter !== 'ALL') addActiveFilter('domain', `Domain: ${domainFilter}`, () => setDomainFilter('ALL'))
  if (workModeFilter !== 'ALL') addActiveFilter('mode', `Mode: ${workModeFilter}`, () => setWorkModeFilter('ALL'))
  if (stateFilter !== 'ALL') addActiveFilter('state', `State: ${stateFilter}`, () => setStateFilter('ALL'))
  if (collegeFilter !== 'ALL') addActiveFilter('college', `College: ${collegeFilter}`, () => setCollegeFilter('ALL'))
  if (degreeFilter !== 'ALL') addActiveFilter('degree', `Degree: ${degreeFilter}`, () => setDegreeFilter('ALL'))
  if (branchFilter !== 'ALL') addActiveFilter('branch', `Branch: ${branchFilter}`, () => setBranchFilter('ALL'))
  if (graduationYearFilter !== 'ALL') addActiveFilter('year', `Year: ${graduationYearFilter}`, () => setGraduationYearFilter('ALL'))
  if (genderFilter !== 'ALL') addActiveFilter('gender', `Gender: ${genderFilter}`, () => setGenderFilter('ALL'))
  if (statusFilter !== 'ALL') addActiveFilter('status', `Status: ${statusFilter}`, () => setStatusFilter('ALL'))
  if (cgpaFilter !== 'ALL') addActiveFilter('cgpa', `CGPA: ${cgpaFilter}`, () => setCgpaFilter('ALL'))
  if (tenthFilter !== 'ALL') addActiveFilter('tenth', `10th ≥ ${tenthFilter}%`, () => setTenthFilter('ALL'))
  if (twelfthFilter !== 'ALL') addActiveFilter('twelfth', `12th ≥ ${twelfthFilter}%`, () => setTwelfthFilter('ALL'))
  if (mpeFilter !== 'ALL') addActiveFilter('mpe', `MPE ≥ ${mpeFilter}`, () => setMpeFilter('ALL'))
  if (minimumScoreFilter !== 'ALL') addActiveFilter('score', `Score ≥ ${minimumScoreFilter}`, () => setMinimumScoreFilter('ALL'))
  if (projectFilter !== 'ALL') addActiveFilter('projects', `Projects: ${projectFilter}+`, () => setProjectFilter('ALL'))
  if (experienceFilter !== 'ALL') addActiveFilter('experience', `Experience: ${experienceFilter}`, () => setExperienceFilter('ALL'))
  if (hackathonFilter !== 'ALL') addActiveFilter('hackathon', 'Hackathon participant', () => setHackathonFilter('ALL'))
  if (leadershipFilter !== 'ALL') addActiveFilter('leadership', 'Leadership activity', () => setLeadershipFilter('ALL'))
  if (researchFilter !== 'ALL') addActiveFilter('research', `Research: ${researchFilter}`, () => setResearchFilter('ALL'))
  if (patentFilter !== 'ALL') addActiveFilter('patents', `Patents: ${patentFilter}`, () => setPatentFilter('ALL'))
  if (extraScoreFilter !== 'ALL') addActiveFilter('extra', `Activity score ≥ ${extraScoreFilter}`, () => setExtraScoreFilter('ALL'))
  if (shortlistOnly) addActiveFilter('shortlist', 'Potential shortlist', () => setShortlistOnly(false))
  if (dateFromFilter) addActiveFilter('date-from', `From: ${dateFromFilter}`, () => setDateFromFilter(''))
  if (dateToFilter) addActiveFilter('date-to', `To: ${dateToFilter}`, () => setDateToFilter(''))

  // Metrics & Distributions
  const metrics = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10)
    const applicationsToday = candidates.filter((c) =>
      c.timestamp.startsWith(todayStr)
    ).length

    const collegeMap = new Map<string, number>()
    const domainMap = new Map<string, number>()
    const stateMap = new Map<string, number>()
    const skillMap = new Map<string, number>()

    candidates.forEach((c) => {
      collegeMap.set(c.collegeName, (collegeMap.get(c.collegeName) || 0) + 1)
      domainMap.set(c.preferredDomain, (domainMap.get(c.preferredDomain) || 0) + 1)
      stateMap.set(c.state, (stateMap.get(c.state) || 0) + 1)
      c.allSkills.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1)
      })
    })

    const toSorted = (m: Map<string, number>, limit = 6) =>
      Array.from(m.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit)

    const domainCounts = Array.from(domainMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    const avgSkills = candidates.length
      ? (candidates.reduce((sum, c) => sum + c.allSkills.length, 0) / candidates.length).toFixed(1)
      : '0'
    const avgProjects = candidates.length
      ? (candidates.reduce((sum, c) => sum + c.projectsCount, 0) / candidates.length).toFixed(1)
      : '0'
    const withResumeRate = candidates.length
      ? Math.round((candidates.filter((c) => Boolean(c.resumeUrl)).length / candidates.length) * 100)
      : 0

    const avgTenth = candidates.length
      ? (
          candidates.reduce((sum, c) => sum + (Number(c.tenthPercentage) || 0), 0) /
          candidates.length
        ).toFixed(1)
      : '0.0'
    const avgTwelfth = candidates.length
      ? (
          candidates.reduce((sum, c) => sum + (Number(c.twelfthPercentage) || 0), 0) /
          candidates.length
        ).toFixed(1)
      : '0.0'
    const avgMpe = candidates.length
      ? (
          candidates.reduce((sum, c) => sum + (Number(c.mpeCutOff) || 0), 0) /
          candidates.length
        ).toFixed(1)
      : '0.0'
    const hackathonParticipants = candidates.filter((c) => Boolean(c.hasHackathon)).length
    const leadershipCount = candidates.filter((c) => Boolean(c.hasLeadership)).length
    const leadershipDist = [
      { name: 'With Leadership', count: leadershipCount },
      { name: 'No Leadership Listed', count: Math.max(0, candidates.length - leadershipCount) },
    ]

    return {
      total: candidates.length,
      today: applicationsToday,
      topColleges: toSorted(collegeMap, 5),
      domainDist: domainCounts.slice(0, 8),
      stateDist: toSorted(stateMap, 6),
      skillDist: toSorted(skillMap, 8),
      avgTenth,
      avgTwelfth,
      avgMpe,
      hackathonParticipants,
      leadershipDist,
      completion: {
        avgSkills,
        avgProjects,
        withResumeRate,
      },
    }
  }, [candidates])

  const analytics = useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(startOfToday)
    startOfWeek.setDate(startOfToday.getDate() - ((startOfToday.getDay() + 6) % 7))
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const datedCandidates = candidates
      .map((candidate) => {
        const date = new Date(candidate.timestamp)
        return { candidate, date: Number.isNaN(date.getTime()) ? null : date }
      })
      .filter(
        (entry): entry is { candidate: RecruiterCandidateRecord; date: Date } =>
          entry.date !== null
      )
    const countBy = (values: string[]) => {
      const counts = new Map<string, number>()
      values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1))
      return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    }
    const scoreRows = candidates.map((candidate) => ({
      candidate,
      ...scoreCandidate(candidate),
    }))
    const scores = scoreRows.map((row) => row.overall).sort((a, b) => a - b)
    const percentileScore = (fraction: number) =>
      scores.length
        ? scores[Math.max(0, Math.ceil(scores.length * fraction) - 1)]
        : 0
    const candidateCountByDate = (predicate: (date: Date) => boolean) =>
      datedCandidates.filter(({ date }) => predicate(date)).length
    const genderCount = (value: string) =>
      candidates.filter((candidate) => genderGroup(candidate.gender) === genderGroup(value)).length
    const experienced = candidates.filter(
      (candidate) => candidate.internships.length + candidate.workExperiences.length > 0
    ).length
    const average = (values: number[]) => {
      const valid = values.filter(Number.isFinite)
      return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : 0
    }
    const averageScore = average(scores)
    const scoreDeviation = Math.sqrt(average(scores.map((score) => (score - averageScore) ** 2)))
    const collegeMap = new Map<
      string,
      {
        count: number
        cgpa: number
        tenth: number
        twelfth: number
        mpe: number
        mpeCount: number
        score: number
        skillScore: number
        recentCount: number
        previousCount: number
      }
    >()

    candidates.forEach((candidate) => {
      const name = candidate.collegeName.trim() || 'Not specified'
      const current = collegeMap.get(name) || {
        count: 0,
        cgpa: 0,
        tenth: 0,
        twelfth: 0,
        mpe: 0,
        mpeCount: 0,
        score: 0,
        skillScore: 0,
        recentCount: 0,
        previousCount: 0,
      }
      current.count += 1
      current.cgpa += candidate.cgpa || 0
      current.tenth += candidate.tenthPercentage || 0
      current.twelfth += candidate.twelfthPercentage || 0
      if (Number.isFinite(candidate.mpeCutOff)) {
        current.mpe += candidate.mpeCutOff
        current.mpeCount += 1
      }
      const candidateScore = scoreCandidate(candidate)
      current.score += candidateScore.overall
      current.skillScore += candidateScore.skills
      const submittedAt = new Date(candidate.timestamp).getTime()
      const age = now.getTime() - submittedAt
      if (Number.isFinite(submittedAt) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000) current.recentCount += 1
      else if (Number.isFinite(submittedAt) && age > 30 * 24 * 60 * 60 * 1000 && age <= 60 * 24 * 60 * 60 * 1000) current.previousCount += 1
      collegeMap.set(name, current)
    })

    const collegeIntelligence = Array.from(collegeMap.entries())
      .map(([name, values]) => ({
        name,
        count: values.count,
        avgCgpa: values.cgpa / values.count,
        avgTenth: values.tenth / values.count,
        avgTwelfth: values.twelfth / values.count,
        avgMpe: values.mpeCount ? values.mpe / values.mpeCount : 0,
        avgScore: values.score / values.count,
        avgSkillScore: values.skillScore / values.count,
        recentCount: values.recentCount,
        previousCount: values.previousCount,
        growth: values.recentCount - values.previousCount,
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
    const skillCounts = countBy(candidates.flatMap((candidate) => candidate.allSkills))
    const days = Array.from({ length: 14 }, (_, index) => {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13 + index)
      return {
        name: day.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        date: day.toLocaleDateString('sv-SE'),
        count: candidateCountByDate(
          (date) =>
            date.getFullYear() === day.getFullYear() &&
            date.getMonth() === day.getMonth() &&
            date.getDate() === day.getDate()
        ),
      }
    })
    const scoreDistribution = SCORE_BUCKETS.map(({ name, min, max }) => ({
      name,
      count: scores.filter((score) => score >= min && score <= max).length,
    }))
    const makeDistribution = (values: number[], buckets: { name: string; min: number; max: number }[]) =>
      buckets.map(({ name, min, max }) => ({
        name,
        count: values.filter((value) => value >= min && value < max).length,
      }))
    const tenthDistribution = makeDistribution(
      candidates.map((candidate) => candidate.tenthPercentage),
      [
        { name: '< 50%', min: 0, max: 50 },
        { name: '50–59%', min: 50, max: 60 },
        { name: '60–69%', min: 60, max: 70 },
        { name: '70–79%', min: 70, max: 80 },
        { name: '80–89%', min: 80, max: 90 },
        { name: '90%+', min: 90, max: 101 },
      ]
    )
    const twelfthDistribution = makeDistribution(
      candidates.map((candidate) => candidate.twelfthPercentage),
      [
        { name: '< 50%', min: 0, max: 50 },
        { name: '50–59%', min: 50, max: 60 },
        { name: '60–69%', min: 60, max: 70 },
        { name: '70–79%', min: 70, max: 80 },
        { name: '80–89%', min: 80, max: 90 },
        { name: '90%+', min: 90, max: 101 },
      ]
    )
    const mpeDistribution = makeDistribution(
      candidates.map((candidate) => candidate.mpeCutOff),
      [
        { name: '< 50', min: 0, max: 50 },
        { name: '50–99', min: 50, max: 100 },
        { name: '100–149', min: 100, max: 150 },
        { name: '150–179', min: 150, max: 180 },
        { name: '180+', min: 180, max: 201 },
      ]
    )
    const cgpaDistribution = [
      { name: '< 6.0', min: 0, max: 6 },
      { name: '6.0–6.9', min: 6, max: 7 },
      { name: '7.0–7.9', min: 7, max: 8 },
      { name: '8.0–8.9', min: 8, max: 9 },
      { name: '9.0+', min: 9, max: 11 },
    ].map(({ name, min, max }) => ({
      name,
      count: candidates.filter((candidate) => candidate.cgpa >= min && candidate.cgpa < max).length,
    }))
    const skillHeatmap = SKILL_HEATMAP.map((name) => {
      const normalized = name.toLowerCase()
      const count = candidates.filter((candidate) =>
        candidate.allSkills.some((skill) => skill.toLowerCase().includes(normalized))
      ).length
      return {
        name,
        count,
        rate: candidates.length ? Math.round((count / candidates.length) * 100) : 0,
      }
    })
    const domains = countBy(candidates.map((candidate) => candidate.preferredDomain || 'Not specified'))
    const branches = countBy(candidates.map((candidate) => candidate.branch || 'Not specified'))
    const states = countBy(candidates.map((candidate) => candidate.state || 'Not specified'))
    const years = countBy(candidates.map((candidate) => String(candidate.passingYear || 'Unknown')))
      .sort((a, b) => a.name.localeCompare(b.name))
    const statuses = countBy(candidates.map((candidate) => getCandidateStatus(candidate)))
    const genderDistribution = [
      { name: 'Female', count: genderCount('Female') },
      { name: 'Male', count: genderCount('Male') },
      {
        name: 'Other / undisclosed',
        count: candidates.length - genderCount('Female') - genderCount('Male'),
      },
    ]
    const topSkill = skillCounts[0]
    const topDomain = domains[0]
    const topCollege = collegeIntelligence[0]

    return {
      today: candidateCountByDate((date) => date >= startOfToday && date <= now),
      thisWeek: candidateCountByDate((date) => date >= startOfWeek && date <= now),
      thisMonth: candidateCountByDate((date) => date >= startOfMonth && date <= now),
      avgCgpa: average(candidates.map((candidate) => candidate.cgpa)),
      avgScore: average(scoreRows.map((row) => row.overall)),
      averageScoreRange: [
        Math.max(0, Math.floor(averageScore - scoreDeviation)),
        Math.min(100, Math.ceil(averageScore + scoreDeviation)),
      ] as const,
      experienced,
      freshers: candidates.length - experienced,
      female: genderCount('Female'),
      male: genderCount('Male'),
      other: genderDistribution[2].count,
      shortlistCount: candidates.filter(meetsShortlistCriteria).length,
      top10Score: percentileScore(0.9),
      top5Score: percentileScore(0.95),
      top25Score: percentileScore(0.75),
      bottom10Score: percentileScore(0.1),
      bestScore: scores.length ? scores[scores.length - 1] : 0,
      belowAverageCount: scoreDistribution[0]?.count || 0,
      scoreDistribution,
      cgpaDistribution,
      tenthDistribution,
      twelfthDistribution,
      mpeDistribution,
      days,
      collegeIntelligence: collegeIntelligence.slice(0, 8),
      fastestGrowingColleges: [...collegeIntelligence]
        .sort((a, b) => b.growth - a.growth)
        .slice(0, 5),
      mostSkilledColleges: [...collegeIntelligence]
        .sort((a, b) => b.avgSkillScore - a.avgSkillScore)
        .slice(0, 5),
      skillHeatmap,
      domainDistribution: domains.slice(0, 8),
      branchDistribution: branches.slice(0, 8),
      stateDistribution: states.slice(0, 8),
      yearDistribution: years,
      statusDistribution: statuses,
      genderDistribution,
      experienceDistribution: [
        { name: 'Experienced', count: experienced },
        { name: 'Fresher', count: candidates.length - experienced },
      ],
      insights: {
        topSkill,
        topDomain,
        topCollege,
        averageScore: average(scoreRows.map((row) => row.overall)),
      },
    }
  }, [candidates, getCandidateStatus])

  const resetCandidateFilters = () => {
    setSearchQuery('')
    setDomainFilter('ALL')
    setWorkModeFilter('ALL')
    setStateFilter('ALL')
    setCgpaFilter('ALL')
    setTenthFilter('ALL')
    setTwelfthFilter('ALL')
    setMpeFilter('ALL')
    setSkillFilter('ALL')
    setProjectFilter('ALL')
    setExperienceFilter('ALL')
    setStatusFilter('ALL')
    setMinimumScoreFilter('ALL')
    setShortlistOnly(false)
    setHackathonFilter('ALL')
    setLeadershipFilter('ALL')
    setResearchFilter('ALL')
    setPatentFilter('ALL')
    setExtraScoreFilter('ALL')
    setCollegeFilter('ALL')
    setDegreeFilter('ALL')
    setBranchFilter('ALL')
    setGraduationYearFilter('ALL')
    setGenderFilter('ALL')
    setDateFromFilter('')
    setDateToFilter('')
    setCandidateDrilldown(null)
  }

  const openCandidateSlice = (dimension: string, value?: string) => {
    resetCandidateFilters()
    setActiveView('candidates')
    if (!value || dimension === 'all') return
    switch (dimension) {
      case 'cgpa': setCgpaFilter(value); break
      case 'state': setStateFilter(value); break
      case 'college': setCollegeFilter(value); break
      case 'degree': setDegreeFilter(value); break
      case 'branch': setBranchFilter(value); break
      case 'year': setGraduationYearFilter(value); break
      case 'gender': setGenderFilter(value); break
      case 'domain': setDomainFilter(value); break
      case 'skill': setSkillFilter(value); break
      case 'status': setStatusFilter(value); break
      case 'experience': setExperienceFilter(value === 'Experienced' ? 'EXPERIENCED' : 'FRESHER'); break
      case 'score': setMinimumScoreFilter(value); break
      case 'tenth': setTenthFilter(value); break
      case 'twelfth': setTwelfthFilter(value); break
      case 'mpe': setMpeFilter(value); break
      case 'date':
        setDateFromFilter(value)
        setDateToFilter(value)
        break
      case 'shortlist':
        setShortlistOnly(true)
        break
    }
  }

  const openCandidateDrilldown = (label: string, matchingCandidates: RecruiterCandidateRecord[]) => {
    resetCandidateFilters()
    setCandidateDrilldown({
      label,
      ids: matchingCandidates.map((candidate) => candidate.applicationId),
    })
    setCurrentPage(1)
    setActiveView('candidates')
  }

  const openScoreBucket = (name: string) => {
    const bucket = SCORE_BUCKETS.find((item) => item.name === name)
    if (!bucket) return
    openCandidateDrilldown(
      `Talent score ${name}`,
      candidates.filter((candidate) => {
        const score = scoreCandidate(candidate).overall
        return score >= bucket.min && score <= bucket.max
      })
    )
  }

  const openCgpaBucket = (name: string) => {
    const ranges: Record<string, [number, number]> = {
      '< 6.0': [0, 6],
      '6.0–6.9': [6, 7],
      '7.0–7.9': [7, 8],
      '8.0–8.9': [8, 9],
      '9.0+': [9, 11],
    }
    const range = ranges[name]
    if (!range) return
    openCandidateDrilldown(
      `CGPA ${name}`,
      candidates.filter((candidate) => candidate.cgpa >= range[0] && candidate.cgpa < range[1])
    )
  }

  const openAcademicBucket = (dimension: 'tenth' | 'twelfth' | 'mpe', name: string) => {
    const ranges: Record<'tenth' | 'twelfth' | 'mpe', Record<string, [number, number]>> = {
      tenth: {
        '< 50%': [0, 50],
        '50–59%': [50, 60],
        '60–69%': [60, 70],
        '70–79%': [70, 80],
        '80–89%': [80, 90],
        '90%+': [90, 101],
      },
      twelfth: {
        '< 50%': [0, 50],
        '50–59%': [50, 60],
        '60–69%': [60, 70],
        '70–79%': [70, 80],
        '80–89%': [80, 90],
        '90%+': [90, 101],
      },
      mpe: {
        '< 50': [0, 50],
        '50–99': [50, 100],
        '100–149': [100, 150],
        '150–179': [150, 180],
        '180+': [180, 201],
      },
    }
    const range = ranges[dimension][name]
    if (!range) return
    const valueFor = (candidate: RecruiterCandidateRecord) =>
      dimension === 'tenth'
        ? candidate.tenthPercentage
        : dimension === 'twelfth'
          ? candidate.twelfthPercentage
          : candidate.mpeCutOff
    openCandidateDrilldown(
      `${dimension === 'mpe' ? 'MPE' : dimension === 'tenth' ? '10th' : '12th'} ${name}`,
      candidates.filter((candidate) => valueFor(candidate) >= range[0] && valueFor(candidate) < range[1])
    )
  }

  const exportCandidates = selectedCandidates.length ? selectedCandidates : candidateResults
  const exportRows = () =>
    exportCandidates.map((c) => {
      const score = scoreCandidate(c)
      return {
        'Application ID': c.applicationId,
        Timestamp: c.timestamp,
        'Full Name': c.fullName,
        Email: c.email,
        Mobile: c.mobileNumber,
        City: c.city,
        State: c.state,
        '10th %': c.tenthPercentage || 0,
        '12th %': c.twelfthPercentage || 0,
        'MPE Cut-Off': c.mpeCutOff || 0,
        College: c.collegeName,
        Degree: `${c.degree} (${c.branch})`,
        CGPA: c.cgpa,
        'Passing Year': c.passingYear,
        'Programming Languages': c.programmingLanguages.join(', '),
        'All Skills': c.allSkills.join(', '),
        'Candidate Score': score.overall,
        'Academic Score': score.academic,
        'Skill Score': score.skills,
        'Project Score': score.projects,
        'Experience Score': score.experience,
        'Hackathon Participant': c.hasHackathon ? 'Yes' : 'No',
        'Leadership Experience': c.hasLeadership ? 'Yes' : 'No',
        'Extra Curricular Score': c.extraCurricularScore || 0,
        'Preferred Domain': c.preferredDomain,
        'Work Mode': c.preferredWorkMode,
        'Problem Solving': c.problemSolvingRating,
        Status: getCandidateStatus(c),
        'Shortlist Criteria Met': meetsShortlistCriteria(c) ? 'Yes' : 'No',
        'Photo URL': c.photoUrl,
        'Resume URL': c.resumeUrl,
        'Generated PDF URL': c.generatedPdfUrl || '',
      }
    })

  const handleExportCsv = () => {
    const rows = exportRows()
    if (rows.length === 0) return
    const headers = Object.keys(rows[0])
    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '')
      return `"${s.replace(/"/g, '""')}"`
    }
    const csvContent = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => headers.map((h) => escapeCsv(r[h as keyof typeof r])).join(',')),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `TRUSTGRID-AI-GETG3-Candidates-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast({ type: 'success', title: 'CSV Exported', description: `${rows.length} candidate records exported.` })
  }

  const handleExportExcel = () => {
    const rows = exportRows()
    if (rows.length === 0) return
    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'GET-G3 Candidates')
    XLSX.writeFile(
      workbook,
      `TRUSTGRID-AI-GETG3-Candidates-${new Date().toISOString().slice(0, 10)}.xlsx`
    )
    toast({
      type: 'success',
      title: 'Excel Workbook Exported',
      description: `${rows.length} candidate records exported to .xlsx.`,
    })
  }

  const handleExportPdfReport = () => {
    if (candidates.length === 0) return
    const report = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
    const margin = 42
    const lineHeight = 16
    const pageHeight = report.internal.pageSize.getHeight()
    const textWidth = report.internal.pageSize.getWidth() - margin * 2
    let cursorY = margin
    const write = (value: string, size = 10, bold = false) => {
      report.setFont('helvetica', bold ? 'bold' : 'normal')
      report.setFontSize(size)
      const wrapped = report.splitTextToSize(value, textWidth) as string[]
      if (cursorY + wrapped.length * lineHeight > pageHeight - margin) {
        report.addPage()
        cursorY = margin
      }
      report.text(wrapped, margin, cursorY)
      cursorY += wrapped.length * lineHeight + 3
    }

    write('TRUSTGRID.AI · Recruitment Intelligence Report', 18, true)
    write(`Generated ${new Date().toLocaleString()} · ${candidates.length} applicants`, 10)
    write(
      `Cohort averages — CGPA ${analytics.avgCgpa.toFixed(2)} · 10th ${metrics.avgTenth}% · 12th ${metrics.avgTwelfth}% · MPE ${metrics.avgMpe}/200 · Candidate score ${analytics.avgScore.toFixed(1)}/100`,
      10
    )
    write(
      `Shortlist rules: CGPA > 8, 10th > 80%, 12th > 80%, MPE > 150, 2+ projects, skill score > 70. ${analytics.shortlistCount} applicant(s) match.`,
      9
    )
    write('All applicant details', 13, true)
    candidates.forEach((candidate) => {
      write(candidate.fullName || 'Name not provided', 11, true)
      write(`Application ID: ${candidate.applicationId} · Status: ${getCandidateStatus(candidate)}`, 9)
      write(`Email: ${candidate.email || 'Not provided'} · Phone: ${candidate.mobileNumber || 'Not provided'}`, 9)
      write(`Location: ${[candidate.city, candidate.state, candidate.country].filter(Boolean).join(', ') || 'Not provided'}`, 9)
      write(
        `Education: ${candidate.collegeName || 'College not provided'} · ${[candidate.degree, candidate.branch].filter(Boolean).join(' - ') || 'Degree not provided'} · Passing year ${candidate.passingYear || 'Not provided'} · CGPA ${candidate.cgpa}`,
        9
      )
      write(
        `Scores: 10th ${candidate.tenthPercentage}% · 12th ${candidate.twelfthPercentage}% · MPE Cut-Off ${candidate.mpeCutOff}/200`,
        9
      )
      write(`Programming languages: ${candidate.programmingLanguages.join(', ') || 'Not provided'}`, 9)
      write(`Skills: ${candidate.allSkills.join(', ') || 'Not provided'}`, 9)
      write('')
    })

    report.save(`TRUSTGRID-AI-Recruitment-Report-${new Date().toISOString().slice(0, 10)}.pdf`)
    toast({
      type: 'success',
      title: 'All Applicants PDF Exported',
      description: `${candidates.length} candidate record(s) included.`,
    })
  }

  const handleExportAnalytics = () => {
    const workbook = XLSX.utils.book_new()
    const summary = [
      { Metric: 'Total applications', Value: candidates.length },
      { Metric: 'Applications today', Value: analytics.today },
      { Metric: 'Applications this week', Value: analytics.thisWeek },
      { Metric: 'Average CGPA', Value: analytics.avgCgpa.toFixed(2) },
      { Metric: 'Average talent score', Value: analytics.avgScore.toFixed(1) },
      { Metric: 'Potential shortlist', Value: analytics.shortlistCount },
    ]
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summary), 'Summary')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.scoreDistribution), 'Talent score')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.cgpaDistribution), 'CGPA')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.tenthDistribution), '10th marks')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.twelfthDistribution), '12th marks')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.mpeDistribution), 'MPE')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.branchDistribution), 'Branches')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.skillHeatmap), 'Skills')
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analytics.collegeIntelligence), 'Colleges')
    XLSX.writeFile(workbook, `trustgrid-analytics-${new Date().toISOString().slice(0, 10)}.xlsx`)
    toast({
      type: 'success',
      title: 'Analytics downloaded',
      description: 'Workbook contains summary, score, academic, branch, skill, and college data.',
    })
  }

  const handleEmailSelectedCandidates = () => {
    const emails = selectedCandidates.map((candidate) => candidate.email).filter(Boolean)
    if (emails.length === 0) return
    window.location.href = `mailto:?bcc=${encodeURIComponent(emails.join(','))}`
  }

  const renderCandidateCell = (candidate: RecruiterCandidateRecord, column: TableColumnKey) => {
    switch (column) {
      case 'applicationId': return <span className="font-mono text-xs font-semibold text-primary">{candidate.applicationId}</span>
      case 'name': return <span className="font-semibold">{candidate.fullName}</span>
      case 'email': return candidate.email
      case 'mobile': return candidate.mobileNumber
      case 'college': return candidate.collegeName
      case 'degree': return candidate.degree
      case 'branch': return candidate.branch
      case 'cgpa': return candidate.cgpa.toFixed(2)
      case 'tenth': return `${candidate.tenthPercentage}%`
      case 'twelfth': return `${candidate.twelfthPercentage}%`
      case 'mpe': return candidate.mpeCutOff
      case 'status': return <Badge variant="secondary">{getCandidateStatus(candidate)}</Badge>
      case 'date': return formatDateReadable(candidate.timestamp)
      case 'score': return scoreCandidate(candidate).overall
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <BrandLogo size="lg" showWordmark={false} />
              <div className="space-y-1">
                <Badge variant="cyan" className="gap-1">
                  <Lock className="h-3 w-3" />
                  Restricted Admin Access
                </Badge>
                <h1 className="font-display text-2xl font-extrabold text-foreground">
                  TRUSTGRID.AI Admin Portal
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Sign in with authorized recruiter credentials to access candidate records and
                  analytics.
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">Admin Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Enter admin email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="admin-password">Password</Label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {setup && (
                <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs text-blue-900">
                  <p className="font-semibold">Set up your authenticator (first sign-in only)</p>
                  <p>
                    Open Google Authenticator or a similar app on your phone, add an account, and scan this QR
                    code. Then enter the 6-digit code it shows.
                  </p>
                  <img
                    src={setup.qrCode}
                    alt="QR code to scan with your authenticator app"
                    className="mx-auto h-48 w-48 rounded-lg bg-white p-2"
                  />
                  {setup.secret && (
                    <p className="break-all">
                      Cannot scan it? Type this key into the app: <strong>{setup.secret}</strong>
                    </p>
                  )}
                </div>
              )}

              {codeRequested && (
                <div className="space-y-1.5">
                  <Label htmlFor="admin-code">Authenticator Code</Label>
                  <Input
                    id="admin-code"
                    inputMode="numeric"
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Enter 6-digit code"
                    value={loginCode}
                    onChange={(e) => setLoginCode(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              )}

              {loginError && (
                <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full gap-2" disabled={isSigningIn}>
                <Lock className="h-4 w-4" />
                Sign In to Admin Dashboard
              </Button>
            </form>

            <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Candidate Login
              </Link>
              <Link to="/signup" className="font-semibold text-primary hover:underline">
                Candidate Sign Up
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f9ff] text-slate-900">
      <Navbar />
      <main className="flex-1 py-8 sm:py-10">
        <div className="container space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge variant="cyan">Recruiter Operations</Badge>
                <Badge variant="emerald">Live Google Sheets Sync</Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                TRUSTGRID.AI GET-G3 Talent Analytics
              </h1>
              <p className="text-sm text-muted-foreground">
                Real-time applicant pipeline for SDE/FDE Skill Acceleration Internship 2028.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={refreshCandidates}
                disabled={isRefreshing || loading}
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleAdminLogout}
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Recruitment command center views"
            className="flex flex-wrap gap-2 rounded-2xl border border-border/70 bg-card/70 p-2"
          >
            {([
              ['overview', 'Executive Overview'],
              ['users', 'Registered Users'],
              ['candidates', 'Candidate Intelligence'],
              ['analytics', 'Analytics Center'],
              ['actions', 'Action Center'],
            ] as const).map(([view, label]) => (
              <button
                key={view}
                type="button"
                role="tab"
                aria-selected={activeView === view}
                onClick={() => setActiveView(view)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  activeView === view
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loadError && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {loadError}
            </div>
          )}

          {loading && activeView === 'overview' ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-2xl" />)}
            </div>
          ) : !loading && activeView === 'overview' && (
            <section aria-label="Executive recruitment metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  label: 'Total applications',
                  value: metrics.total,
                  detail: `${analytics.thisWeek} received this week`,
                  trend: analytics.days.map((day) => day.count),
                  icon: Users,
                  onClick: () => openCandidateSlice('all'),
                },
                {
                  label: 'Applications today',
                  value: analytics.today,
                  detail: 'Compared against the recent 14-day pattern',
                  trend: analytics.days.map((day) => day.count),
                  icon: CalendarCheck,
                  onClick: () => {
                    const today = new Date().toLocaleDateString('sv-SE')
                    openCandidateSlice('date', today)
                  },
                },
                {
                  label: 'Average CGPA',
                  value: analytics.avgCgpa.toFixed(2),
                  detail: 'Cohort average · out of 10',
                  trend: analytics.cgpaDistribution.map((bucket) => bucket.count),
                  icon: GraduationCap,
                  onClick: () => setActiveView('analytics'),
                },
                {
                  label: 'Top talent score',
                  value: `${analytics.bestScore}/100`,
                  detail: 'Highest transparent score in this cohort',
                  trend: analytics.scoreDistribution.map((bucket) => bucket.count),
                  icon: Sparkles,
                  onClick: () => {
                    resetCandidateFilters()
                    setSortKey('score')
                    setSortDirection('desc')
                    setActiveView('candidates')
                  },
                },
                {
                  label: 'Shortlisted',
                  value: candidates.filter((candidate) => getCandidateStatus(candidate) === 'Shortlisted').length,
                  detail: 'Current pipeline status',
                  trend: analytics.statusDistribution.map((status) => status.count),
                  icon: CheckCircle2,
                  onClick: () => openCandidateSlice('status', 'Shortlisted'),
                },
                {
                  label: 'Pending review',
                  value: candidates.filter((candidate) => getCandidateStatus(candidate) === 'Review Pending').length,
                  detail: 'Review annotations are browser-local',
                  trend: analytics.statusDistribution.map((status) => status.count),
                  icon: CalendarDays,
                  onClick: () => openCandidateSlice('status', 'Review Pending'),
                },
                {
                  label: 'Female applicants',
                  value: analytics.female,
                  detail: `${candidates.length ? ((analytics.female / candidates.length) * 100).toFixed(1) : '0.0'}% of applicant pool`,
                  trend: analytics.genderDistribution.map((group) => group.count),
                  icon: User,
                  onClick: () => openCandidateSlice('gender', 'Female'),
                },
                {
                  label: 'Male applicants',
                  value: analytics.male,
                  detail: `${candidates.length ? ((analytics.male / candidates.length) * 100).toFixed(1) : '0.0'}% of applicant pool`,
                  trend: analytics.genderDistribution.map((group) => group.count),
                  icon: User,
                  onClick: () => openCandidateSlice('gender', 'Male'),
                },
              ].map(({ label, value, detail, trend, icon: Icon, onClick }) => {
                const max = Math.max(1, ...trend)
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className="group rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50 p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                        <p className="mt-2 font-display text-3xl font-bold text-slate-900">{value}</p>
                        <p className="mt-1 text-xs text-slate-500">{detail}</p>
                      </div>
                      <span className="rounded-xl bg-blue-100 p-2.5 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div aria-hidden="true" className="mt-4 flex h-7 items-end gap-1">
                      {trend.slice(-12).map((count, index) => (
                        <span
                          key={`${index}-${count}`}
                          className="min-w-1 flex-1 rounded-t-sm bg-blue-400/70 transition-colors group-hover:bg-blue-600/80"
                          style={{ height: `${Math.max(10, (count / max) * 100)}%` }}
                        />
                      ))}
                    </div>
                  </button>
                )
              })}
            </section>
          )}

          {!loading && activeView === 'actions' && (
            <section className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold">Action Center</h2>
                <p className="mt-1 text-sm text-muted-foreground">Export useful views, prepare a shortlist, and take browser-local bulk actions.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <article className="glass-card rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-5">
                  <h3 className="font-semibold">Export applicants</h3>
                  <p className="mt-1 text-xs text-muted-foreground">CSV and Excel use the filtered or selected list. The PDF includes every applicant and their basic details.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={handleExportCsv} disabled={exportCandidates.length === 0}><Download className="h-4 w-4" />CSV</Button>
                    <Button type="button" size="sm" variant="outline" onClick={handleExportExcel} disabled={exportCandidates.length === 0}><FileSpreadsheet className="h-4 w-4" />Excel</Button>
                    <Button type="button" size="sm" variant="outline" onClick={handleExportPdfReport} disabled={candidates.length === 0}><FileText className="h-4 w-4" />All Applicants PDF</Button>
                  </div>
                </article>
                <article className="glass-card rounded-2xl border border-border/70 p-5">
                  <h3 className="font-semibold">Shortlist &amp; select</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Use the current shortlist criteria or select the filtered results for batch review.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={() => {
                      resetCandidateFilters()
                      setShortlistOnly(true)
                      setActiveView('candidates')
                    }}><CheckCircle2 className="h-4 w-4" />Review shortlist</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => {
                      setSelectedCandidateIds(candidateResults.map((candidate) => candidate.applicationId))
                      setActiveView('candidates')
                    }}>Select filtered ({candidateResults.length})</Button>
                    {selectedCandidateIds.length > 0 && (
                      <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedCandidateIds([])}>Clear selection</Button>
                    )}
                  </div>
                </article>
                <article className="glass-card rounded-2xl border border-border/70 p-5">
                  <h3 className="font-semibold">Bulk review</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{selectedCandidates.length} selected · changes remain local to this browser.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" variant="outline" disabled={!selectedCandidates.length} onClick={() => updateSelectedCandidates('Shortlisted')}>Shortlist</Button>
                    <Button type="button" size="sm" variant="outline" disabled={!selectedCandidates.length} onClick={() => updateSelectedCandidates('Rejected')}>Reject</Button>
                    <Button type="button" size="sm" variant="outline" disabled={!selectedCandidates.length} onClick={handleEmailSelectedCandidates}><Mail className="h-4 w-4" />Email</Button>
                  </div>
                </article>
                <article className="glass-card rounded-2xl border border-border/70 p-5">
                  <h3 className="font-semibold">Analytics workbook</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Download overview, score distribution, academics, branches, skills, and college summaries.</p>
                  <Button className="mt-4" size="sm" variant="secondary" type="button" onClick={handleExportAnalytics}><Download className="h-4 w-4" />Download analytics</Button>
                </article>
                <article className="glass-card rounded-2xl border border-dashed border-border/70 p-5">
                  <h3 className="font-semibold">Reviewer assignment &amp; groups</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Shared reviewer accounts and candidate groups require backend support not exposed by the current API.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" variant="outline" disabled title="Unavailable: no reviewer-assignment API">Assign reviewer</Button>
                    <Button type="button" size="sm" variant="outline" disabled title="Unavailable: no shared candidate-group API">Create group</Button>
                  </div>
                </article>
              </div>
            </section>
          )}

          {!loading && activeView === 'analytics' && (
            <section className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold">Applicant bell curve &amp; percentile analysis</h2>
                <p className="mt-1 text-sm text-muted-foreground">Distribution bands and cohort thresholds from the applicant records currently returned by the recruiter API.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  {
                    label: 'Top 5% score threshold',
                    value: `${analytics.top5Score}/100`,
                    onClick: () => openCandidateDrilldown('Top 5% talent scores', candidates.filter((candidate) => scoreCandidate(candidate).overall >= analytics.top5Score)),
                  },
                  {
                    label: 'Top 10% score threshold',
                    value: `${analytics.top10Score}/100`,
                    onClick: () => openCandidateDrilldown('Top 10% talent scores', candidates.filter((candidate) => scoreCandidate(candidate).overall >= analytics.top10Score)),
                  },
                  {
                    label: 'Top 25% score threshold',
                    value: `${analytics.top25Score}/100`,
                    onClick: () => openCandidateDrilldown('Top 25% talent scores', candidates.filter((candidate) => scoreCandidate(candidate).overall >= analytics.top25Score)),
                  },
                  {
                    label: 'Average score range',
                    value: `${analytics.averageScoreRange[0]}–${analytics.averageScoreRange[1]}`,
                    onClick: () => openCandidateDrilldown('Average talent score range', candidates.filter((candidate) => {
                      const score = scoreCandidate(candidate).overall
                      return score >= analytics.averageScoreRange[0] && score <= analytics.averageScoreRange[1]
                    })),
                  },
                  {
                    label: 'Bottom 10% threshold',
                    value: `${analytics.bottom10Score}/100`,
                    onClick: () => openCandidateDrilldown('Bottom 10% talent scores', candidates.filter((candidate) => scoreCandidate(candidate).overall <= analytics.bottom10Score)),
                  },
                ].map((item) => (
                  <button key={item.label} type="button" onClick={item.onClick} className="glass-card rounded-2xl border border-border/70 p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.label}</p>
                    <p className="mt-2 font-display text-2xl font-extrabold">{item.value}</p>
                  </button>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Applications by day · last 14 days</h3>
                  <div className="mt-4 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={analytics.days}
                        onClick={(state) => {
                          const date = state?.activePayload?.[0]?.payload?.date
                          if (date) openCandidateSlice('date', date)
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="count"
                          stroke="#2563EB"
                          fill="#93C5FD"
                          fillOpacity={0.35}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">CGPA distribution</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Applicants grouped by undergraduate CGPA.</p>
                  <div className="mt-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.cgpaDistribution}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#6366F1"
                          radius={[6, 6, 0, 0]}
                          onClick={(entry) => openCgpaBucket(entry?.payload?.name)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="xl:col-span-2 grid gap-4 sm:grid-cols-3">
                  {[
                    { title: '10th percentage distribution', dimension: 'tenth' as const, data: analytics.tenthDistribution, color: '#06B6D4' },
                    { title: '12th percentage distribution', dimension: 'twelfth' as const, data: analytics.twelfthDistribution, color: '#6366F1' },
                    { title: 'MPE cut-off distribution', dimension: 'mpe' as const, data: analytics.mpeDistribution, color: '#F59E0B' },
                  ].map((chart) => (
                    <div key={chart.dimension} className="glass-card rounded-2xl p-4">
                      <h3 className="font-display text-sm font-bold">{chart.title}</h3>
                      <div className="mt-3 h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chart.data}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                            <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar
                              dataKey="count"
                              fill={chart.color}
                              radius={[5, 5, 0, 0]}
                              onClick={(entry) => openAcademicBucket(chart.dimension, entry?.payload?.name)}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold">Candidate score distribution</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Transparent weighted index, not an AI decision.</p>
                    </div>
                    <Badge variant="secondary">0–100</Badge>
                  </div>
                  <div className="mt-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.scoreDistribution}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#10B981"
                          radius={[6, 6, 0, 0]}
                          onClick={(entry) => openScoreBucket(entry?.payload?.name)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Score bands: 0–39 below average · 40–69 developing · 70–84 strong · 85+ top tier.
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Applications by gender</h3>
                  <div className="mt-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.genderDistribution}
                          dataKey="count"
                          nameKey="name"
                          innerRadius={58}
                          outerRadius={92}
                          paddingAngle={3}
                        >
                          {analytics.genderDistribution.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                              onClick={() => openCandidateSlice('gender', entry.name)}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Applications by branch</h3>
                  <div className="mt-3 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.branchDistribution} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#06B6D4"
                          radius={[0, 6, 6, 0]}
                          onClick={(entry) => openCandidateSlice('branch', entry?.payload?.name)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Preferred domains</h3>
                  <div className="mt-3 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.domainDistribution} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#3B82F6"
                          radius={[0, 6, 6, 0]}
                          onClick={(entry) => openCandidateSlice('domain', entry?.payload?.name)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
                <div className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold">College intelligence</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Averages are based on candidates currently returned by the dashboard.</p>
                    </div>
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                      <thead className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th className="pb-3 pr-3">College</th>
                          <th className="pb-3 pr-3">Applicants</th>
                          <th className="pb-3 pr-3">Avg CGPA</th>
                          <th className="pb-3 pr-3">Avg 10th</th>
                          <th className="pb-3 pr-3">Avg 12th</th>
                          <th className="pb-3 pr-3">Avg MPE</th>
                          <th className="pb-3 pr-3">Avg skill score</th>
                          <th className="pb-3">Avg score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {analytics.collegeIntelligence.map((college) => (
                          <tr key={college.name}>
                            <td className="py-3 pr-3 font-medium">
                              <button type="button" className="text-left hover:text-primary hover:underline" onClick={() => openCandidateSlice('college', college.name)}>
                                {college.name}
                              </button>
                            </td>
                            <td className="py-3 pr-3">{college.count}</td>
                            <td className="py-3 pr-3">{college.avgCgpa.toFixed(2)}</td>
                            <td className="py-3 pr-3">{college.avgTenth.toFixed(1)}%</td>
                            <td className="py-3 pr-3">{college.avgTwelfth.toFixed(1)}%</td>
                            <td className="py-3 pr-3">{college.avgMpe.toFixed(1)}</td>
                            <td className="py-3 pr-3">{college.avgSkillScore.toFixed(1)}</td>
                            <td className="py-3 font-semibold">{college.avgScore.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {analytics.collegeIntelligence.length === 0 && (
                      <p className="py-8 text-center text-sm text-muted-foreground">No college data available yet.</p>
                    )}
                  </div>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-border/70 p-4">
                      <h4 className="font-semibold">Most skilled colleges</h4>
                      <div className="mt-3 space-y-2">
                        {analytics.mostSkilledColleges.slice(0, 3).map((college) => (
                          <button key={college.name} type="button" onClick={() => openCandidateSlice('college', college.name)} className="flex w-full justify-between gap-3 text-left text-xs hover:text-primary">
                            <span className="truncate">{college.name}</span>
                            <span className="font-semibold">{college.avgSkillScore.toFixed(1)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <h4 className="font-semibold">Fastest growing · last 30 days</h4>
                      <div className="mt-3 space-y-2">
                        {analytics.fastestGrowingColleges.slice(0, 3).map((college) => (
                          <button key={college.name} type="button" onClick={() => openCandidateSlice('college', college.name)} className="flex w-full justify-between gap-3 text-left text-xs hover:text-primary">
                            <span className="truncate">{college.name}</span>
                            <span className="font-semibold">{college.growth > 0 ? `+${college.growth}` : college.growth}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Skills heatmap</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Share of applicants listing each skill.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {analytics.skillHeatmap.map((skill) => (
                      <button
                        type="button"
                        key={skill.name}
                        onClick={() => openCandidateSlice('skill', skill.name)}
                        className="rounded-xl border border-border/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm"
                        style={{
                          backgroundColor: `rgba(37, 99, 235, ${0.04 + Math.min(skill.rate, 100) / 1000})`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold">{skill.name}</span>
                          <span>{skill.count}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background/80">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${skill.rate}%` }} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-4">
                {[
                  { title: 'Applicants by state', dimension: 'state', data: analytics.stateDistribution },
                  { title: 'Applicants by graduation year', dimension: 'year', data: analytics.yearDistribution },
                  { title: 'Experience mix', dimension: 'experience', data: analytics.experienceDistribution },
                  { title: 'Application status mix', dimension: 'status', data: analytics.statusDistribution },
                ].map((chart) => (
                  <div key={chart.title} className="glass-card rounded-2xl p-5">
                    <h3 className="font-display text-base font-bold">{chart.title}</h3>
                    <div className="mt-3 h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chart.data}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            dataKey="count"
                            fill="#14B8A6"
                            radius={[5, 5, 0, 0]}
                            onClick={(entry) => openCandidateSlice(chart.dimension, entry?.payload?.name)}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeView === 'users' && <RegisteredUsersPanel />}

          {/* Candidate Search & Filters */}
          {activeView === 'candidates' && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold">Talent pool</h2>
                <p className="text-xs text-muted-foreground">
                  Showing {candidateResults.length} of {candidates.length} applicants · recruiter data remains unchanged
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={resetCandidateFilters}
                >
                  Reset filters
                </Button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, ID, email, mobile, college, branch, GitHub, LinkedIn, or skill..."
                  className="pl-9"
                />
              </div>

              <Button type="button" variant="outline" onClick={() => setFiltersExpanded(true)}>
                <Filter className="h-4 w-4" />
                Filters
                {activeFilterPills.length > 0 && (
                  <Badge variant="secondary">{activeFilterPills.length}</Badge>
                )}
              </Button>
            </div>

            <Dialog open={filtersExpanded} onOpenChange={setFiltersExpanded}>
              <DialogContent className="fixed inset-y-0 right-0 left-auto top-0 h-screen max-h-screen w-full max-w-xl translate-x-0 translate-y-0 overflow-y-auto rounded-none rounded-l-2xl">
                <DialogHeader>
                  <DialogTitle>Candidate filters</DialogTitle>
                  <DialogDescription>Existing filters apply together. Remove any active filter from the candidate list.</DialogDescription>
                </DialogHeader>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Select value={domainFilter} onValueChange={setDomainFilter}>
                  <SelectTrigger>
                    <Filter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                    <SelectValue placeholder="Domain" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Domains</SelectItem>
                    {PREFERRED_DOMAINS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={collegeFilter}
                  onValueChange={(value) => {
                    setCollegeFilter(value)
                    setDegreeFilter('ALL')
                    setBranchFilter('ALL')
                    setGraduationYearFilter('ALL')
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="College" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Colleges</SelectItem>
                    {availableColleges.map((college) => <SelectItem key={college} value={college}>{college}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select
                  value={degreeFilter}
                  onValueChange={(value) => {
                    setDegreeFilter(value)
                    setBranchFilter('ALL')
                    setGraduationYearFilter('ALL')
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Degree" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Degrees</SelectItem>
                    {availableDegrees.map((degree) => <SelectItem key={degree} value={degree}>{degree}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select
                  value={branchFilter}
                  onValueChange={(value) => {
                    setBranchFilter(value)
                    setGraduationYearFilter('ALL')
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Branch" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Branches</SelectItem>
                    {availableBranches.map((branch) => <SelectItem key={branch} value={branch}>{branch}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={graduationYearFilter} onValueChange={setGraduationYearFilter}>
                  <SelectTrigger><SelectValue placeholder="Graduation year" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Graduation Years</SelectItem>
                    {availableGraduationYears.map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={genderFilter} onValueChange={setGenderFilter}>
                  <SelectTrigger><SelectValue placeholder="Gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Genders</SelectItem>
                    {analytics.genderDistribution.map(({ name, count }) => (
                      <SelectItem key={name} value={name}>{name} ({count})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={workModeFilter} onValueChange={setWorkModeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Work Mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Work Modes</SelectItem>
                    {WORK_MODES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={stateFilter}
                  onValueChange={(value) => {
                    setStateFilter(value)
                    setCollegeFilter('ALL')
                    setDegreeFilter('ALL')
                    setBranchFilter('ALL')
                    setGraduationYearFilter('ALL')
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All States</SelectItem>
                    {uniqueStates.map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Candidate status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All statuses</SelectItem>
                    {uniqueStatuses.map((status) => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1 text-xs font-medium text-muted-foreground">
                  Submitted from
                  <Input type="date" value={dateFromFilter} onChange={(event) => setDateFromFilter(event.target.value)} />
                </label>
                <label className="space-y-1 text-xs font-medium text-muted-foreground">
                  Submitted to
                  <Input type="date" value={dateToFilter} onChange={(event) => setDateToFilter(event.target.value)} />
                </label>
                <label className="space-y-1 text-xs font-medium text-muted-foreground">
                  University
                  <Input disabled placeholder="Not available in recruiter summary" aria-label="University filter unavailable" />
                </label>
                <label className="space-y-1 text-xs font-medium text-muted-foreground">
                  Certifications
                  <Input disabled placeholder="Not available in recruiter summary" aria-label="Certification filter unavailable" />
                </label>
              </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-2.5">
              <Select value={cgpaFilter} onValueChange={setCgpaFilter}>
                <SelectTrigger><SelectValue placeholder="CGPA range" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All CGPA</SelectItem>
                  <SelectItem value="6-7">6.0–7.0</SelectItem>
                  <SelectItem value="7-8">7.0–8.0</SelectItem>
                  <SelectItem value="8-9">8.0–9.0</SelectItem>
                  <SelectItem value="9+">9.0+</SelectItem>
                </SelectContent>
              </Select>
              <Select value={tenthFilter} onValueChange={setTenthFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="10th %" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All 10th %</SelectItem>
                  <SelectItem value="50">10th ≥ 50%</SelectItem>
                  <SelectItem value="60">10th ≥ 60%</SelectItem>
                  <SelectItem value="70">10th ≥ 70%</SelectItem>
                  <SelectItem value="80">10th ≥ 80%</SelectItem>
                  <SelectItem value="90">10th ≥ 90%</SelectItem>
                </SelectContent>
              </Select>

              <Select value={twelfthFilter} onValueChange={setTwelfthFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="12th %" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All 12th %</SelectItem>
                  <SelectItem value="50">12th ≥ 50%</SelectItem>
                  <SelectItem value="60">12th ≥ 60%</SelectItem>
                  <SelectItem value="70">12th ≥ 70%</SelectItem>
                  <SelectItem value="80">12th ≥ 80%</SelectItem>
                  <SelectItem value="90">12th ≥ 90%</SelectItem>
                </SelectContent>
              </Select>

              <Select value={mpeFilter} onValueChange={setMpeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="MPE Cut-Off" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All MPE Cut-Off</SelectItem>
                  <SelectItem value="50">MPE ≥ 50</SelectItem>
                  <SelectItem value="100">MPE ≥ 100</SelectItem>
                  <SelectItem value="150">MPE ≥ 150</SelectItem>
                  <SelectItem value="180">MPE ≥ 180</SelectItem>
                </SelectContent>
              </Select>

              <Select value={minimumScoreFilter} onValueChange={setMinimumScoreFilter}>
                <SelectTrigger><SelectValue placeholder="Score" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Any score</SelectItem>
                  <SelectItem value="60">Score ≥ 60</SelectItem>
                  <SelectItem value="70">Score ≥ 70</SelectItem>
                  <SelectItem value="80">Score ≥ 80</SelectItem>
                  <SelectItem value="90">Score ≥ 90</SelectItem>
                </SelectContent>
              </Select>

              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger><SelectValue placeholder="Projects" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Any projects</SelectItem>
                  <SelectItem value="1">1+ projects</SelectItem>
                  <SelectItem value="2">2+ projects</SelectItem>
                  <SelectItem value="3">3+ projects</SelectItem>
                </SelectContent>
              </Select>

              <Select value={skillFilter} onValueChange={setSkillFilter}>
                <SelectTrigger><SelectValue placeholder="Skill" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All skills</SelectItem>
                  {uniqueSkills.map((skill) => (
                    <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
              <Select value={experienceFilter} onValueChange={setExperienceFilter}>
                <SelectTrigger><SelectValue placeholder="Experience" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All experience</SelectItem>
                  <SelectItem value="EXPERIENCED">Experienced</SelectItem>
                  <SelectItem value="FRESHER">Freshers</SelectItem>
                </SelectContent>
              </Select>

              <Select value={hackathonFilter} onValueChange={setHackathonFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Hackathon" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Hackathons: All</SelectItem>
                  <SelectItem value="YES">Hackathon Participant</SelectItem>
                </SelectContent>
              </Select>

              <Select value={leadershipFilter} onValueChange={setLeadershipFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Leadership" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Leadership: All</SelectItem>
                  <SelectItem value="YES">Has Leadership</SelectItem>
                </SelectContent>
              </Select>

              <Select value={researchFilter} onValueChange={setResearchFilter}>
                <SelectTrigger><SelectValue placeholder="Research" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Research: all</SelectItem>
                  <SelectItem value="YES">Has research papers</SelectItem>
                  <SelectItem value="NO">No research listed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={patentFilter} onValueChange={setPatentFilter}>
                <SelectTrigger><SelectValue placeholder="Patents" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Patents: all</SelectItem>
                  <SelectItem value="YES">Has patents</SelectItem>
                  <SelectItem value="NO">No patents listed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={extraScoreFilter} onValueChange={setExtraScoreFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Extra Curricular" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Extra Score: All</SelectItem>
                  <SelectItem value="2">Score ≥ 2</SelectItem>
                  <SelectItem value="4">Score ≥ 4</SelectItem>
                  <SelectItem value="6">Score ≥ 6</SelectItem>
                </SelectContent>
              </Select>
            </div>
              <div className="mt-4 flex justify-end">
                <Button type="button" onClick={() => setFiltersExpanded(false)}>Apply filters</Button>
              </div>
              </DialogContent>
            </Dialog>

            {activeFilterPills.length > 0 && (
              <div aria-label="Active filters" className="flex flex-wrap gap-2">
                {activeFilterPills.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={filter.clear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 transition hover:bg-blue-100"
                    aria-label={`Remove ${filter.label} filter`}
                  >
                    {filter.label}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}

            <details className="rounded-xl border border-border/70 px-4 py-3">
              <summary className="cursor-pointer text-sm font-semibold">Show / hide table columns</summary>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {TABLE_COLUMNS.map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={columnVisibility[key]}
                      onChange={(event) => {
                        const checkedCount = Object.values(columnVisibility).filter(Boolean).length
                        if (!event.target.checked && checkedCount === 1) return
                        setColumnVisibility((current) => ({ ...current, [key]: event.target.checked }))
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </details>

            <div className="overflow-auto rounded-xl border border-border/70">
              <table className="w-full min-w-[1150px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="w-10 border-b border-border/70 px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all candidates on this page"
                        checked={pageCandidates.length > 0 && pageCandidates.every((candidate) => selectedCandidateIds.includes(candidate.applicationId))}
                        onChange={(event) => {
                          const pageIds = pageCandidates.map((candidate) => candidate.applicationId)
                          setSelectedCandidateIds((current) => event.target.checked
                            ? Array.from(new Set([...current, ...pageIds]))
                            : current.filter((id) => !pageIds.includes(id)))
                        }}
                      />
                    </th>
                    {TABLE_COLUMNS.filter(([key]) => columnVisibility[key]).map(([key, label]) => (
                      <th
                        key={key}
                        className="min-w-[100px] resize-x overflow-auto whitespace-nowrap border-b border-border/70 px-3 py-3 font-semibold"
                        style={{ resize: 'horizontal' }}
                      >
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5"
                          onClick={() => {
                            if (sortKey === key) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
                            else {
                              setSortKey(key)
                              setSortDirection('asc')
                            }
                          }}
                        >
                          {label}
                          {sortKey === key
                            ? sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                            : <ArrowUpDown className="h-3 w-3 opacity-40" />}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {candidateResults.length === 0 ? (
                    <tr><td colSpan={Object.values(columnVisibility).filter(Boolean).length + 1} className="px-4 py-10 text-center text-muted-foreground">No matching candidates found for current filters.</td></tr>
                  ) : pageCandidates.map((candidate) => (
                    <tr
                      key={candidate.applicationId}
                      tabIndex={0}
                      aria-label={`Open ${candidate.fullName} application`}
                      onClick={() => {
                        setCandidateProfileTab('overview')
                        setCandidateNoteDraft('')
                        setSelectedCandidate(candidate)
                      }}
                      onKeyDown={(event) => {
                        if (event.target instanceof HTMLInputElement) return
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setCandidateProfileTab('overview')
                          setCandidateNoteDraft('')
                          setSelectedCandidate(candidate)
                        }
                      }}
                      className="cursor-pointer transition-colors hover:bg-blue-50/80 focus-visible:bg-blue-50 focus-visible:outline-none"
                    >
                      <td className="w-10 px-3 py-3.5" onClick={(event) => event.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${candidate.fullName}`}
                          checked={selectedCandidateIds.includes(candidate.applicationId)}
                          onChange={(event) => {
                            setSelectedCandidateIds((current) => event.target.checked
                              ? [...current, candidate.applicationId]
                              : current.filter((id) => id !== candidate.applicationId))
                          }}
                        />
                      </td>
                      {TABLE_COLUMNS.filter(([key]) => columnVisibility[key]).map(([key]) => (
                        <td key={key} className="max-w-[260px] px-3 py-3.5 text-slate-700">
                          {renderCandidateCell(candidate, key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Showing {candidateResults.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, candidateResults.length)} of {candidateResults.length} candidates · select a row for details
              </p>
              <div className="flex items-center gap-2">
                <Button type="button" size="sm" variant="outline" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}><ChevronLeft className="h-4 w-4" />Previous</Button>
                <span className="min-w-20 text-center text-xs">Page {currentPage} of {pageCount}</span>
                <Button type="button" size="sm" variant="outline" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}>Next<ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
          )}
        </div>
      </main>
      <Footer />

      {/* Candidate Detail Modal */}
      <Dialog
        open={Boolean(selectedCandidate)}
        onOpenChange={() => setSelectedCandidate(null)}
      >
        <DialogContent className="fixed inset-y-0 right-0 left-auto top-0 h-screen max-h-screen w-full max-w-3xl translate-x-0 translate-y-0 overflow-y-auto rounded-none rounded-l-2xl sm:max-w-4xl">
          {selectedCandidate && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  {selectedCandidate.photoUrl && (
                    <img
                      src={selectedCandidate.photoUrl}
                      alt={selectedCandidate.fullName}
                      className="h-14 w-14 rounded-2xl object-cover border border-border"
                    />
                  )}
                  <div>
                    <DialogTitle className="text-xl">{selectedCandidate.fullName}</DialogTitle>
                    <DialogDescription>
                      {selectedCandidate.applicationId} • {selectedCandidate.email} •{' '}
                      {selectedCandidate.mobileNumber}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                <div
                  role="tablist"
                  aria-label="Candidate profile sections"
                  className="flex gap-1 overflow-x-auto border-b border-border/70"
                >
                  {([
                    ['overview', 'Overview'],
                    ['education', 'Education'],
                    ['skills', 'Skills'],
                    ['projects', 'Projects'],
                    ['experience', 'Experience'],
                    ['activities', 'Activities'],
                    ['documents', 'Documents'],
                    ['review', 'Review Notes'],
                    ['history', 'Application History'],
                  ] as const).map(([tab, label]) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={candidateProfileTab === tab}
                      onClick={() => setCandidateProfileTab(tab)}
                      className={`shrink-0 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                        candidateProfileTab === tab
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {candidateProfileTab === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        { label: 'Candidate score', value: `${scoreCandidate(selectedCandidate).overall}/100` },
                        { label: 'Application status', value: getCandidateStatus(selectedCandidate) },
                        { label: 'Location', value: `${selectedCandidate.city}, ${selectedCandidate.state}` },
                        { label: 'Experience', value: selectedCandidate.internships.length + selectedCandidate.workExperiences.length ? 'Experienced' : 'Fresher' },
                        {
                          label: 'Score percentile',
                          value: candidates.length
                            ? `${Math.round((candidates.filter((candidate) => scoreCandidate(candidate).overall <= scoreCandidate(selectedCandidate).overall).length / candidates.length) * 100)}th`
                            : '—',
                        },
                      ].map((item) => (
                        <div key={item.label} className="rounded-xl border border-border/70 bg-muted/25 p-4">
                          <p className="text-xs text-muted-foreground">{item.label}</p>
                          <p className="mt-1 font-semibold">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <h4 className="font-semibold">Email request status</h4>
                      {selectedCandidate.emailStatus?.recorded ? (
                        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                          <p>
                            <span className="text-muted-foreground">Candidate confirmation:</span>{' '}
                            {selectedCandidate.emailStatus.candidate.accepted
                              ? selectedCandidate.emailStatus.candidate.queued
                                ? 'Queued; waiting for email quota'
                                : 'Accepted for sending'
                              : selectedCandidate.emailStatus.candidate.error || 'Not accepted'}
                          </p>
                          <p>
                            <span className="text-muted-foreground">Admin notification:</span>{' '}
                            {selectedCandidate.emailStatus.recruiters.accepted
                              ? selectedCandidate.emailStatus.recruiters.queued
                                ? 'Queued; waiting for email quota'
                                : 'Accepted for sending'
                              : selectedCandidate.emailStatus.recruiters.error || 'Not accepted'}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-muted-foreground">
                          Email request results are not recorded for this application.
                        </p>
                      )}
                      <p className="mt-2 text-xs text-muted-foreground">
                        “Accepted for sending” confirms the mail service accepted the request; it
                        does not confirm inbox delivery.
                      </p>
                    </div>
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                      <p className="text-xs font-semibold text-blue-900">Personal details available in the recruiter summary</p>
                      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <p><span className="text-muted-foreground">Gender:</span> {selectedCandidate.gender || 'Not provided'}</p>
                      <p><span className="text-muted-foreground">Email:</span> {selectedCandidate.email}</p>
                      <p><span className="text-muted-foreground">Mobile:</span> {selectedCandidate.mobileNumber}</p>
                      <p><span className="text-muted-foreground">Location:</span> {[selectedCandidate.city, selectedCandidate.state, selectedCandidate.country].filter(Boolean).join(', ')}</p>
                      <p><span className="text-muted-foreground">LinkedIn:</span> {selectedCandidate.linkedinUrl || 'Not provided'}</p>
                      <p><span className="text-muted-foreground">GitHub:</span> {selectedCandidate.githubUrl || 'Not provided'}</p>
                      </div>
                      <p className="mt-3 text-[11px] text-blue-800">Full address, birth date, university, and uploaded form fields are not returned by the recruiter summary API.</p>
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-semibold">Quick actions</h4>
                        <p className="mt-1 text-[11px] text-muted-foreground">Recruiter-only status and notes are stored in this browser, not in the application backend.</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" onClick={() => updateCandidateStatus(selectedCandidate, 'Shortlisted')}>Shortlist</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => updateCandidateStatus(selectedCandidate, 'Rejected')}>Reject</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => updateCandidateStatus(selectedCandidate, 'On Hold')}>Hold</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => updateCandidateStatus(selectedCandidate, 'Interview Scheduled')}>Interview</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => updateCandidateStatus(selectedCandidate, 'Selected')}>Select</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => updateCandidateStatus(selectedCandidate, 'Review Pending')}>Mark for review</Button>
                        <a href={`mailto:${encodeURIComponent(selectedCandidate.email)}`}><Button type="button" size="sm" variant="outline"><Mail className="h-4 w-4" />Email candidate</Button></a>
                        {selectedCandidate.resumeUrl && (
                          <>
                            <Button type="button" size="sm" variant="outline" onClick={() => setPreviewResumeUrl(selectedCandidate.resumeUrl)}><Eye className="h-4 w-4" />View resume</Button>
                            <a href={selectedCandidate.resumeUrl} target="_blank" rel="noreferrer" download><Button type="button" size="sm" variant="outline"><Download className="h-4 w-4" />Download resume</Button></a>
                          </>
                        )}
                        {selectedCandidate.generatedPdfUrl && (
                          <>
                            <a href={selectedCandidate.generatedPdfUrl} target="_blank" rel="noreferrer"><Button type="button" size="sm" variant="outline"><Eye className="h-4 w-4" />View candidate PDF</Button></a>
                            <a href={selectedCandidate.generatedPdfDownloadUrl || selectedCandidate.generatedPdfUrl} target="_blank" rel="noreferrer" download><Button type="button" size="sm" variant="outline"><Download className="h-4 w-4" />Download PDF</Button></a>
                          </>
                        )}
                      </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-1">
                      <span className="mr-2 text-xs font-medium text-muted-foreground">Recruiter rating</span>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button key={rating} type="button" aria-label={`Rate ${rating} out of 5`} onClick={() => rateCandidate(rating)}>
                          <Star className={`h-5 w-5 ${rating <= (adminCandidateRecords[selectedCandidate.applicationId]?.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                        </button>
                      ))}
                      </div>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <textarea
                        value={candidateNoteDraft}
                        onChange={(event) => setCandidateNoteDraft(event.target.value)}
                        placeholder="Add a private recruiter note..."
                        rows={2}
                        className="min-h-16 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                      />
                      <Button type="button" className="self-end" disabled={!candidateNoteDraft.trim()} onClick={addCandidateNote}>
                        <MessageSquare className="h-4 w-4" />Add note
                      </Button>
                      </div>
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="font-semibold">Score breakdown</h4>
                        {meetsShortlistCriteria(selectedCandidate) && (
                          <Badge variant="emerald">Potential shortlist</Badge>
                        )}
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {Object.entries(scoreCandidate(selectedCandidate))
                          .filter(([key]) => key !== 'overall')
                          .map(([key, value]) => (
                            <div key={key}>
                              <div className="mb-1 flex justify-between text-xs">
                                <span className="capitalize text-muted-foreground">{key}</span>
                                <span className="font-semibold">{value}</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-muted">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
                              </div>
                            </div>
                          ))}
                      </div>
                      <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
                        Weights: {Object.entries(CANDIDATE_SCORE_WEIGHTS)
                          .map(([category, weight]) => `${category} ${Math.round(weight * 100)}%`)
                          .join(' · ')}
                      </p>
                      <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
                        Rule-based estimate using existing dashboard fields. It is not an AI decision or an employment recommendation.
                      </p>
                    </div>
                  </div>
                )}

                {candidateProfileTab === 'education' && (
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { title: 'Undergraduate', school: selectedCandidate.collegeName, detail: `${selectedCandidate.degree} · ${selectedCandidate.branch}`, result: `CGPA ${selectedCandidate.cgpa} · Passing ${selectedCandidate.passingYear}` },
                      { title: '10th', school: selectedCandidate.tenthSchoolName || 'Secondary education', detail: `${selectedCandidate.tenthBoard || 'Board not provided'} · ${selectedCandidate.tenthMedium || 'Medium not provided'} · ${selectedCandidate.tenthPassingYear || 'Year not provided'}`, result: `${selectedCandidate.tenthMarksObtained}/${selectedCandidate.tenthTotalMarks} · ${selectedCandidate.tenthPercentage}%` },
                      { title: '12th / Diploma', school: selectedCandidate.twelfthInstitutionName || 'Higher secondary education', detail: `${selectedCandidate.twelfthBoard || 'Board not provided'} · ${selectedCandidate.twelfthStream || 'Stream not provided'} · ${selectedCandidate.twelfthPassingYear || 'Year not provided'}`, result: `${selectedCandidate.twelfthMarksObtained}/${selectedCandidate.twelfthTotalMarks} · ${selectedCandidate.twelfthPercentage}%` },
                      { title: 'MPE cut-off', school: 'Entrance assessment', detail: 'Mathematics + Physics + Entrance', result: `${selectedCandidate.mpeCutOff} / 200` },
                    ].map((item) => (
                      <div key={item.title} className="rounded-xl border border-border/70 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.title}</p>
                        <p className="mt-2 font-semibold">{item.school}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                        <p className="mt-3 text-sm font-medium">{item.result}</p>
                      </div>
                    ))}
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <h4 className="font-semibold">MPC subject marks</h4>
                      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {[
                          ['Mathematics', selectedCandidate.mpcMarks?.mathematicsObtained, selectedCandidate.mpcMarks?.mathematicsTotal],
                          ['Physics', selectedCandidate.mpcMarks?.physicsObtained, selectedCandidate.mpcMarks?.physicsTotal],
                          ['Chemistry', selectedCandidate.mpcMarks?.chemistryObtained, selectedCandidate.mpcMarks?.chemistryTotal],
                          ['English', selectedCandidate.mpcMarks?.englishObtained, selectedCandidate.mpcMarks?.englishTotal],
                          ['Computer Science', selectedCandidate.mpcMarks?.computerScienceObtained, selectedCandidate.mpcMarks?.computerScienceTotal],
                        ].map(([label, obtained, total]) => (
                          <p key={String(label)}>{String(label)}: {obtained || '—'} / {total || '—'}</p>
                        ))}
                      </div>
                      <div className="mt-3 grid gap-2 rounded-lg bg-muted/40 p-3 text-xs sm:grid-cols-3">
                        <p>MPC aggregate: <strong>{aggregateMarksPercentage(selectedCandidate.mpcMarks, ['mathematicsObtained', 'physicsObtained', 'chemistryObtained'])}</strong></p>
                        <p>Science aggregate: <strong>{aggregateMarksPercentage(selectedCandidate.mpcMarks, ['physicsObtained', 'chemistryObtained'])}</strong></p>
                        <p>Total academic percentage: <strong>{aggregateMarksPercentage(selectedCandidate.mpcMarks, ['mathematicsObtained', 'physicsObtained', 'chemistryObtained', 'englishObtained', 'computerScienceObtained'])}</strong></p>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        Semester CGPA: {(selectedCandidate.semesterCgpas || []).map((cgpa, index) => cgpa === '' ? null : `Sem ${index + 1}: ${cgpa}`).filter(Boolean).join(' · ') || 'Not provided'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border/70 p-4">
                      <h4 className="font-semibold">Entrance examination snapshot</h4>
                      <p className="mt-2 text-sm">
                        {selectedCandidate.entranceExams?.examTypes?.includes('Not Attempted')
                          ? 'Not Attempted'
                          : (selectedCandidate.entranceExams?.examTypes || []).map((exam) => {
                              if (exam === 'JEE Main') return `JEE Main ${selectedCandidate.entranceExams.jeeMainYear}: ${selectedCandidate.entranceExams.jeeMainPercentile} percentile, score ${selectedCandidate.entranceExams.jeeMainScore}, AIR ${selectedCandidate.entranceExams.jeeMainRank}`
                              if (exam === 'JEE Advanced') return `JEE Advanced ${selectedCandidate.entranceExams.jeeAdvancedYear}: score ${selectedCandidate.entranceExams.jeeAdvancedScore}, rank ${selectedCandidate.entranceExams.jeeAdvancedRank}`
                              if (exam === 'BITSAT') return `BITSAT ${selectedCandidate.entranceExams.bitsatYear}: ${selectedCandidate.entranceExams.bitsatScore}`
                              if (exam === 'Other') return `${selectedCandidate.entranceExams.otherExamName}: ${selectedCandidate.entranceExams.otherExamScore}, rank ${selectedCandidate.entranceExams.otherExamRank}`
                              return exam
                            }).join(' · ') || 'No entrance exam details provided'}
                      </p>
                    </div>
                  </div>
                )}

                {candidateProfileTab === 'skills' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="mb-2 text-sm font-semibold">Programming languages</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCandidate.programmingLanguages.map((skill) => (
                          <Badge key={skill} variant="cyan">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                    {selectedCandidate.certifications && (
                      <div>
                        <h4 className="mb-1 text-sm font-semibold">Certifications</h4>
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{selectedCandidate.certifications}</p>
                      </div>
                    )}
                    <div>
                      <h4 className="mb-2 text-sm font-semibold">All listed skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCandidate.allSkills.map((skill) => (
                          <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {candidateProfileTab === 'projects' && (
                  <div className="space-y-3">
                    {selectedCandidate.projects.map((project, index) => (
                      <article key={`${project.title}-${index}`} className="rounded-xl border border-border/70 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="font-semibold">{project.title}</h4>
                            <p className="mt-1 text-xs text-primary">{project.techStack}</p>
                          </div>
                          <Badge variant="secondary">{project.duration}</Badge>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">Role: {project.role}</p>
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{project.description}</p>
                        <div className="mt-3 flex flex-wrap gap-3 text-xs">
                          {project.githubUrl && <a className="text-primary hover:underline" href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink className="inline h-3 w-3" /></a>}
                          {project.liveUrl && <a className="text-primary hover:underline" href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink className="inline h-3 w-3" /></a>}
                        </div>
                      </article>
                    ))}
                    {selectedCandidate.projects.length === 0 && (
                      <p className="py-8 text-center text-sm text-muted-foreground">No project details returned.</p>
                    )}
                  </div>
                )}

                {candidateProfileTab === 'experience' && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <h4 className="mb-3 text-sm font-semibold">Internships</h4>
                      <div className="space-y-2">
                        {selectedCandidate.internships.map((item, index) => (
                          <div key={`${item.companyName}-${index}`} className="rounded-xl border border-border/70 p-3">
                            <p className="font-semibold">{item.companyName}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{item.role} · {item.duration}</p>
                          </div>
                        ))}
                        {selectedCandidate.internships.length === 0 && <p className="text-xs text-muted-foreground">No internships listed.</p>}
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-3 text-sm font-semibold">Work experience</h4>
                      <div className="space-y-2">
                        {selectedCandidate.workExperiences.map((item, index) => (
                          <div key={`${item.companyName}-${index}`} className="rounded-xl border border-border/70 p-3">
                            <p className="font-semibold">{item.companyName}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{item.designation} · {item.duration}</p>
                          </div>
                        ))}
                        {selectedCandidate.workExperiences.length === 0 && <p className="text-xs text-muted-foreground">No work experience listed.</p>}
                      </div>
                    </div>
                  </div>
                )}

                {candidateProfileTab === 'activities' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {Object.entries(selectedCandidate.extraCurricular).map(([key, value]) => (
                      value?.trim() ? (
                        <div key={key} className="rounded-xl border border-border/70 p-3">
                          <p className="text-xs font-semibold capitalize text-muted-foreground">{key.replace(/([A-Z])/g, ' $1')}</p>
                          <p className="mt-1 whitespace-pre-wrap text-sm">{value}</p>
                        </div>
                      ) : null
                    ))}
                    {Object.values(selectedCandidate.extraCurricular).every((value) => !value?.trim()) && (
                      <p className="sm:col-span-2 py-8 text-center text-sm text-muted-foreground">No extracurricular details returned.</p>
                    )}
                  </div>
                )}

                {candidateProfileTab === 'documents' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {selectedCandidate.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto({ name: selectedCandidate.fullName, url: selectedCandidate.photoUrl })}
                        className="rounded-xl border border-border/70 p-4 text-left hover:bg-muted/40"
                      >
                        <span className="flex items-center gap-2 font-semibold"><ImageIcon className="h-4 w-4 text-primary" />Candidate photo</span>
                        <span className="mt-1 block text-xs text-muted-foreground">Open photo preview</span>
                      </button>
                    )}

                    {selectedCandidate.resumeUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewResumeUrl(selectedCandidate.resumeUrl)}
                        className="rounded-xl border border-border/70 p-4 text-left hover:bg-muted/40"
                      >
                        <span className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-primary" />Resume</span>
                        <span className="mt-1 block text-xs text-muted-foreground">Open embedded PDF viewer</span>
                      </button>
                    )}
                    {selectedCandidate.generatedPdfUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewResumeUrl(selectedCandidate.generatedPdfUrl || null)}
                        className="rounded-xl border border-border/70 p-4 text-left hover:bg-muted/40"
                      >
                        <span className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-emerald-600" />Application PDF <ExternalLink className="h-3 w-3" /></span>
                        <span className="mt-1 block text-xs text-muted-foreground">Preview generated application PDF</span>
                      </button>
                    )}
                    {Object.entries(selectedCandidate.academicDocuments || {}).map(([key, links]) => (
                      links?.previewUrl && (
                        <a key={key} href={links.downloadUrl || links.previewUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-border/70 p-4 hover:bg-muted/40">
                          <span className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-primary" />{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">Open or download</span>
                        </a>
                      )
                    ))}
                    {(selectedCandidate.extraCurricularFiles || []).map((file) => (
                      <a key={file.fileName} href={file.downloadUrl || file.previewUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-border/70 p-4 hover:bg-muted/40">
                        <span className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-primary" />{file.fileName}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">Activity certificate</span>
                      </a>
                    ))}
                    {!selectedCandidate.photoUrl && !selectedCandidate.resumeUrl && !selectedCandidate.generatedPdfUrl && (
                      <p className="sm:col-span-2 py-8 text-center text-sm text-muted-foreground">No document links returned.</p>
                    )}
                  </div>
                )}

                {candidateProfileTab === 'review' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-4">
                      <div>
                        <h4 className="font-semibold">Current local review status</h4>
                        <p className="text-xs text-muted-foreground">This is a browser-local annotation; it does not change the submitted application.</p>
                      </div>
                      <Select value={getCandidateStatus(selectedCandidate)} onValueChange={(status) => updateCandidateStatus(selectedCandidate, status)}>
                        <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ADMIN_STATUSES.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    {(adminCandidateRecords[selectedCandidate.applicationId]?.notes || []).slice().reverse().map((note, index) => (
                      <article key={`${index}-${note}`} className="rounded-xl border border-border/70 p-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Recruiter note</span>
                          <span>{formatDateReadable(adminCandidateRecords[selectedCandidate.applicationId]?.history.filter((event) => event.type === 'note').slice().reverse()[index]?.timestamp || '')}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm">{note}</p>
                      </article>
                    ))}
                    {(adminCandidateRecords[selectedCandidate.applicationId]?.notes || []).length === 0 && (
                      <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No local recruiter notes yet.</p>
                    )}
                  </div>
                )}

                {candidateProfileTab === 'history' && (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground">Submission time is from the recruiter API. Other actions below are only the review history saved in this browser.</p>
                    <article className="rounded-xl border border-border/70 p-4">
                      <p className="font-medium">Application submitted</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDateReadable(selectedCandidate.timestamp)}</p>
                    </article>
                    {(adminCandidateRecords[selectedCandidate.applicationId]?.history || []).slice().reverse().map((event, index) => (
                      <article key={`${index}-${event.timestamp}`} className="flex items-start justify-between gap-3 rounded-xl border border-border/70 p-4">
                        <div>
                          <p className="font-medium capitalize">{event.type === 'status' ? 'Status changed' : event.type === 'rating' ? 'Candidate rated' : 'Recruiter note added'}</p>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{event.value}</p>
                        </div>
                        <time className="shrink-0 text-xs text-muted-foreground">{formatDateReadable(event.timestamp)}</time>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Resume Viewer Modal */}
      <Dialog
        open={Boolean(previewResumeUrl)}
        onOpenChange={() => setPreviewResumeUrl(null)}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Candidate Resume Viewer</DialogTitle>
            <DialogDescription>
              Embedded PDF preview. Use external link if browser blocks inline Drive embeds.
            </DialogDescription>
          </DialogHeader>
          {previewResumeUrl && (
            <div className="space-y-3">
              <div className="h-[65vh] w-full overflow-hidden rounded-xl border border-border bg-muted">
                <iframe
                  title="Resume Preview"
                  src={previewResumeUrl}
                  className="h-full w-full"
                />
              </div>
              <div className="flex justify-end">
                <a href={previewResumeUrl} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="outline">
                    Open in New Tab <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Photo Preview Modal */}
      <Dialog open={Boolean(previewPhoto)} onOpenChange={() => setPreviewPhoto(null)}>
        <DialogContent className="max-w-sm">
          {previewPhoto && (
            <>
              <DialogHeader>
                <DialogTitle>{previewPhoto.name}</DialogTitle>
                <DialogDescription>Verified Candidate Photograph</DialogDescription>
              </DialogHeader>
              <img
                src={previewPhoto.url}
                alt={previewPhoto.name}
                className="w-full rounded-2xl object-cover border border-border"
              />
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  )
}
