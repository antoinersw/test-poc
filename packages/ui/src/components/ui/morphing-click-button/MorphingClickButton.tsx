'use client'

/**
 * @author: @emerald-ui
 * @description: Social Button Component
 * @version: 1.0.0
 * @date: 2026-01-27
 * @license: MIT
 * @website: https://emerald-ui.com
 */
import { useState, type ReactNode, useRef } from 'react'
import { Check, Copy, Instagram, Linkedin, Share2, Twitter } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useClickOutside } from './use-click-outside'

/** Semantic hover accents (theme tokens only — no brand hex). */
const shareButtons = [
  {
    icon: Twitter,
    label: 'Twitter',
    color: 'hover:bg-primary/10 hover:text-primary',
  },
  {
    icon: Instagram,
    label: 'Instagram',
    color: 'hover:bg-accent hover:text-accent-foreground',
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    color: 'hover:bg-secondary hover:text-secondary-foreground',
  },
] as const

/** Collapsed width / height aligned with Tailwind `min-w-32` (8rem) and `h-12` (3rem). */
const COLLAPSED_WIDTH_REM = '8rem'
const COLLAPSED_HEIGHT_REM = '3rem'

export default function SocialButton({ className }: { className?: string }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <OnClickOutside onClickOutside={() => setIsExpanded(false)}>
      <div className={cn('flex items-center justify-center', className)}>
        <motion.div
          animate={{
            width: isExpanded ? 'auto' : COLLAPSED_WIDTH_REM,
            height: COLLAPSED_HEIGHT_REM,
          }}
          className={cn(
            'relative flex items-center overflow-hidden',
            'cursor-pointer rounded-full border border-border bg-background',
            'shadow-sm hover:shadow-md'
          )}
          initial={false}
          onClick={() => !isExpanded && setIsExpanded(true)}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 25,
          }}
        >
          <AnimatePresence mode='sync'>
            {!isExpanded ? (
              <motion.div
                className='absolute inset-0 flex items-center justify-center gap-2'
                exit={{ opacity: 0, y: -20 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key='share-text'
                transition={{ duration: 0.2 }}
              >
                <Share2 className='h-4 w-4' />
                <span className='text-sm font-medium text-foreground'>Share</span>
              </motion.div>
            ) : (
              <motion.div
                className='flex items-center px-1'
                exit={{ opacity: 0, scale: 0.9 }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                key='actions'
                transition={{ delay: 0.1, duration: 0.2 }}
              >
                {shareButtons.map((btn) => (
                  <button
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                      'text-muted-foreground',
                      btn.color
                    )}
                    key={btn.label}
                    type='button'
                    title={btn.label}
                  >
                    <btn.icon className='h-5 w-5' />
                  </button>
                ))}

                <div className='mx-1 h-6 w-px bg-border' aria-hidden />

                <button
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                    'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    copied && 'bg-muted text-primary'
                  )}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCopy()
                  }}
                  type='button'
                  title='Copy Link'
                >
                  {copied ? (
                    <Check className='h-5 w-5' />
                  ) : (
                    <Copy className='h-5 w-5' />
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </OnClickOutside>
  )
}

interface Props {
  children: ReactNode
  onClickOutside: () => void
  classes?: string
}

function OnClickOutside({ children, onClickOutside, classes }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  useClickOutside(wrapperRef, onClickOutside)

  return (
    <div ref={wrapperRef} className={cn(classes)}>
      {children}
    </div>
  )
}
