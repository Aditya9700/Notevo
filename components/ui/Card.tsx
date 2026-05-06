import React from 'react'

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: 'default' | 'glass'
}

export default function Card({ variant = 'default', className = '', children, ...props }: CardProps) {
  const variants: Record<string, string> = {
    default: 'bg-card rounded-2xl border p-6 shadow-sm',
    glass: 'glass rounded-2xl p-6',
  }

  return (
    <div className={`${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  )
}
