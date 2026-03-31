import React from 'react'

interface BuilderImageProps {
  src?: string
  alt?: string
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
  style?: React.CSSProperties
  className?: string
}
export default function BuilderImage({
  src = 'https://placehold.co/400x300',
  alt = '',
  objectFit = 'cover',
  style,
  className,
}: BuilderImageProps): React.ReactElement {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} style={{ display: 'block', objectFit, width: '100%', ...style }} className={className} />
  )
}
