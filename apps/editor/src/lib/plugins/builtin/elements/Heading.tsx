import React from 'react'

type Level = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
interface HeadingProps { text?: string; level?: Level; style?: React.CSSProperties; className?: string }
export default function Heading({ text = 'Heading', level: Tag = 'h2', style, className }: HeadingProps): React.ReactElement {
  return <Tag style={style} className={className}>{text}</Tag>
}
