import { lazy } from 'react'
import type { Plugin } from '@builder/plugin-sdk'

/**
 * GSAP Animation Plugin for React-Builder
 *
 * Because GSAP is an animation library (not a UI component library),
 * we cannot auto-generate manifests from component props.
 * Instead we provide hand-crafted wrapper components for the most common
 * GSAP animation patterns, each exposing its animation config as builder props.
 *
 * Components:
 *   - GsapFadeIn       — fades element in on mount
 *   - GsapSlideIn      — slides element in from a direction on mount
 *   - GsapScrollTrigger — triggers a tween when element enters viewport
 *   - GsapStagger      — staggers animations across children
 */

const plugin: Plugin = {
  id: 'plugin-gsap',
  name: 'GSAP Animations',
  version: '3.12.0',
  description: 'GSAP animation wrapper components for React-Builder',
  components: [
    // -------------------------------------------------------------------------
    // GsapFadeIn — wraps any children in a fade-in animation on mount
    // -------------------------------------------------------------------------
    {
      name: 'GsapFadeIn',
      label: 'Fade In',
      category: 'Animation',
      icon: 'Sparkles',
      importPath: '@builder/plugin-gsap/components/GsapFadeIn',
      importName: 'GsapFadeIn',
      importIsDefault: true,
      component: lazy(() => import('./components/GsapFadeIn')),
      allowsChildren: true,
      peerDependency: { name: 'gsap', version: '^3.12.0' },
      keywords: ['gsap', 'animation', 'fade', 'entrance'],
      props: {
        duration: {
          type: 'number',
          control: 'slider',
          label: 'Duration (s)',
          default: 0.6,
          min: 0.1,
          max: 3,
          step: 0.1,
        },
        delay: {
          type: 'number',
          control: 'slider',
          label: 'Delay (s)',
          default: 0,
          min: 0,
          max: 3,
          step: 0.1,
        },
        ease: {
          type: 'enum',
          control: 'select',
          label: 'Easing',
          default: 'power2.out',
          options: [
            'none',
            'power1.out',
            'power2.out',
            'power3.out',
            'power4.out',
            'back.out(1.7)',
            'elastic.out(1, 0.3)',
            'bounce.out',
            'expo.out',
            'circ.out',
          ],
        },
        fromOpacity: {
          type: 'number',
          control: 'slider',
          label: 'Start Opacity',
          default: 0,
          min: 0,
          max: 1,
          step: 0.05,
        },
      },
    },

    // -------------------------------------------------------------------------
    // GsapSlideIn — slides children in from a configurable direction on mount
    // -------------------------------------------------------------------------
    {
      name: 'GsapSlideIn',
      label: 'Slide In',
      category: 'Animation',
      icon: 'MoveRight',
      importPath: '@builder/plugin-gsap/components/GsapSlideIn',
      importName: 'GsapSlideIn',
      importIsDefault: true,
      component: lazy(() => import('./components/GsapSlideIn')),
      allowsChildren: true,
      peerDependency: { name: 'gsap', version: '^3.12.0' },
      keywords: ['gsap', 'animation', 'slide', 'entrance', 'direction'],
      props: {
        direction: {
          type: 'enum',
          control: 'button',
          label: 'Direction',
          default: 'left',
          options: ['left', 'right', 'up', 'down'],
        },
        distance: {
          type: 'number',
          control: 'number',
          label: 'Distance (px)',
          default: 60,
          min: 0,
          max: 400,
          step: 10,
        },
        duration: {
          type: 'number',
          control: 'slider',
          label: 'Duration (s)',
          default: 0.7,
          min: 0.1,
          max: 3,
          step: 0.1,
        },
        delay: {
          type: 'number',
          control: 'slider',
          label: 'Delay (s)',
          default: 0,
          min: 0,
          max: 3,
          step: 0.1,
        },
        ease: {
          type: 'enum',
          control: 'select',
          label: 'Easing',
          default: 'power3.out',
          options: ['none', 'power1.out', 'power2.out', 'power3.out', 'back.out(1.7)', 'expo.out'],
        },
      },
    },

    // -------------------------------------------------------------------------
    // GsapScrollTrigger — plays a tween when element scrolls into view
    // -------------------------------------------------------------------------
    {
      name: 'GsapScrollTrigger',
      label: 'Scroll Trigger',
      category: 'Animation',
      icon: 'ArrowDownCircle',
      importPath: '@builder/plugin-gsap/components/GsapScrollTrigger',
      importName: 'GsapScrollTrigger',
      importIsDefault: true,
      component: lazy(() => import('./components/GsapScrollTrigger')),
      allowsChildren: true,
      peerDependency: { name: 'gsap', version: '^3.12.0' },
      keywords: ['gsap', 'animation', 'scroll', 'trigger', 'viewport'],
      props: {
        animation: {
          type: 'enum',
          control: 'select',
          label: 'Animation type',
          default: 'fadeIn',
          options: ['fadeIn', 'slideUp', 'slideLeft', 'slideRight', 'scaleUp'],
        },
        duration: {
          type: 'number',
          control: 'slider',
          label: 'Duration (s)',
          default: 0.8,
          min: 0.1,
          max: 3,
          step: 0.1,
        },
        start: {
          type: 'string',
          control: 'text',
          label: 'Trigger start (GSAP syntax)',
          default: 'top 80%',
        },
        scrub: {
          type: 'boolean',
          control: 'toggle',
          label: 'Scrub (tie to scroll)',
          default: false,
        },
        markers: {
          type: 'boolean',
          control: 'toggle',
          label: 'Debug markers',
          default: false,
        },
      },
    },

    // -------------------------------------------------------------------------
    // GsapStagger — staggers entrance animations across direct children
    // -------------------------------------------------------------------------
    {
      name: 'GsapStagger',
      label: 'Stagger',
      category: 'Animation',
      icon: 'Layers',
      importPath: '@builder/plugin-gsap/components/GsapStagger',
      importName: 'GsapStagger',
      importIsDefault: true,
      component: lazy(() => import('./components/GsapStagger')),
      allowsChildren: true,
      peerDependency: { name: 'gsap', version: '^3.12.0' },
      keywords: ['gsap', 'animation', 'stagger', 'sequence', 'list'],
      props: {
        staggerAmount: {
          type: 'number',
          control: 'slider',
          label: 'Stagger gap (s)',
          default: 0.1,
          min: 0.02,
          max: 1,
          step: 0.02,
        },
        duration: {
          type: 'number',
          control: 'slider',
          label: 'Duration (s)',
          default: 0.5,
          min: 0.1,
          max: 3,
          step: 0.1,
        },
        animation: {
          type: 'enum',
          control: 'select',
          label: 'Animation type',
          default: 'fadeIn',
          options: ['fadeIn', 'slideUp', 'slideLeft', 'scaleUp'],
        },
        ease: {
          type: 'enum',
          control: 'select',
          label: 'Easing',
          default: 'power2.out',
          options: ['none', 'power1.out', 'power2.out', 'power3.out', 'back.out(1.7)'],
        },
      },
    },
  ],
}

export default plugin
