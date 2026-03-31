import React from 'react'
 
interface TextProps { text?: string; style?: React.CSSProperties; className?: string }
export default function Text({ text = 'Text block', style, className }: TextProps): React.ReactElement {
  return <p style={style} className={className}>{text}</p>
}
