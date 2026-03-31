import React from 'react'

interface ButtonProps {
  label?: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  fullWidth?: boolean
  style?: React.CSSProperties
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

const VARIANT_STYLES: Record<string, React.CSSProperties> = {
  primary:   { background: '#7c3aed', color: '#fff', border: 'none' },
  secondary: { background: '#262626', color: '#fff', border: 'none' },
  outline:   { background: 'transparent', color: '#7c3aed', border: '1px solid #7c3aed' },
  ghost:     { background: 'transparent', color: '#a3a3a3', border: 'none' },
}
const SIZE_STYLES: Record<string, React.CSSProperties> = {
  sm: { padding: '4px 12px', fontSize: 12, borderRadius: 4 },
  md: { padding: '8px 20px', fontSize: 14, borderRadius: 6 },
  lg: { padding: '12px 28px', fontSize: 16, borderRadius: 8 },
}

export default function Button({
  label = 'Click me', variant = 'primary', size = 'md',
  disabled = false, fullWidth = false, style, onClick, className
}: ButtonProps): React.ReactElement {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={className}
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        width: fullWidth ? '100%' : undefined,
        fontWeight: 500,
        ...VARIANT_STYLES[variant],
        ...SIZE_STYLES[size],
        ...style,
      }}
    >
      {label}
    </button>
  )
}
