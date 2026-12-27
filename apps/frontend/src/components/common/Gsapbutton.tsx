'use client'

import { useEffect, useRef, useState } from 'react'

type ButtonVariant = 'custom' | 'default' | 'outline'
type ButtonSize = 'default' | 'sm' | 'lg'

type Props = React.ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
  outline: 'border-foreground border-3 text-foreground',
  default: 'bg-primary border-4 border-primary text-primary-foreground',
  custom: 'border-white border-4 text-white',
}

const flairBgClasses: Record<ButtonVariant, string> = {
  outline: 'bg-foreground',
  default: 'bg-background',
  custom: 'bg-primary',
}

const labelHoverClasses: Record<ButtonVariant, string> = {
  outline: '[@media(hover:hover)_and_(pointer:fine)]:group-hover:text-background',
  default: '[@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary',
  custom: '[@media(hover:hover)_and_(pointer:fine)]:group-hover:text-white',
}

const sizeClasses: Record<ButtonSize, string> = {
  default: 'h-12 px-6 text-base',
  sm: 'h-9 px-4 text-sm',
  lg: 'h-14 px-8 text-base',
}

export function GsapButton({
  className = '',
  variant = 'outline',
  size = 'default',
  children,
  ...props
}: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const flairRef = useRef<HTMLSpanElement>(null)
  const [canHover, setCanHover] = useState(false)

  useEffect(() => {
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const updateHoverCapability = () => setCanHover(hoverQuery.matches)

    updateHoverCapability()
    hoverQuery.addEventListener('change', updateHoverCapability)
    return () => hoverQuery.removeEventListener('change', updateHoverCapability)
  }, [])

  useEffect(() => {
    if (!canHover) return

    const button = buttonRef.current
    const flair = flairRef.current
    if (!button || !flair) return

    let isCancelled = false
    let revertContext: (() => void) | undefined

    void import('gsap').then(({ default: gsap }) => {
      if (isCancelled) return

      const getXY = (e: MouseEvent) => {
        const rect = button.getBoundingClientRect()
        return {
          x: gsap.utils.clamp(0, 100, gsap.utils.mapRange(0, rect.width, 0, 100, e.clientX - rect.left)),
          y: gsap.utils.clamp(0, 100, gsap.utils.mapRange(0, rect.height, 0, 100, e.clientY - rect.top)),
        }
      }

      const onEnter = (e: MouseEvent) => {
        const { x, y } = getXY(e)
        gsap.set(flair, { xPercent: x, yPercent: y })
        gsap.to(flair, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
      }

      const onMove = (e: MouseEvent) => {
        const { x, y } = getXY(e)
        gsap.to(flair, {
          xPercent: x,
          yPercent: y,
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }

      const onLeave = (e: MouseEvent) => {
        const { x, y } = getXY(e)
        gsap.to(flair, {
          xPercent: x > 90 ? x + 20 : x < 10 ? x - 20 : x,
          yPercent: y > 90 ? y + 20 : y < 10 ? y - 20 : y,
          scale: 0,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }

      const ctx = gsap.context(() => {
        button.addEventListener('mouseenter', onEnter)
        button.addEventListener('mousemove', onMove)
        button.addEventListener('mouseleave', onLeave)
      }, buttonRef)

      revertContext = () => {
        button.removeEventListener('mouseenter', onEnter)
        button.removeEventListener('mousemove', onMove)
        button.removeEventListener('mouseleave', onLeave)
        ctx.revert()
      }
    })

    return () => {
      isCancelled = true
      revertContext?.()
    }
  }, [canHover])

  return (
    <button
      ref={buttonRef}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full border font-medium transition-colors ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {canHover && (
        <span
          ref={flairRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-0 will-change-transform"
        >
          <span
            className={`absolute left-0 top-0 aspect-square w-[170%] -translate-x-1/2 -translate-y-1/2 rounded-full ${flairBgClasses[variant]}`}
          />
        </span>
      )}

      <span
        className={`relative z-10 inline-flex items-center gap-2 transition-colors duration-200 ${labelHoverClasses[variant]}`}
      >
        {children}
      </span>
    </button>
  )
}
