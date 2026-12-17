import { isIP } from 'node:net'

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ message: 'Method not allowed.' })
  }

  const header = req.headers['x-real-ip']
  const ipAddress = typeof header === 'string' ? header.trim() : ''
  if (!isIP(ipAddress)) {
    return res.status(503).json({ message: 'Client IP address is unavailable.' })
  }

  return res.status(200).json({ ipAddress })
}
