import React from 'react'

interface SectionProps { id?: string; style?: React.CSSProperties; className?: string; children?: React.ReactNode }
export default function Section({ id, style, className, children }: SectionProps): React.ReactElement {
  return <section id={id} style={style} className={className}>{children}</section>
}
