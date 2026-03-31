export type PropSchema =
  | { type: 'string';  control: 'text'|'textarea';           label: string; default: string }
  | { type: 'number';  control: 'number'|'slider';           label: string; default: number; min?: number; max?: number; step?: number }
  | { type: 'boolean'; control: 'toggle';                    label: string; default: boolean }
  | { type: 'enum';    control: 'select'|'radio'|'button';   label: string; default: string; options: string[] }
  | { type: 'color';   control: 'color';                     label: string; default: string }
  | { type: 'node';    control: 'slot';                      label: string }
export type PropSchemaMap = Record<string, PropSchema>
