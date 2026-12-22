/**
 * The administrator's list of registered users. Reads only.
 * Accounts come from Supabase. The Google Sheet adds applicants from before the central accounts,
 * and each person's application. If one source is down, the other is still shown with a warning.
 */
const PAGE_SIZE = 1000
const SHEET_WAIT_MS = 45_000

const emailKey = (email) => String(email ?? '').trim().toLowerCase()
const isSubmitted = (status) => !/^(registered|draft)?$/i.test(status ?? '')

async function readAll(adminRequest, table, params) {
  const rows = []
  for (;;) {
    const query = new URLSearchParams({ ...params, limit: PAGE_SIZE, offset: rows.length })
    const response = await adminRequest(`/rest/v1/${table}?${query}`)
    if (!response.ok) throw new Error(`${table} could not be read (HTTP ${response.status}).`)
    const page = await response.json()
    rows.push(...page)
    if (page.length < PAGE_SIZE) return rows
  }
}

async function readAccounts(adminRequest) {
  const [contacts, records] = await Promise.all([
    readAll(adminRequest, 'student_contacts', {
      select: 'id,full_name,email,mobile_number,date_of_birth,auth_user_id,account_status,created_at',
      order: 'created_at.desc,id.asc',
    }),
    // Covers an application that is saved but has not reached the sheet yet.
    readAll(adminRequest, 'central_sync_records', {
      select: 'candidate_id,record_type',
      application_id: 'eq.online_application',
      record_type: 'in.(createApplicationDraft,submitApplication)',
      sync_status: 'neq.rejected',
      candidate_id: 'not.is.null',
      order: 'id.asc',
    }),
  ])
  const applied = new Map()
  for (const { candidate_id: id, record_type: type } of records) {
    if (type === 'submitApplication') applied.set(id, 'Submitted')
    else if (!applied.has(id)) applied.set(id, 'Draft')
  }
  return contacts.map((contact) => ({
    candidateId: contact.id,
    fullName: contact.full_name ?? '',
    email: emailKey(contact.email),
    mobileNumber: String(contact.mobile_number ?? ''),
    dateOfBirth: contact.date_of_birth ?? '',
    registeredAt: contact.created_at ?? '',
    accountStatus: contact.auth_user_id ? contact.account_status : 'not activated',
    applicationStatus: applied.get(contact.id) ?? 'Registered',
    applicationId: '',
  }))
}

async function readSheetUsers(readFromAppsScript) {
  const read = async (action) => (await readFromAppsScript({ action })).json()
  const reply = await read('listRegisteredUsers')
  if (Array.isArray(reply.users)) return { users: reply.users }
  if (reply.success === false) throw new Error(reply.message || 'The sheet refused the request.')
  // An older script answers an action it does not know with its health message.
  const { applications } = await read('listApplications')
  if (!Array.isArray(applications)) throw new Error('The sheet returned an invalid list.')
  return {
    users: applications.map((item) => ({
      candidateId: '',
      fullName: item.fullName,
      email: item.email,
      mobileNumber: item.mobileNumber,
      dateOfBirth: '',
      registeredAt: item.timestamp,
      accountStatus: '',
      applicationStatus: item.status || 'Submitted',
      applicationId: item.applicationId,
    })),
    warning:
      'The Google Apps Script is an older version, so unfinished drafts are not listed. Deploy the updated Code.gs.',
  }
}

function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('The Google Sheet took too long to answer.')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

/** One entry per email address. Supabase details win; the sheet fills in what is missing. */
export function mergeUsers(accounts, sheetUsers) {
  const users = new Map(accounts.map((user) => [user.email, { ...user }]))
  for (const row of sheetUsers) {
    const email = emailKey(row.email)
    if (!email) continue
    const user = users.get(email)
    if (!user) {
      users.set(email, { ...row, email, accountStatus: row.accountStatus || 'no account' })
      continue
    }
    for (const field of ['fullName', 'mobileNumber', 'dateOfBirth', 'applicationId']) {
      user[field] = user[field] || row[field] || ''
    }
    // The sheet can be behind, so it never turns a submitted application back into a draft.
    if (row.applicationStatus && !(isSubmitted(user.applicationStatus) && !isSubmitted(row.applicationStatus))) {
      if (!/^registered$/i.test(row.applicationStatus)) user.applicationStatus = row.applicationStatus
    }
    if (row.registeredAt && !(Date.parse(user.registeredAt) <= Date.parse(row.registeredAt))) {
      user.registeredAt = row.registeredAt
    }
  }
  return [...users.values()].sort(
    (a, b) => (Date.parse(b.registeredAt) || 0) - (Date.parse(a.registeredAt) || 0),
  )
}

export async function listRegisteredUsers({ adminRequest, readFromAppsScript }) {
  const [accounts, sheet] = await Promise.allSettled([
    readAccounts(adminRequest),
    withTimeout(readSheetUsers(readFromAppsScript), SHEET_WAIT_MS),
  ])
  const warnings = []
  if (accounts.status === 'rejected') {
    console.warn('[registered-users] Supabase', accounts.reason)
    warnings.push('Central accounts could not be read, so only people in the Google Sheet are listed.')
  }
  if (sheet.status === 'rejected') {
    console.warn('[registered-users] Google Sheet', sheet.reason)
    warnings.push('The Google Sheet could not be read, so older applicants may be missing.')
  } else if (sheet.value.warning) {
    warnings.push(sheet.value.warning)
  }
  if (accounts.status === 'rejected' && sheet.status === 'rejected') {
    return { success: false, message: 'Registered users could not be loaded. Please try again.' }
  }
  return {
    success: true,
    users: mergeUsers(accounts.value ?? [], sheet.value?.users ?? []),
    warnings,
  }
}
