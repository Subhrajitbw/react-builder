import type { Plugin } from '@builder/plugin-sdk'
import { lazy } from 'react'
export const MuiPlugin: Plugin = {
  id: 'plugin-mui', name: 'Material UI', version: '1.0.0',
  components: [
    { name:'MuiButton', label:'Button', category:'Material UI', importPath:'@mui/material/Button', importName:'Button', importIsDefault:true,
      component: lazy(()=>import('@mui/material/Button')), allowsChildren:false,
      peerDependency:{ name:'@mui/material', version:'^5.16.0' },
      props: {
        children: { type:'string', control:'text', label:'Label', default:'Click me' },
        variant:  { type:'enum', control:'select', label:'Variant', default:'contained', options:['contained','outlined','text'] },
        color:    { type:'enum', control:'select', label:'Color', default:'primary', options:['primary','secondary','error','warning','success','inherit'] },
        size:     { type:'enum', control:'select', label:'Size', default:'medium', options:['small','medium','large'] },
        disabled: { type:'boolean', control:'toggle', label:'Disabled', default:false },
        fullWidth:{ type:'boolean', control:'toggle', label:'Full width', default:false },
      }
    },
    { name:'MuiTextField', label:'Text Field', category:'Material UI', importPath:'@mui/material/TextField', importName:'TextField', importIsDefault:true,
      component: lazy(()=>import('@mui/material/TextField')), allowsChildren:false,
      peerDependency:{ name:'@mui/material', version:'^5.16.0' },
      props: {
        label:     { type:'string', control:'text', label:'Label', default:'Label' },
        variant:   { type:'enum', control:'select', label:'Variant', default:'outlined', options:['outlined','filled','standard'] },
        fullWidth: { type:'boolean', control:'toggle', label:'Full width', default:true },
        disabled:  { type:'boolean', control:'toggle', label:'Disabled', default:false },
      }
    },
    { name:'MuiCard', label:'Card', category:'Material UI', importPath:'@mui/material/Card', importName:'Card', importIsDefault:true,
      component: lazy(()=>import('@mui/material/Card')), allowsChildren:true,
      peerDependency:{ name:'@mui/material', version:'^5.16.0' },
      props: {
        elevation:{ type:'number', control:'slider', label:'Elevation', default:1, min:0, max:24 },
        variant:  { type:'enum', control:'select', label:'Variant', default:'elevation', options:['elevation','outlined'] },
      }
    },
  ]
}
export default MuiPlugin
