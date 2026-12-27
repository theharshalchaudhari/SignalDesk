"use client"

import { useEffect, useState } from "react"

type SvgProps = {
  src: string
  className?: string
  "aria-hidden"?: boolean
}

const svgCache = new Map<string, string>()

export function Svg({
  src,
  className = "",
  "aria-hidden": ariaHidden = true,
}: SvgProps) {
  const [markup, setMarkup] = useState<string>(() => svgCache.get(src) ?? "")

  useEffect(() => {
    const cached = svgCache.get(src)
    if (cached) {
      setMarkup(cached)
      return
    }

    let cancelled = false

    fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load SVG: ${src}`)
        return res.text()
      })
      .then((raw) => {
        // Strip fixed width/height and replace hardcoded fill/stroke with currentColor
        const normalized = raw
          .replace(/<svg\b([^>]*)>/i, (_, attrs) => {
            const cleaned = attrs
              .replace(/\s(width|height)="[^"]*"/gi, "")
              .replace(/\sclass="[^"]*"/gi, "")
            return `<svg${cleaned} class="h-full w-full">`
          })
          .replace(/fill="(?!none|currentColor)[^"]*"/gi, 'fill="currentColor"')
          .replace(
            /stroke="(?!none|currentColor)[^"]*"/gi,
            'stroke="currentColor"',
          )

        svgCache.set(src, normalized)
        if (!cancelled) setMarkup(normalized)
      })
      .catch((err) => {
        console.error(err)
      })

    return () => {
      cancelled = true
    }
  }, [src])

  return (
    <span
      aria-hidden={ariaHidden}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}
