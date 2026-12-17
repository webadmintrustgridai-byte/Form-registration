export type AdminRole = 'Reviewer' | 'Super Admin'

export interface AdminUser {
  userId: string
  fullName: string
  email: string
  phoneNumber: string
  applicationNumber: string
  role: AdminRole
  status: 'Active' | 'Suspended'
  createdAt: string
  lastLogin: string
}

export interface AdminAuthSession {
  token: string
  csrfToken: string
  expiresAt: string
  user: AdminUser
}
