import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

const DEFAULT_LOGO_SRC = '/trustgrid-logo.png'

interface BrandingContextValue {
  logoSrc: string
  isCustomLogo: boolean
  setCustomLogo: (dataUrl: string) => void
  resetLogo: () => void
  faviconReady: boolean
}

const BrandingContext = createContext<BrandingContextValue>({
  logoSrc: DEFAULT_LOGO_SRC,
  isCustomLogo: false,
  setCustomLogo: () => {},
  resetLogo: () => {},
  faviconReady: false,
})

function updateFaviconLinks(href: string) {
  const sizes = [
    { rel: 'icon', sizes: '32x32', type: 'image/png' },
    { rel: 'icon', sizes: '64x64', type: 'image/png' },
    { rel: 'apple-touch-icon', sizes: '180x180', type: 'image/png' },
  ]

  document.querySelectorAll('link[data-trustgrid-favicon="true"]').forEach((el) => el.remove())

  // Remove static default icon so dynamic canvas favicon takes precedence
  document.querySelectorAll('link[rel="icon"]:not([data-trustgrid-favicon="true"])').forEach((el) => {
    el.setAttribute('href', href)
    el.setAttribute('type', 'image/png')
  })

  sizes.forEach((cfg) => {
    const link = document.createElement('link')
    link.rel = cfg.rel
    link.setAttribute('sizes', cfg.sizes)
    link.type = cfg.type
    link.href = href
    link.setAttribute('data-trustgrid-favicon', 'true')
    document.head.appendChild(link)
  })
}

export async function generateFaviconFromLogo(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 64
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(false)
          return
        }
        ctx.clearRect(0, 0, size, size)

        // Draw rounded container for clean browser tab legibility
        const radius = 14
        ctx.beginPath()
        ctx.moveTo(radius, 0)
        ctx.lineTo(size - radius, 0)
        ctx.quadraticCurveTo(size, 0, size, radius)
        ctx.lineTo(size, size - radius)
        ctx.quadraticCurveTo(size, size, size - radius, size)
        ctx.lineTo(radius, size)
        ctx.quadraticCurveTo(0, size, 0, size - radius)
        ctx.lineTo(0, radius)
        ctx.quadraticCurveTo(0, 0, radius, 0)
        ctx.closePath()
        ctx.clip()

        // Preserve aspect ratio inside canvas
        const scale = Math.min(size / img.width, size / img.height)
        const drawWidth = img.width * scale
        const drawHeight = img.height * scale
        const offsetX = (size - drawWidth) / 2
        const offsetY = (size - drawHeight) / 2
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)

        const pngDataUrl = canvas.toDataURL('image/png')
        updateFaviconLinks(pngDataUrl)
        resolve(true)
      } catch {
        resolve(false)
      }
    }
    img.onerror = () => resolve(false)
    img.src = src
  })
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [logoSrc] = useState<string>(DEFAULT_LOGO_SRC)
  const [faviconReady, setFaviconReady] = useState(false)

  useEffect(() => {
    let active = true
    generateFaviconFromLogo(logoSrc).then((ok) => {
      if (active) setFaviconReady(ok)
    })
    return () => {
      active = false
    }
  }, [logoSrc])

  const setCustomLogo = useCallback(() => {}, [])
  const resetLogo = useCallback(() => {}, [])

  return React.createElement(
    BrandingContext.Provider,
    { value: { logoSrc, isCustomLogo: false, setCustomLogo, resetLogo, faviconReady } },
    children
  )
}

export function useBranding() {
  return useContext(BrandingContext)
}
