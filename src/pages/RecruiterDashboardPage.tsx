import { useEffect, useMemo, useState } from 'react'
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
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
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
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/common/BrandLogo'
import { RecruiterCandidateRecord } from '@/types/application'
import { PREFERRED_DOMAINS, WORK_MODES } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import {
  fetchRecruiterCandidates,
} from '@/services/api'
import {
  CANDIDATE_SCORE_WEIGHTS,
  meetsShortlistCriteria,
  scoreCandidate,
} from '@/lib/recruiterAnalytics'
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
const ADMIN_EMAIL = 'poojasri@trustgrid.ai'
const ADMIN_PASS = 'Pooj@2004*'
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
  const [loginPassword, setLoginPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [source, setSource] = useState<'live' | 'demo'>('demo')
  const [candidates, setCandidates] = useState<RecruiterCandidateRecord[]>([])
  const [activeView, setActiveView] = useState<'overview' | 'analytics' | 'candidates'>('overview')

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

  const [selectedCandidate, setSelectedCandidate] =
    useState<RecruiterCandidateRecord | null>(null)
  const [candidateProfileTab, setCandidateProfileTab] = useState<
    'overview' | 'education' | 'skills' | 'projects' | 'experience' | 'activities' | 'documents'
  >('overview')
  const [previewResumeUrl, setPreviewResumeUrl] = useState<string | null>(null)
  const [previewPhoto, setPreviewPhoto] = useState<{
    name: string
    url: string
  } | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    setLoading(true)
    setLoadError(null)
    fetchRecruiterCandidates()
      .then((res) => {
        if (!active) return
        setCandidates(res.candidates)
        setSource(res.source)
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
      setSource(result.source)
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

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    if (
      loginEmail.trim().toLowerCase() === ADMIN_EMAIL &&
      loginPassword === ADMIN_PASS
    ) {
      try {
        sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, 'true')
      } catch {
        // Ignore storage error
      }
      setIsAuthenticated(true)
      toast({
        type: 'success',
        title: 'Admin Authenticated',
        description: `Signed in as ${ADMIN_EMAIL}`,
      })
    } else {
      setLoginError('Invalid admin email or password. Access denied.')
      toast({
        type: 'error',
        title: 'Authentication Failed',
        description: 'Only authorized TRUSTGRID.AI admin credentials are permitted.',
      })
    }
  }

  const handleAdminLogout = () => {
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
    () => Array.from(new Set(candidates.map((candidate) => candidate.status))).sort(),
    [candidates]
  )

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return candidates.filter((c) => {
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
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter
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
        matchesScore &&
        matchesShortlist &&
        matchesResearch &&
        matchesPatent &&
        matchesHackathon &&
        matchesLeadership &&
        matchesExtraScore
      )
    }).sort((a, b) => {
      const scoreDifference = scoreCandidate(b).overall - scoreCandidate(a).overall
      return scoreDifference || Date.parse(b.timestamp) - Date.parse(a.timestamp)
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
  ])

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
      candidates.filter((candidate) => candidate.gender.toLowerCase() === value.toLowerCase()).length
    const experienced = candidates.filter(
      (candidate) => candidate.internships.length + candidate.workExperiences.length > 0
    ).length
    const average = (values: number[]) => {
      const valid = values.filter(Number.isFinite)
      return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : 0
    }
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
      }
      current.count += 1
      current.cgpa += candidate.cgpa || 0
      current.tenth += candidate.tenthPercentage || 0
      current.twelfth += candidate.twelfthPercentage || 0
      if (Number.isFinite(candidate.mpeCutOff)) {
        current.mpe += candidate.mpeCutOff
        current.mpeCount += 1
      }
      current.score += scoreCandidate(candidate).overall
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
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
    const skillCounts = countBy(candidates.flatMap((candidate) => candidate.allSkills))
    const months = Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)
      return {
        name: month.toLocaleString('en', { month: 'short' }),
        count: candidateCountByDate(
          (date) => date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth()
        ),
      }
    })
    const scoreDistribution = SCORE_BUCKETS.map(({ name, min, max }) => ({
      name,
      count: scores.filter((score) => score >= min && score <= max).length,
    }))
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
    const statuses = countBy(candidates.map((candidate) => candidate.status))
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
      experienced,
      freshers: candidates.length - experienced,
      female: genderCount('Female'),
      male: genderCount('Male'),
      other: genderDistribution[2].count,
      shortlistCount: candidates.filter(meetsShortlistCriteria).length,
      top10Score: percentileScore(0.9),
      top25Score: percentileScore(0.75),
      bottom10Score: percentileScore(0.1),
      bestScore: scores.length ? scores[scores.length - 1] : 0,
      belowAverageCount: scoreDistribution[0]?.count || 0,
      scoreDistribution,
      cgpaDistribution,
      months,
      collegeIntelligence: collegeIntelligence.slice(0, 8),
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
  }, [candidates])

  const exportRows = () =>
    filteredCandidates.map((c) => {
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
        Status: c.status,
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
    if (filteredCandidates.length === 0) return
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
    write(`Generated ${new Date().toLocaleString()} · ${filteredCandidates.length} of ${candidates.length} applicants`, 10)
    write(
      `Cohort averages — CGPA ${analytics.avgCgpa.toFixed(2)} · 10th ${metrics.avgTenth}% · 12th ${metrics.avgTwelfth}% · MPE ${metrics.avgMpe}/200 · Candidate score ${analytics.avgScore.toFixed(1)}/100`,
      10
    )
    write(
      `Shortlist rules: CGPA > 8, 10th > 80%, 12th > 80%, MPE > 150, 2+ projects, skill score > 70. ${analytics.shortlistCount} applicant(s) match.`,
      9
    )
    write('Applicant results', 13, true)
    filteredCandidates.forEach((candidate) => {
      const score = scoreCandidate(candidate)
      write(
        `${candidate.fullName} · ${candidate.applicationId} · ${candidate.collegeName} · CGPA ${candidate.cgpa} · Score ${score.overall}/100 · ${candidate.status}${meetsShortlistCriteria(candidate) ? ' · Potential shortlist' : ''}`,
        9
      )
    })

    report.save(`TRUSTGRID-AI-Recruitment-Report-${new Date().toISOString().slice(0, 10)}.pdf`)
    toast({
      type: 'success',
      title: 'PDF Report Exported',
      description: `${filteredCandidates.length} filtered candidate records included.`,
    })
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
                <Label htmlFor="admin-password">Password</Label>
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

              {loginError && (
                <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full gap-2">
                <Lock className="h-4 w-4" />
                Sign In to Admin Dashboard
              </Button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 py-8 sm:py-10">
        <div className="container space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Badge variant="cyan">Recruiter Operations</Badge>
                <Badge variant={source === 'live' ? 'emerald' : 'secondary'}>
                  {source === 'live' ? 'Live Google Sheets Sync' : 'Demo + Local Session Data'}
                </Badge>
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
                variant="outline"
                onClick={handleExportCsv}
                disabled={filteredCandidates.length === 0}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                type="button"
                onClick={handleExportExcel}
                disabled={filteredCandidates.length === 0}
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export Excel (.xlsx)
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleExportPdfReport}
                disabled={filteredCandidates.length === 0}
              >
                <FileText className="h-4 w-4" />
                PDF report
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
              ['analytics', 'Analytics Center'],
              ['candidates', 'Talent Pool'],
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

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: 'Total Applicants', value: metrics.total, detail: 'All applications in view', icon: Users },
                { label: 'Today', value: analytics.today, detail: 'Submitted today', icon: CalendarCheck },
                { label: 'This Week', value: analytics.thisWeek, detail: 'Week to date', icon: CalendarDays },
                { label: 'This Month', value: analytics.thisMonth, detail: 'Month to date', icon: CalendarDays },
                { label: 'Average CGPA', value: analytics.avgCgpa.toFixed(2), detail: 'Out of 10.0', icon: GraduationCap },
                { label: 'Average Candidate Score', value: `${analytics.avgScore.toFixed(1)}`, detail: 'Transparent 0–100 index', icon: Sparkles },
              ].map(({ label, value, detail, icon: Icon }) => (
                <div key={label} className="glass-card rounded-2xl border border-border/70 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                      <p className="font-display text-3xl font-extrabold tracking-tight">{value}</p>
                      <p className="text-xs text-muted-foreground">{detail}</p>
                    </div>
                    <span className="rounded-xl bg-primary/10 p-2.5 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: 'Average 10th', value: `${metrics.avgTenth}%`, detail: 'Cohort average' },
                { label: 'Average 12th', value: `${metrics.avgTwelfth}%`, detail: 'Cohort average' },
                { label: 'Average MPE', value: `${metrics.avgMpe}`, detail: 'Out of 200' },
                { label: 'Experienced', value: analytics.experienced, detail: 'Internship or work history' },
                { label: 'Freshers', value: analytics.freshers, detail: 'No experience listed' },
                {
                  label: 'Gender Mix',
                  value: `${analytics.female}F · ${analytics.male}M · ${analytics.other}O`,
                  detail: 'Female · male · other/undisclosed',
                },
              ].map(({ label, value, detail }) => (
                <div key={label} className="glass-card rounded-2xl border border-border/70 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                  <p className="mt-2 font-display text-2xl font-extrabold">{value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                </div>
              ))}
            </div>
          )}

          {/* Charts Grid */}
          {!loading && activeView === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Domain Breakdown */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Domain Breakdown</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metrics.domainDist}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={86}
                        paddingAngle={3}
                      >
                        {metrics.domainDist.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2">
                  {metrics.domainDist.map((d, i) => (
                    <span
                      key={d.name}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      />
                      {d.name} ({d.count})
                    </span>
                  ))}
                </div>
              </div>

              {/* Top Skills */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Top Skills</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.skillDist} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Applications by State */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Applications by State</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.stateDist}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Colleges */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Top Colleges</h3>
                <div className="space-y-3">
                  {metrics.topColleges.map((col, idx) => (
                    <div
                      key={col.name}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-background/50 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-xs font-bold text-[#3B82F6]">
                          #{idx + 1}
                        </span>
                        <span className="text-sm font-medium truncate">{col.name}</span>
                      </div>
                      <Badge variant="emerald">{col.count} candidate(s)</Badge>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leadership Distribution */}
              <div className="glass-card rounded-2xl p-5 space-y-4 lg:col-span-2">
                <h3 className="font-display text-base font-bold">Leadership Distribution</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.leadershipDist}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {!loading && activeView === 'overview' && (
            <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div className="glass-card rounded-2xl border border-border/70 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Shortlist intelligence
                    </div>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
                      Potential candidates meet all available rules: CGPA &gt; 8, 10th &gt; 80%,
                      12th &gt; 80%, MPE &gt; 150, at least 2 projects, and skill score &gt; 70.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShortlistOnly(true)
                      setActiveView('candidates')
                    }}
                  >
                    Review {analytics.shortlistCount} candidates
                  </Button>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Potential shortlist', value: analytics.shortlistCount },
                    { label: 'Top 25% score', value: `${analytics.top25Score}/100` },
                    { label: 'Top score', value: `${analytics.bestScore}/100` },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-border/70 bg-background/70 p-4">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="mt-1 font-display text-2xl font-extrabold">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-2xl border border-border/70 p-6">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Talent signals
                </div>
                <div className="mt-4 space-y-3">
                  <p className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Most common skill</span>
                    <span className="text-right font-semibold">{analytics.insights.topSkill?.name || '—'}</span>
                  </p>
                  <p className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Most popular domain</span>
                    <span className="text-right font-semibold">{analytics.insights.topDomain?.name || '—'}</span>
                  </p>
                  <p className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Top-scoring college</span>
                    <span className="text-right font-semibold">{analytics.insights.topCollege?.name || '—'}</span>
                  </p>
                  <p className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Average readiness score</span>
                    <span className="text-right font-semibold">{analytics.insights.averageScore.toFixed(1)}/100</span>
                  </p>
                </div>
                <p className="mt-4 border-t border-border/70 pt-3 text-[11px] leading-5 text-muted-foreground">
                  Scores are transparent rule-based indicators from available dashboard fields—not AI or a hiring decision.
                </p>
              </div>
            </section>
          )}

          {!loading && activeView === 'analytics' && (
            <section className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Top 10% score threshold', value: `${analytics.top10Score}/100` },
                  { label: 'Top 25% score threshold', value: `${analytics.top25Score}/100` },
                  { label: 'Cohort average score', value: `${analytics.avgScore.toFixed(1)}/100` },
                  { label: 'Bottom 10% threshold', value: `${analytics.bottom10Score}/100` },
                ].map((item) => (
                  <div key={item.label} className="glass-card rounded-2xl border border-border/70 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.label}</p>
                    <p className="mt-2 font-display text-2xl font-extrabold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Application growth · last 6 months</h3>
                  <div className="mt-4 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.months}>
                        <defs>
                          <linearGradient id="applicationGrowth" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="count" stroke="#2563EB" fill="url(#applicationGrowth)" />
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
                        <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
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
                        <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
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
                          {analytics.genderDistribution.map((_, index) => (
                            <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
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
                        <Bar dataKey="count" fill="#06B6D4" radius={[0, 6, 6, 0]} />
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
                        <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} />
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
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        <tr>
                          <th className="pb-3 pr-3">College</th>
                          <th className="pb-3 pr-3">Applicants</th>
                          <th className="pb-3 pr-3">Avg CGPA</th>
                          <th className="pb-3 pr-3">Avg 10th</th>
                          <th className="pb-3 pr-3">Avg 12th</th>
                          <th className="pb-3 pr-3">Avg MPE</th>
                          <th className="pb-3">Avg score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {analytics.collegeIntelligence.map((college) => (
                          <tr key={college.name}>
                            <td className="py-3 pr-3 font-medium">{college.name}</td>
                            <td className="py-3 pr-3">{college.count}</td>
                            <td className="py-3 pr-3">{college.avgCgpa.toFixed(2)}</td>
                            <td className="py-3 pr-3">{college.avgTenth.toFixed(1)}%</td>
                            <td className="py-3 pr-3">{college.avgTwelfth.toFixed(1)}%</td>
                            <td className="py-3 pr-3">{college.avgMpe.toFixed(1)}</td>
                            <td className="py-3 font-semibold">{college.avgScore.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {analytics.collegeIntelligence.length === 0 && (
                      <p className="py-8 text-center text-sm text-muted-foreground">No college data available yet.</p>
                    )}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold">Skills heatmap</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Share of applicants listing each skill.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {analytics.skillHeatmap.map((skill) => (
                      <div
                        key={skill.name}
                        className="rounded-xl border border-border/70 p-3"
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
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-4">
                {[
                  { title: 'Applicants by state', data: analytics.stateDistribution },
                  { title: 'Applicants by graduation year', data: analytics.yearDistribution },
                  { title: 'Experience mix', data: analytics.experienceDistribution },
                  { title: 'Application status mix', data: analytics.statusDistribution },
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
                          <Bar dataKey="count" fill="#14B8A6" radius={[5, 5, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Candidate Search & Filters */}
          {activeView === 'candidates' && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold">Talent pool</h2>
                <p className="text-xs text-muted-foreground">
                  Showing {filteredCandidates.length} of {candidates.length} applicants · read-only view
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant={shortlistOnly ? 'default' : 'outline'}
                  onClick={() => setShortlistOnly((current) => !current)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {shortlistOnly ? 'Shortlist filter on' : `Potential shortlist (${analytics.shortlistCount})`}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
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
                  }}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 lg:w-[760px]">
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

                <Select value={stateFilter} onValueChange={setStateFilter}>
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

            {/* Candidate Table */}
            <div className="overflow-x-auto rounded-xl border border-border/70">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Candidate</th>
                    <th className="px-4 py-3 font-semibold">Application ID</th>
                    <th className="px-4 py-3 font-semibold">College &amp; CGPA</th>
                    <th className="px-4 py-3 font-semibold">Domain &amp; Mode</th>
                    <th className="px-4 py-3 font-semibold">Skills</th>
                    <th className="px-4 py-3 font-semibold">Score</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                        No matching candidates found for current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCandidates.map((c) => {
                      const score = scoreCandidate(c)
                      return (
                      <tr key={c.applicationId} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                c.photoUrl &&
                                setPreviewPhoto({ name: c.fullName, url: c.photoUrl })
                              }
                              className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-muted"
                              title="View Candidate Photo"
                            >
                              {c.photoUrl ? (
                                <img
                                  src={c.photoUrl}
                                  alt={c.fullName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ImageIcon className="h-4 w-4 m-auto text-muted-foreground" />
                              )}
                            </button>
                            <div>
                              <p className="font-semibold text-foreground">{c.fullName}</p>
                              <p className="text-xs text-muted-foreground">{c.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs font-semibold text-[#3B82F6]">
                            {c.applicationId}
                          </span>
                          <p className="text-[11px] text-muted-foreground">
                            {formatDateReadable(c.timestamp)}
                          </p>
                          <Badge variant="secondary" className="mt-1">{c.status}</Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-foreground">{c.collegeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.degree} • CGPA {c.cgpa} • 10th {c.tenthPercentage || 0}% • 12th {c.twelfthPercentage || 0}% • MPE {c.mpeCutOff || 0}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="default">{c.preferredDomain}</Badge>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {c.preferredWorkMode} • {c.problemSolvingRating}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 max-w-[220px]">
                          <div className="flex flex-wrap gap-1">
                            {c.programmingLanguages.slice(0, 3).map((lang) => (
                              <span
                                key={lang}
                                className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium"
                              >
                                {lang}
                              </span>
                            ))}
                            {c.allSkills.length > 3 && (
                              <span className="text-[11px] text-muted-foreground">
                                +{c.allSkills.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-lg font-bold">{score.overall}</span>
                            <span className="text-xs text-muted-foreground">/100</span>
                          </div>
                          {meetsShortlistCriteria(c) && (
                            <Badge variant="emerald" className="mt-1">Potential shortlist</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {c.resumeUrl && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setPreviewResumeUrl(c.resumeUrl)}
                                title="View Resume"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                Resume
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setCandidateProfileTab('overview')
                                setSelectedCandidate(c)
                              }}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Profile
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )})
                  )}
                </tbody>
              </table>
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
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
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
                        { label: 'Application status', value: selectedCandidate.status },
                        { label: 'Location', value: `${selectedCandidate.city}, ${selectedCandidate.state}` },
                        { label: 'Experience', value: selectedCandidate.internships.length + selectedCandidate.workExperiences.length ? 'Experienced' : 'Fresher' },
                      ].map((item) => (
                        <div key={item.label} className="rounded-xl border border-border/70 bg-muted/25 p-4">
                          <p className="text-xs text-muted-foreground">{item.label}</p>
                          <p className="mt-1 font-semibold">{item.value}</p>
                        </div>
                      ))}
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
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { title: 'Undergraduate', school: selectedCandidate.collegeName, detail: `${selectedCandidate.degree} · ${selectedCandidate.branch}`, result: `CGPA ${selectedCandidate.cgpa} · Passing ${selectedCandidate.passingYear}` },
                      { title: '10th', school: 'Secondary education', detail: 'School name is not returned by the recruiter dashboard API', result: `${selectedCandidate.tenthPercentage}%` },
                      { title: '12th / Diploma', school: 'Higher secondary education', detail: 'Institution name is not returned by the recruiter dashboard API', result: `${selectedCandidate.twelfthPercentage}%` },
                      { title: 'MPE cut-off', school: 'Entrance assessment', detail: 'Math + Physics + Entrance', result: `${selectedCandidate.mpeCutOff} / 200` },
                    ].map((item) => (
                      <div key={item.title} className="rounded-xl border border-border/70 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.title}</p>
                        <p className="mt-2 font-semibold">{item.school}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                        <p className="mt-3 text-sm font-medium">{item.result}</p>
                      </div>
                    ))}
                    <p className="sm:col-span-2 text-xs text-muted-foreground">
                      Only academic fields returned by the existing recruiter dashboard API are shown.
                    </p>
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
                      <a
                        href={selectedCandidate.generatedPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-border/70 p-4 hover:bg-muted/40"
                      >
                        <span className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-emerald-600" />Application PDF <ExternalLink className="h-3 w-3" /></span>
                        <span className="mt-1 block text-xs text-muted-foreground">Open generated application PDF</span>
                      </a>
                    )}
                    {!selectedCandidate.photoUrl && !selectedCandidate.resumeUrl && !selectedCandidate.generatedPdfUrl && (
                      <p className="sm:col-span-2 py-8 text-center text-sm text-muted-foreground">No document links returned.</p>
                    )}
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
