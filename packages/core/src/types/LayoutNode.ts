export interface StyleMap { [k: string]: string | number }

export interface BreakpointStyles {
  base?: StyleMap;
  [breakpoint: string]: StyleMap | undefined;
}

export interface NodeBinding {
  propKey:  string
  source:   'api' | 'store'
  apiId:    string
  jsonPath: string
}

export interface NodeEvent {
  type:    'onClick' | 'onChange' | 'onHover'
  action:  'navigate' | 'fetchApi' | 'setState' | 'custom'
  payload: Record<string, unknown>
}

export interface LayoutNode {
  id: string; type: string; label?: string
  props: Record<string, unknown>; style: BreakpointStyles
  className?: Record<string, string>; customCss?: Record<string, string>
  children?: LayoutNode[]
  locked?: boolean; hidden?: boolean
  bindings?: NodeBinding[]
  events?: NodeEvent[]
}
