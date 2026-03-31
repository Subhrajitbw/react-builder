import type { Plugin } from '@builder/plugin-sdk'
import { lazy } from 'react'
export const ChakraPlugin: Plugin = {
  id: 'plugin-chakra', name: 'Chakra UI', version: '1.0.0',
  components: [
    { name:'ChakraButton', label:'Button', category:'Chakra UI', importPath:'@chakra-ui/react', importName:'Button', importIsDefault:false,
      component: lazy(()=>import('@chakra-ui/react').then(m=>({ default: m.Button }))), allowsChildren:false,
      peerDependency:{ name:'@chakra-ui/react', version:'^2.8.0' },
      props: {
        children:    { type:'string', control:'text', label:'Label', default:'Click me' },
        colorScheme: { type:'enum', control:'select', label:'Color', default:'blue', options:['blue','red','green','yellow','purple','pink','gray'] },
        variant:     { type:'enum', control:'select', label:'Variant', default:'solid', options:['solid','outline','ghost','link'] },
        size:        { type:'enum', control:'select', label:'Size', default:'md', options:['xs','sm','md','lg'] },
        isDisabled:  { type:'boolean', control:'toggle', label:'Disabled', default:false },
      }
    }
  ]
}
export default ChakraPlugin
