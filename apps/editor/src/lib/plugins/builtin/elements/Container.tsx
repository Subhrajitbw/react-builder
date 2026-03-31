import React from 'react'

interface ContainerProps { style?: React.CSSProperties; className?: string; children?: React.ReactNode }
export default function Container({ style, className, children }: ContainerProps): React.ReactElement {
  return <div style={{ maxWidth: '1200px', margin: '0 auto', ...style }} className={className}>{children}</div>
}
