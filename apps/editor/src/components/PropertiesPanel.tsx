'use client'

import { useEditorStore } from '@builder/core'
import type { LayoutNode, BreakpointStyles } from '@builder/core'
import type { PropSchema } from '@builder/plugin-sdk'
import { globalRegistry } from '../lib/plugins/registry'
import { Trash2, Copy, AlignLeft, AlignCenter, AlignRight, AlignJustify, ChevronDown, Check, X } from 'lucide-react'
import { useState } from 'react'

// A helper method that safely parses numbers so "10" becomes 10, thus CSS automatically appends "px"
const parseCssUnit = (val: string): string | number => {
  if (val === '') return ''
  // If user is currently typing a decimal or space, keep it as a string
  if (val.endsWith('.') || val.endsWith(' ')) return val
  const parsed = Number(val)
  return isNaN(parsed) ? val : parsed
}

function TailwindVisualizer({ value, onChange, breakpoint }: { value: string, onChange: (v: string) => void, breakpoint: string }) {
  const classes = value.split(' ').filter(Boolean)
  const [inputStr, setInputStr] = useState('')

  const handleRemove = (cls: string) => {
    onChange(classes.filter(c => c !== cls).join(' '))
  }

  const handleAdd = (cls: string) => {
    if (!cls.trim() || classes.includes(cls)) return
    onChange([...classes, cls].join(' '))
    setInputStr('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleAdd(inputStr.trim())
    } else if (e.key === 'Backspace' && inputStr === '' && classes.length > 0) {
      const last = classes[classes.length - 1]
      if (last) handleRemove(last)
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between px-1">
        <label className="text-[10px] text-neutral-500 font-medium">Tailwind Classes</label>
        <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/20 text-violet-400 capitalize">{breakpoint}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 min-h-[42px] bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus-within:border-violet-500/70 rounded transition-all cursor-text" onClick={e => (e.currentTarget.lastElementChild as HTMLInputElement)?.focus()}>
        {classes.map(cls => (
          <span key={cls} className="flex items-center gap-1 pl-2 pr-1 py-0.5 text-[10px] bg-violet-500/20 text-violet-300 rounded border border-violet-500/30 font-mono">
            {cls}
            <button onClick={(e) => { e.stopPropagation(); handleRemove(cls); }} className="p-0.5 hover:bg-violet-500/50 rounded-sm text-violet-400 hover:text-white transition-colors">
              <X size={10} />
            </button>
          </span>
        ))}
        <input 
          type="text" 
          value={inputStr}
          onChange={e => setInputStr(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (inputStr.trim()) handleAdd(inputStr.trim()) }}
          placeholder={classes.length === 0 ? "Add class..." : ""}
          className="flex-1 min-w-[60px] bg-transparent text-[11px] font-mono text-neutral-300 outline-none px-1 py-0.5"
        />
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function findNode(root: LayoutNode, id: string): LayoutNode | null {
  if (root.id === id) return root
  for (const c of root.children ?? []) { const f = findNode(c, id); if (f) return f }
  return null
}

function getBase(node: LayoutNode): Record<string, string> {
  return (((node.style as BreakpointStyles).base ?? {}) as Record<string, string>)
}

// ── Collapsible section ───────────────────────────────────────────────────────
function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-neutral-800/60 last:border-0 pb-1">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 hover:text-white transition-colors group"
      >
        <ChevronDown size={11} className={`text-neutral-600 group-hover:text-neutral-400 transition-transform ${open ? '' : '-rotate-90'}`} />
        {title}
      </button>
      {open && <div className="px-3 pb-3 flex flex-col gap-2">{children}</div>}
    </div>
  )
}

// ── Figma-style Field primitives ─────────────────────────────────────────────

// LabeledInput puts the label INSIDE the input box (like "W [ 100 ]" in Figma)
function LabeledInput({ 
  icon, label, value, onChange, placeholder = '', type = 'text', step
}: { 
  icon?: React.ReactNode; label?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: 'text'|'number'; step?: string 
}) {
  return (
    <div className="relative group/input flex-1 min-w-0">
      <div className="absolute left-2 top-0 bottom-0 flex items-center justify-center pointer-events-none text-neutral-500 group-focus-within/input:text-violet-400">
        {icon ? icon : <span className="text-[9px] font-medium font-mono">{label}</span>}
      </div>
      <input
        type={type}
        step={step}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-7 ${icon || label ? 'pl-6' : 'pl-2'} pr-2 rounded bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus:border-violet-500/70 focus:bg-neutral-900 text-[11px] text-neutral-200 placeholder:text-neutral-600 outline-none transition-all`}
      />
    </div>
  )
}

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative group/input flex-1 min-w-0 flex items-center h-7 rounded bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus-within:border-violet-500/70 focus-within:bg-neutral-900 transition-all px-1">
      <div className="w-4 h-4 rounded-[3px] overflow-hidden shrink-0 border border-neutral-700/50 relative ml-1">
        <input
          type="color"
          value={value || '#000000'}
          onChange={e => onChange(e.target.value)}
          className="absolute -top-2 -left-2 w-8 h-8 cursor-pointer opacity-0"
        />
        <div className="w-full h-full pointer-events-none" style={{ backgroundColor: value || 'transparent' }} />
      </div>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="transparent"
        className="flex-1 min-w-0 pl-2 pr-1 bg-transparent text-[11px] text-neutral-200 uppercase outline-none"
      />
    </div>
  )
}

function SelectInput({ icon, label, value, options, onChange }: { icon?: React.ReactNode; label?: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="relative group/input flex-1 min-w-0">
      <div className="absolute left-2 top-0 bottom-0 flex items-center justify-center pointer-events-none text-neutral-500 group-focus-within/input:text-violet-400">
        {icon ? icon : <span className="text-[9px] font-medium font-mono">{label}</span>}
      </div>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full h-7 ${icon || label ? 'pl-6' : 'pl-2'} pr-6 rounded bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus:border-violet-500/70 focus:bg-neutral-900 text-[11px] text-neutral-200 outline-none transition-all appearance-none cursor-pointer`}
      >
        {!options.includes(value) && <option value="">{value || '—'}</option>}
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
    </div>
  )
}

function ToggleGroup({ options, value, onChange }: { options: { icon: React.ReactNode; value: string; tooltip?: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded bg-neutral-900/50">
      {options.map(opt => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            title={opt.tooltip}
            className={`flex-1 flex items-center justify-center h-6 rounded-[3px] transition-colors ${
              active ? 'bg-neutral-700 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50'
            }`}
          >
            {opt.icon}
          </button>
        )
      })}
    </div>
  )
}

// ── PropControl (manifest-driven) ─────────────────────────────────────────────
function PropControl({ name, schema, value, onChange }: { name: string; schema: PropSchema; value: unknown; onChange: (v: unknown) => void }) {
  const label = schema.label || name.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())

  if (schema.type === 'string') {
    return (
      <div className="flex flex-col gap-1">
        <label className="text-[10px] text-neutral-500 pl-1">{label}</label>
        {schema.control === 'textarea' ? (
          <textarea
            rows={2}
            value={String(value ?? schema.default ?? '')}
            onChange={e => onChange(e.target.value)}
            className="w-full px-2 py-1.5 rounded bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus:border-violet-500/70 focus:bg-neutral-900 text-[11px] text-neutral-200 resize-none outline-none transition-all"
          />
        ) : (
          <LabeledInput value={String(value ?? schema.default ?? '')} onChange={v => onChange(v)} />
        )}
      </div>
    )
  }

  if (schema.type === 'number') {
    return (
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-neutral-500 w-16 shrink-0 pl-1 truncate">{label}</label>
        <LabeledInput type="number" step={String(schema.step ?? 1)} value={String(value ?? schema.default ?? 0)} onChange={v => onChange(parseFloat(v))} />
      </div>
    )
  }

  if (schema.type === 'boolean') {
    const active = Boolean(value ?? schema.default)
    return (
      <div className="flex items-center justify-between py-1">
        <label className="text-[10px] text-neutral-500 pl-1">{label}</label>
        <button onClick={() => onChange(!active)} className={`w-7 h-4 rounded-full transition-colors relative ${active ? 'bg-violet-500' : 'bg-neutral-700'}`}>
          <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform shadow-sm ${active ? 'left-[14px]' : 'left-0.5'}`} />
        </button>
      </div>
    )
  }

  if (schema.type === 'enum') {
    return (
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-neutral-500 w-16 shrink-0 pl-1 truncate">{label}</label>
        <SelectInput 
          value={String(value ?? schema.default ?? '')} 
          options={schema.options} 
          onChange={v => onChange(v)} 
        />
      </div>
    )
  }

  if (schema.type === 'color') {
    return (
      <div className="flex items-center gap-2">
        <label className="text-[10px] text-neutral-500 w-16 shrink-0 pl-1 truncate">{label}</label>
        <ColorInput value={String(value ?? schema.default ?? '#000000')} onChange={v => onChange(v)} />
      </div>
    )
  }

  return null
}

// ── Main PropertiesPanel ──────────────────────────────────────────────────────
export function PropertiesPanel() {
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId)
  const tree           = useEditorStore((s) => s.tree)
  const activePageId   = useEditorStore((s) => s.activePageId)
  const updateProps    = useEditorStore((s) => s.updateProps)
  const updateStyle    = useEditorStore((s) => s.updateStyle)
  const updateClassName = useEditorStore((s) => s.updateClassName)
  const updateCustomCss = useEditorStore((s) => s.updateCustomCss)
  const removeNode     = useEditorStore((s) => s.removeNode)
  const duplicateNode  = useEditorStore((s) => s.duplicateNode)

  const activePage = tree.pages.find(p => p.id === activePageId)
  const activeBreakpoint = useEditorStore((s) => s.activeBreakpoint)
  const node = selectedNodeId && activePage ? findNode(activePage.rootNode, selectedNodeId) : null

  if (!node) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-2">
        <div className="w-8 h-8 rounded border border-dashed border-neutral-700 flex items-center justify-center opacity-50">
          <span className="w-1 h-1 bg-neutral-500 rounded-full" />
        </div>
        <p className="text-[11px] text-neutral-500 font-medium">No selection</p>
      </div>
    )
  }

  const manifest = globalRegistry.get(node.type)
  const base = getBase(node)

  function setStyle(key: string, val: string | number) {
    updateStyle(node!.id, { [key]: val }, activeBreakpoint)
  }

  return (
    <div className="flex-1 overflow-y-auto" onClick={e => e.stopPropagation()}>
      
      {/* Node header */}
      <div className="px-3 py-3 bg-neutral-900 flex items-center justify-between sticky top-0 z-10 border-b border-neutral-800/80">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-white truncate">{node.label ?? node.type}</p>
          <p className="text-[9px] text-neutral-500 font-mono mt-0.5 truncate">{node.id}</p>
        </div>
        <div className="flex items-center gap-0.5 shrink-0 bg-neutral-800/50 p-0.5 rounded-md">
          <button onClick={() => duplicateNode(node.id)} className="p-1.5 rounded-[4px] text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors"><Copy size={12} /></button>
          <button onClick={() => removeNode(node.id)} className="p-1.5 rounded-[4px] text-neutral-400 hover:text-red-400 hover:bg-neutral-700 transition-colors"><Trash2 size={12} /></button>
        </div>
      </div>

      {/* ── Layout ── */}
      <Section title="Layout">
        {/* XY / WH grid */}
        <div className="flex gap-2">
          <div className="flex gap-2 flex-1">
            <LabeledInput label="X" value="" onChange={() => {}} placeholder="0" />
            <LabeledInput label="Y" value="" onChange={() => {}} placeholder="0" />
          </div>
          <div className="flex gap-2 flex-1">
            <LabeledInput label="W" value={base.width ?? ''} onChange={v => setStyle('width', v)} placeholder="auto" />
            <LabeledInput label="H" value={base.height ?? ''} onChange={v => setStyle('height', v)} placeholder="auto" />
          </div>
        </div>
        
        {/* Display row */}
        <div className="flex gap-2 items-center mt-1">
          <SelectInput 
            value={base.display ?? 'block'}
            options={['block', 'flex', 'inline-flex', 'grid', 'inline', 'none']}
            onChange={v => setStyle('display', v)}
          />
        </div>

        {/* Flex controls */}
        {(base.display === 'flex' || base.display === 'inline-flex') && (
          <div className="flex flex-col gap-2 p-2 bg-neutral-900/30 rounded border border-neutral-800/50 mt-1">
            <div className="flex gap-2">
              <SelectInput label="Dir" value={base.flexDirection ?? 'row'} options={['row', 'column', 'row-reverse', 'column-reverse']} onChange={v => setStyle('flexDirection', v)} />
              <LabeledInput label="Gap" type="number" value={base.gap ?? ''} onChange={v => setStyle('gap', v)} placeholder="0" />
            </div>
            <div className="flex gap-2">
              <SelectInput label="Align" value={base.alignItems ?? 'stretch'} options={['flex-start', 'center', 'flex-end', 'stretch', 'baseline']} onChange={v => setStyle('alignItems', v)} />
              <SelectInput label="Justify" value={base.justifyContent ?? 'flex-start'} options={['flex-start', 'center', 'flex-end', 'space-between', 'space-around']} onChange={v => setStyle('justifyContent', v)} />
            </div>
          </div>
        )}
      </Section>

      {/* ── Spacing ── */}
      <Section title="Spacing">
        <div className="flex gap-4 mb-1">
          {/* Padding cross */}
          <div className="flex-1 flex flex-col gap-1 items-center">
            <p className="text-[9px] text-neutral-500 font-medium mb-1 tracking-widest uppercase">Padding</p>
            <LabeledInput label="T" value={base.paddingTop ?? base.padding ?? ''} onChange={v => setStyle('paddingTop', parseCssUnit(v))} placeholder="0" />
            <div className="flex gap-1 w-full relative">
              <LabeledInput label="L" value={base.paddingLeft ?? base.padding ?? ''} onChange={v => setStyle('paddingLeft', parseCssUnit(v))} placeholder="0" />
              <div className="w-1.5 shrink-0" />
              <LabeledInput label="R" value={base.paddingRight ?? base.padding ?? ''} onChange={v => setStyle('paddingRight', parseCssUnit(v))} placeholder="0" />
            </div>
            <LabeledInput label="B" value={base.paddingBottom ?? base.padding ?? ''} onChange={v => setStyle('paddingBottom', parseCssUnit(v))} placeholder="0" />
          </div>
          
          <div className="w-px bg-neutral-800/60" />

          {/* Margin cross */}
          <div className="flex-1 flex flex-col gap-1 items-center">
            <p className="text-[9px] text-neutral-500 font-medium mb-1 tracking-widest uppercase">Margin</p>
            <LabeledInput label="T" value={base.marginTop ?? base.margin ?? ''} onChange={v => setStyle('marginTop', parseCssUnit(v))} placeholder="0" />
            <div className="flex gap-1 w-full relative">
              <LabeledInput label="L" value={base.marginLeft ?? base.margin ?? ''} onChange={v => setStyle('marginLeft', parseCssUnit(v))} placeholder="0" />
              <div className="w-1.5 shrink-0" />
              <LabeledInput label="R" value={base.marginRight ?? base.margin ?? ''} onChange={v => setStyle('marginRight', parseCssUnit(v))} placeholder="0" />
            </div>
            <LabeledInput label="B" value={base.marginBottom ?? base.margin ?? ''} onChange={v => setStyle('marginBottom', parseCssUnit(v))} placeholder="0" />
          </div>
        </div>
      </Section>

      {/* ── Typography ── */}
      <Section title="Text">
        <ToggleGroup
          value={base.textAlign ?? 'left'}
          onChange={v => setStyle('textAlign', v)}
          options={[
            { value: 'left', icon: <AlignLeft size={13} />, tooltip: 'Align left' },
            { value: 'center', icon: <AlignCenter size={13} />, tooltip: 'Align center' },
            { value: 'right', icon: <AlignRight size={13} />, tooltip: 'Align right' },
            { value: 'justify', icon: <AlignJustify size={13} />, tooltip: 'Justify' },
          ]}
        />
        
        <div className="flex gap-2">
          <SelectInput 
            value={base.fontWeight ?? '400'}
            options={['100', '200', '300', '400', '500', '600', '700', '800', '900']}
            onChange={v => setStyle('fontWeight', v)}
          />
          <SelectInput 
            value={base.fontStyle ?? 'normal'}
            options={['normal', 'italic']}
            onChange={v => setStyle('fontStyle', v)}
          />
        </div>

        <div className="flex gap-2">
          <LabeledInput label="Sz" value={base.fontSize ?? ''} onChange={v => setStyle('fontSize', v)} placeholder="inherit px" />
          <LabeledInput label="LH" value={base.lineHeight ?? ''} onChange={v => setStyle('lineHeight', v)} placeholder="auto" />
        </div>
      </Section>

      {/* ── Fill / Background ── */}
      <Section title="Fill">
        <ColorInput value={base.backgroundColor ?? ''} onChange={v => setStyle('backgroundColor', v)} />
        <div className="flex gap-2 mt-1">
           <LabeledInput label="Op" type="number" step="0.1" value={base.opacity ?? '1'} onChange={v => setStyle('opacity', v)} placeholder="1" />
        </div>
      </Section>

      {/* ── Stroke / Border ── */}
      <Section title="Stroke" defaultOpen={false}>
        <ColorInput value={base.borderColor ?? ''} onChange={v => setStyle('borderColor', v)} />
        <div className="flex gap-2 mt-1">
          <LabeledInput label="W" type="number" value={base.borderWidth ?? ''} onChange={v => setStyle('borderWidth', v)} placeholder="0" />
          <LabeledInput label="R" type="number" value={base.borderRadius ?? ''} onChange={v => setStyle('borderRadius', v)} placeholder="0" />
        </div>
        <div className="mt-1">
          <SelectInput value={base.borderStyle ?? 'solid'} options={['solid', 'dashed', 'dotted', 'none']} onChange={v => setStyle('borderStyle', v)} />
        </div>
      </Section>

      {/* ── Effects ── */}
      <Section title="Effects" defaultOpen={false}>
        <LabeledInput label="Box Shadow" value={base.boxShadow ?? ''} onChange={v => setStyle('boxShadow', v)} placeholder="0 4px 12px rgba(0,0,0,0.1)" />
        <div className="mt-1">
          <LabeledInput label="Filter" value={base.filter ?? ''} onChange={v => setStyle('filter', v)} placeholder="blur(4px)" />
        </div>
        <div className="mt-1">
          <SelectInput label="Overflow" value={base.overflow ?? 'visible'} options={['visible', 'hidden', 'scroll', 'auto']} onChange={v => setStyle('overflow', v)} />
        </div>
      </Section>

      {/* ── Component props (from manifest) ── */}
      {manifest && Object.keys(manifest.props).length > 0 && (
        <Section title={`${node.type} Logic`}>
          <div className="flex flex-col gap-2">
            {Object.entries(manifest.props).map(([key, schema]) => (
              <PropControl
                key={key}
                name={key}
                schema={schema}
                value={node.props[key]}
                onChange={v => updateProps(node.id, { [key]: v })}
              />
            ))}
          </div>
        </Section>
      )}

      {/* ── Advanced (Custom CSS / Tailwind) ── */}
      <Section title="Advanced" defaultOpen={false}>
        <div className="flex flex-col gap-3">
          <TailwindVisualizer
            value={node.className?.[activeBreakpoint] ?? node.className?.base ?? ''}
            onChange={v => updateClassName(node.id, v, activeBreakpoint)}
            breakpoint={activeBreakpoint}
          />

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] text-neutral-500 font-medium">Custom CSS</label>
              <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/20 text-violet-400 capitalize">{activeBreakpoint}</span>
            </div>
            <textarea
              rows={4}
              value={node.customCss?.[activeBreakpoint] ?? node.customCss?.base ?? ''}
              onChange={e => updateCustomCss(node.id, e.target.value, activeBreakpoint)}
              placeholder="background-image: linear-gradient(...);"
              className="w-full px-2 py-1.5 rounded bg-neutral-900/50 border border-transparent hover:border-neutral-700/50 focus:border-violet-500/70 focus:bg-neutral-900 text-[11px] text-neutral-200 font-mono resize-y outline-none transition-all placeholder:font-sans"
            />
          </div>
        </div>
      </Section>
    </div>
  )
}
