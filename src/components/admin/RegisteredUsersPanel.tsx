import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateReadable } from '@/lib/utils'
import { fetchRegisteredUsers } from '@/services/api'
import { RegisteredUser } from '@/types/application'

const PAGE_SIZE = 25
type Stage = 'ALL' | 'SUBMITTED' | 'DRAFT' | 'REGISTERED'

function stageOf(user: RegisteredUser): Exclude<Stage, 'ALL'> {
  const status = user.applicationStatus.trim().toLowerCase()
  if (!status || status === 'registered') return 'REGISTERED'
  return status === 'draft' ? 'DRAFT' : 'SUBMITTED'
}

const STAGE_LABELS: Record<Stage, string> = {
  ALL: 'All registered users',
  SUBMITTED: 'Application submitted',
  DRAFT: 'Application in draft',
  REGISTERED: 'Not applied yet',
}

function downloadCsv(users: RegisteredUser[]) {
  const columns: [string, (user: RegisteredUser) => string][] = [
    ['Full Name', (user) => user.fullName],
    ['Email', (user) => user.email],
    ['Mobile Number', (user) => user.mobileNumber],
    ['Date of Birth', (user) => user.dateOfBirth],
    ['Registered On', (user) => user.registeredAt],
    ['Account Status', (user) => user.accountStatus],
    ['Application Status', (user) => user.applicationStatus],
    ['Application ID', (user) => user.applicationId],
    ['Candidate ID', (user) => user.candidateId],
  ]
  const cell = (value: string) => {
    // A leading apostrophe stops a spreadsheet from running the text as a formula.
    const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
    return `"${text.replace(/"/g, '""')}"`
  }
  const lines = [
    columns.map(([heading]) => cell(heading)).join(','),
    ...users.map((user) => columns.map(([, read]) => cell(String(read(user) ?? ''))).join(',')),
  ]
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `TRUSTGRID-AI-Registered-Users-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function RegisteredUsersPanel() {
  const [users, setUsers] = useState<RegisteredUser[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<Stage>('ALL')
  const [page, setPage] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchRegisteredUsers()
      setUsers(result.users)
      setWarnings(result.warnings)
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Registered users could not be loaded.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const counts = useMemo(() => {
    const result: Record<Stage, number> = {
      ALL: users.length,
      SUBMITTED: 0,
      DRAFT: 0,
      REGISTERED: 0,
    }
    users.forEach((user) => {
      result[stageOf(user)] += 1
    })
    return result
  }, [users])

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    return users.filter(
      (user) =>
        (stage === 'ALL' || stageOf(user) === stage) &&
        (!text ||
          [user.fullName, user.email, user.mobileNumber, user.applicationId, user.candidateId].some(
            (value) => String(value ?? '').toLowerCase().includes(text)
          ))
    )
  }, [users, query, stage])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const isFirstLoad = loading && users.length === 0

  return (
    <section aria-label="Registered users" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold">Registered users</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Everyone who signed up, started an application, or was added to the central candidate list.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Reload users
          </Button>
          <Button type="button" onClick={() => downloadCsv(filtered)} disabled={!filtered.length}>
            <Download className="h-4 w-4" />
            CSV ({filtered.length})
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      {warnings.map((warning) => (
        <div
          key={warning}
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {warning}
        </div>
      ))}

      {isFirstLoad ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {(Object.keys(STAGE_LABELS) as Stage[]).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={stage === item}
                onClick={() => {
                  setStage(item)
                  setPage(1)
                }}
                className={`rounded-2xl border bg-white p-4 text-left transition-colors ${
                  stage === item ? 'border-blue-500 bg-blue-50' : 'border-blue-100 hover:border-blue-300'
                }`}
              >
                <p className="text-xs font-semibold text-slate-500">{STAGE_LABELS[item]}</p>
                <p className="mt-1 font-display text-2xl font-bold text-slate-900">{counts[item]}</p>
              </button>
            ))}
          </div>

          <div className="glass-card space-y-4 rounded-2xl p-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search registered users"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
                placeholder="Search name, email, mobile or application ID"
                className="pl-9"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    {['Name', 'Email', 'Mobile', 'Date of birth', 'Registered on', 'Account', 'Application'].map(
                      (heading) => (
                        <th key={heading} scope="col" className="px-3 py-2 font-semibold">
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((user) => (
                    <tr key={user.email} className="border-b border-border/60 last:border-0">
                      <td className="px-3 py-3 font-semibold">{user.fullName || '—'}</td>
                      <td className="px-3 py-3">{user.email}</td>
                      <td className="px-3 py-3 whitespace-nowrap">{user.mobileNumber || '—'}</td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {user.dateOfBirth ? formatDateReadable(user.dateOfBirth) : '—'}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {user.registeredAt ? formatDateReadable(user.registeredAt) : '—'}
                      </td>
                      <td className="px-3 py-3 capitalize whitespace-nowrap">{user.accountStatus}</td>
                      <td className="px-3 py-3">
                        <Badge variant={stageOf(user) === 'SUBMITTED' ? 'emerald' : 'secondary'}>
                          {stageOf(user) === 'REGISTERED' ? 'Not applied' : user.applicationStatus}
                        </Badge>
                        {user.applicationId && (
                          <span className="mt-1 block font-mono text-xs text-muted-foreground">
                            {user.applicationId}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && !error && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  {users.length === 0
                    ? 'No one has registered yet.'
                    : 'No registered user matches this search.'}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {filtered.length} of {users.length} users
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Previous page"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span>
                  Page {currentPage} of {pageCount}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Next page"
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
