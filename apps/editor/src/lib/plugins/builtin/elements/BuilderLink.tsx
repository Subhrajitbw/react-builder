import React from 'react'

interface BuilderLinkProps {
  href?: string
  target?: '_self' | '_blank' | '_parent' | '_top'
  label?: string
  style?: React.CSSProperties
  className?: string
  children?: React.ReactNode
}
export default function BuilderLink({
  href = '#', target = '_self', label = 'Click here', style, className, children,
}: BuilderLinkProps): React.ReactElement {
  return (
    <a href={href} target={target} rel={target === '_blank' ? 'noopener noreferrer' : undefined} style={style} className={className}>
      {children ?? label}
    </a>
  )
}
