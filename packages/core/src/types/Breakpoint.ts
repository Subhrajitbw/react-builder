export type Breakpoint = string

export interface CustomBreakpoint {
  id: string
  name: string
  width: number
  icon?: 'mobile' | 'tablet' | 'desktop' | 'responsive'
}

export const BASE_BREAKPOINTS: CustomBreakpoint[] = [
  { id: 'desktop', name: 'Desktop', width: 1440, icon: 'desktop' },
  { id: 'tablet', name: 'Tablet', width: 768, icon: 'tablet' },
  { id: 'mobile', name: 'Mobile', width: 375, icon: 'mobile' },
  { id: 'responsive', name: 'Responsive', width: 1920, icon: 'responsive' }
]

export type DevicePreset = { name: string, width: number, height: number, type: 'mobile' | 'tablet' | 'desktop' }

export const DEVICES: DevicePreset[] = [
  { name: 'iPhone SE', width: 375, height: 667, type: 'mobile' },
  { name: 'iPhone 14 Pro', width: 393, height: 852, type: 'mobile' },
  { name: 'iPhone 14 Pro Max', width: 430, height: 932, type: 'mobile' },
  { name: 'iPad Mini', width: 768, height: 1024, type: 'tablet' },
  { name: 'iPad Air', width: 820, height: 1180, type: 'tablet' },
  { name: 'iPad Pro 12.9"', width: 1024, height: 1366, type: 'tablet' },
  { name: 'MacBook Air', width: 1280, height: 832, type: 'desktop' },
  { name: 'MacBook Pro 14"', width: 1440, height: 900, type: 'desktop' },
  { name: 'MacBook Pro 16"', width: 1728, height: 1117, type: 'desktop' },
]
