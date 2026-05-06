import React from 'react'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost'
}

export default function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium transition focus:outline-none'
  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-sm hover:from-[#6b33e0] hover:to-[#504be8]',
    outline: 'border border-border bg-transparent text-foreground hover:bg-muted/40',
    ghost: 'bg-transparent text-foreground hover:bg-muted/20',
  }

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
