import { createCentralAuth } from './_central/core.js'
import { listRegisteredUsers } from './_registered-users.js'

/** Finds the candidate's central ID. The application is saved even if this fails. */
const link = (helpers, details) =>
  helpers.linkCandidate({ email: details?.email }).catch(() => null)

/** A new applicant also gets the account that opens the other three portals. */
const openAccount = async (helpers, details) => {
  const { candidateId } = await helpers.openAccount({
    email: details?.email,
    fullName: details?.fullName,
    mobileNumber: details?.mobileNumber,
    dateOfBirth: details?.dateOfBirth,
  })
  return candidateId
}

const central = createCentralAuth({
  applicationId: 'online_application',
  cookiePrefix: 'tgform',
  // The administrator signs in with the email and password alone, by the owner's decision.
  requireAdminMfa: false,
  allowLargePayloads: true,
  allowSignUp: true,
  sessionCacheMs: 15_000,
  onCandidateSignIn: async (candidate, helpers) => {
    const nowIso = new Date().toISOString()
    await helpers
      .syncRecord({
        recordType: 'syncCandidate',
        recordKey: candidate.candidateId,
        candidateId: candidate.candidateId,
        actorAuthUserId: candidate.authUserId,
        payload: {
          action: 'syncCandidate',
          candidate: {
            candidateId: candidate.candidateId,
            fullName: candidate.fullName,
            email: candidate.email,
            mobileNumber: candidate.mobileNumber,
            dateOfBirth: candidate.dateOfBirth || '',
            // No registration date or application status: a sign-in must not overwrite them.
            accountStatus: 'active',
            lastUpdated: nowIso,
          },
        },
      })
      .catch(() => {})
    return {}
  },
  actions: {
    syncCandidate: {
      access: 'candidate',
      key: (payload) => payload.candidate?.candidateId,
    },
    createApplicationDraft: {
      access: 'public',
      // The script assigns the application ID, so the form has to wait for its reply.
      queued: false,
      prepare: async (payload, { helpers }) => ({
        candidateId: await link(helpers, payload.personalDetails),
      }),
    },
    sendUndertakingEmail: {
      access: 'public',
      prepare: async (payload, { helpers }) => ({
        candidateId: await link(helpers, payload.personalDetails),
      }),
      queued: () => ({
        consentRecorded: true,
        emailStatus: {
          accepted: true,
          sent: false,
          queued: true,
          message: 'Consent was recorded and the undertaking PDF is queued for delivery.',
        },
      }),
    },
    submitApplication: {
      access: 'public',
      prepare: async (payload, { helpers }) => ({
        candidateId: payload.payload?.websiteTrap
          ? null
          : await openAccount(helpers, payload.payload?.personalDetails),
      }),
      queued: (payload) => ({
        stored: true,
        applicationId: payload.draftApplicationId,
        timestamp: new Date().toISOString(),
        message: 'Your application is saved. Your confirmation email will follow shortly.',
      }),
    },
    listApplications: { access: 'admin', read: true },
    listRegisteredUsers: {
      access: 'admin',
      read: true,
      answer: (_payload, { helpers }) => listRegisteredUsers(helpers),
    },
    deleteApplication: { access: 'admin', key: (payload) => payload.applicationId },
    clearAllApplications: { access: 'admin' },
  },
})

export const GET = central.handleRequest
export const POST = central.handleRequest
