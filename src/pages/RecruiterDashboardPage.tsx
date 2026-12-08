import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import * as XLSX from 'xlsx'
import {
  Building2,
  CalendarCheck,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  Image as ImageIcon,
  Lock,
  LogOut,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/common/BrandLogo'
import { RecruiterCandidateRecord } from '@/types/application'
import { PREFERRED_DOMAINS, WORK_MODES } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import {
  clearAllRecruiterCandidates,
  deleteRecruiterCandidate,
  fetchRecruiterCandidates,
} from '@/services/api'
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
  const [source, setSource] = useState<'live' | 'demo'>('demo')
  const [candidates, setCandidates] = useState<RecruiterCandidateRecord[]>([])

  const [searchQuery, setSearchQuery] = useState('')
  const [domainFilter, setDomainFilter] = useState<string>('ALL')
  const [workModeFilter, setWorkModeFilter] = useState<string>('ALL')
  const [stateFilter, setStateFilter] = useState<string>('ALL')

  const [selectedCandidate, setSelectedCandidate] =
    useState<RecruiterCandidateRecord | null>(null)
  const [previewResumeUrl, setPreviewResumeUrl] = useState<string | null>(null)
  const [previewPhoto, setPreviewPhoto] = useState<{
    name: string
    url: string
  } | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    setLoading(true)
    fetchRecruiterCandidates()
      .then((res) => {
        if (!active) return
        setCandidates(res.candidates)
        setSource(res.source)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAuthenticated])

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

  const handleDeleteCandidate = async (applicationId: string, name: string) => {
    await deleteRecruiterCandidate(applicationId)
    setCandidates((prev) => prev.filter((c) => c.applicationId !== applicationId))
    if (selectedCandidate?.applicationId === applicationId) {
      setSelectedCandidate(null)
    }
    toast({
      type: 'info',
      title: 'Candidate Removed',
      description: `${name} (${applicationId}) removed from admin view.`,
    })
  }

  const handleClearAllCandidates = async () => {
    await clearAllRecruiterCandidates()
    setCandidates([])
    setSelectedCandidate(null)
    setShowClearConfirm(false)
    toast({
      type: 'info',
      title: 'All Candidates Cleared',
      description: 'Admin candidate list has been cleared.',
    })
  }

  const uniqueStates = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.state).filter(Boolean))).sort(),
    [candidates]
  )

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return candidates.filter((c) => {
      const matchesSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.applicationId.toLowerCase().includes(q) ||
        c.collegeName.toLowerCase().includes(q) ||
        c.allSkills.some((s) => s.toLowerCase().includes(q))

      const matchesDomain =
        domainFilter === 'ALL' || c.preferredDomain === domainFilter
      const matchesMode =
        workModeFilter === 'ALL' || c.preferredWorkMode === workModeFilter
      const matchesState = stateFilter === 'ALL' || c.state === stateFilter

      return matchesSearch && matchesDomain && matchesMode && matchesState
    })
  }, [candidates, searchQuery, domainFilter, workModeFilter, stateFilter])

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

    return {
      total: candidates.length,
      today: applicationsToday,
      topColleges: toSorted(collegeMap, 5),
      domainDist: toSorted(domainMap, 8),
      stateDist: toSorted(stateMap, 6),
      skillDist: toSorted(skillMap, 8),
    }
  }, [candidates])

  const exportRows = () =>
    filteredCandidates.map((c) => ({
      'Application ID': c.applicationId,
      Timestamp: c.timestamp,
      'Full Name': c.fullName,
      Email: c.email,
      Mobile: c.mobileNumber,
      City: c.city,
      State: c.state,
      College: c.collegeName,
      Degree: `${c.degree} (${c.branch})`,
      CGPA: c.cgpa,
      'Passing Year': c.passingYear,
      'Programming Languages': c.programmingLanguages.join(', '),
      'All Skills': c.allSkills.join(', '),
      'Preferred Domain': c.preferredDomain,
      'Work Mode': c.preferredWorkMode,
      'Problem Solving': c.problemSolvingRating,
      Status: c.status,
      'Photo URL': c.photoUrl,
      'Resume URL': c.resumeUrl,
    }))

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
                className="text-destructive hover:text-destructive"
                onClick={() => setShowClearConfirm(true)}
                disabled={candidates.length === 0}
              >
                <Trash2 className="h-4 w-4" />
                Clear All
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

          {/* KPI Metric Cards */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Total Applications
                  </span>
                  <Users className="h-4 w-4 text-[#3B82F6]" />
                </div>
                <p className="font-display text-3xl font-extrabold">{metrics.total}</p>
                <p className="text-xs text-muted-foreground">Verified GET-G3 applicants</p>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Applications Today
                  </span>
                  <CalendarCheck className="h-4 w-4 text-[#10B981]" />
                </div>
                <p className="font-display text-3xl font-extrabold">{metrics.today}</p>
                <p className="text-xs text-emerald-500">Active rolling intake</p>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Top Feeder College
                  </span>
                  <Building2 className="h-4 w-4 text-[#06B6D4]" />
                </div>
                <p className="font-display text-lg font-bold truncate">
                  {metrics.topColleges[0]?.name || '—'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {metrics.topColleges[0]?.count || 0} candidate(s) in cohort
                </p>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Leading Domain
                  </span>
                  <Sparkles className="h-4 w-4 text-[#3B82F6]" />
                </div>
                <p className="font-display text-lg font-bold truncate">
                  {metrics.domainDist[0]?.name || '—'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {metrics.domainDist[0]?.count || 0} applicant preference(s)
                </p>
              </div>
            </div>
          )}

          {/* Charts Grid */}
          {!loading && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Domain Distribution */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Domain Distribution</h3>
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

              {/* Skill Distribution */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">Top Technical Skills</h3>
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

              {/* State Distribution */}
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-bold">State Distribution</h3>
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
            </div>
          )}

          {/* Candidate Search & Filters */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Name, Application ID, Email, College, or Skill..."
                  className="pl-9"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:w-[540px]">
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
              </div>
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
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredCandidates.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                        No matching candidates found for current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCandidates.map((c) => (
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
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-foreground">{c.collegeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.degree} • CGPA {c.cgpa} • {c.state}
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
                              onClick={() => setSelectedCandidate(c)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDeleteCandidate(c.applicationId, c.fullName)}
                              title="Remove Candidate"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Candidate Detail Modal */}
      <Dialog
        open={Boolean(selectedCandidate)}
        onOpenChange={() => setSelectedCandidate(null)}
      >
        <DialogContent className="max-w-3xl">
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

              <div className="space-y-5 text-sm pt-2">
                <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-border/70 bg-muted/25 p-4">
                  <div>
                    <span className="text-xs text-muted-foreground block">Institution</span>
                    <span className="font-semibold">{selectedCandidate.collegeName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Degree &amp; CGPA</span>
                    <span className="font-semibold">
                      {selectedCandidate.degree} ({selectedCandidate.cgpa})
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Location</span>
                    <span className="font-semibold">
                      {selectedCandidate.city}, {selectedCandidate.state}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Skills Matrix</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidate.allSkills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">
                    Projects ({selectedCandidate.projects.length})
                  </h4>
                  <div className="space-y-2.5">
                    {selectedCandidate.projects.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-border/70 p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{p.title}</p>
                          <span className="text-xs text-muted-foreground">{p.duration}</span>
                        </div>
                        <p className="text-xs text-[#3B82F6] font-medium">{p.techStack}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {p.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-border/70">
                  <a
                    href={selectedCandidate.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] hover:underline"
                  >
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={selectedCandidate.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] hover:underline ml-3"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                  {selectedCandidate.resumeUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto"
                      onClick={() => setPreviewResumeUrl(selectedCandidate.resumeUrl)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Open Resume Viewer
                    </Button>
                  )}
                </div>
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

      {/* Clear All Confirmation Modal */}
      <Dialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove all registered candidates?</DialogTitle>
            <DialogDescription>
              This will clear all candidate entries from the Admin Dashboard and, if connected, from
              your Google Sheet tabs.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowClearConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClearAllCandidates}>
              Clear All Candidates
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
