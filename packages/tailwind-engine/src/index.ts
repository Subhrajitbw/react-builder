import { twMerge } from 'tailwind-merge'
const SP: Record<string,string> = {'0':'0','4px':'1','8px':'2','12px':'3','16px':'4','20px':'5','24px':'6','32px':'8','40px':'10','48px':'12','64px':'16'}
const FS: Record<string,string> = {'12px':'text-xs','14px':'text-sm','16px':'text-base','18px':'text-lg','20px':'text-xl','24px':'text-2xl','30px':'text-3xl','36px':'text-4xl','48px':'text-5xl','60px':'text-6xl'}
const FW: Record<string,string> = {'400':'font-normal','500':'font-medium','600':'font-semibold','700':'font-bold','800':'font-extrabold'}
export interface StyleInput { display?:string;flexDirection?:string;alignItems?:string;justifyContent?:string;padding?:string;paddingTop?:string;paddingRight?:string;paddingBottom?:string;paddingLeft?:string;margin?:string;gap?:string;width?:string;height?:string;fontSize?:string;fontWeight?:string;textAlign?:string;overflow?:string;position?:string;[k:string]:string|undefined }
export function resolveStyleToClasses(style: StyleInput): string {
  const c: string[] = []
  if (style.display==='flex') c.push('flex'); if (style.display==='grid') c.push('grid')
  if (style.display==='block') c.push('block'); if (style.display==='none') c.push('hidden')
  if (style.flexDirection==='column') c.push('flex-col'); if (style.flexDirection==='row') c.push('flex-row')
  if (style.alignItems==='center') c.push('items-center'); if (style.alignItems==='flex-start') c.push('items-start'); if (style.alignItems==='flex-end') c.push('items-end')
  if (style.justifyContent==='center') c.push('justify-center'); if (style.justifyContent==='space-between') c.push('justify-between'); if (style.justifyContent==='flex-end') c.push('justify-end')
  const sp = (v:string|undefined, pre:string) => { if (v && SP[v]) c.push(`${pre}-${SP[v]}`) }
  sp(style.padding,'p'); sp(style.paddingTop,'pt'); sp(style.paddingBottom,'pb'); sp(style.paddingLeft,'pl'); sp(style.paddingRight,'pr'); sp(style.margin,'m'); sp(style.gap,'gap')
  if (style.fontSize && FS[style.fontSize]) c.push(FS[style.fontSize]!)
  if (style.fontWeight && FW[style.fontWeight]) c.push(FW[style.fontWeight]!)
  if (style.textAlign==='center') c.push('text-center'); if (style.textAlign==='right') c.push('text-right')
  if (style.width==='100%') c.push('w-full'); if (style.height==='100%') c.push('h-full')
  if (style.width==='100vw') c.push('w-screen'); if (style.height==='100vh') c.push('h-screen')
  if (style.overflow==='hidden') c.push('overflow-hidden'); if (style.overflow==='auto') c.push('overflow-auto')
  if (style.position==='relative') c.push('relative'); if (style.position==='absolute') c.push('absolute')
  if (style.position==='fixed') c.push('fixed'); if (style.position==='sticky') c.push('sticky')
  return twMerge(c.join(' '))
}
