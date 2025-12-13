import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardContent from '@/components/ui/CardContent.vue'

describe('Card Components', () => {
  describe('Card', () => {
    it('renders correctly with default variant', () => {
      const wrapper = mount(Card, {
        slots: {
          default: 'Card content'
        }
      })
      
      expect(wrapper.text()).toBe('Card content')
      expect(wrapper.classes()).toContain('rounded-lg')
    })

    it('renders glass variant', () => {
      const wrapper = mount(Card, {
        props: { variant: 'glass' },
        slots: { default: 'Content' }
      })
      
      expect(wrapper.classes()).toContain('glass')
    })

    it('renders gradient variant', () => {
      const wrapper = mount(Card, {
        props: { variant: 'gradient' },
        slots: { default: 'Content' }
      })
      
      expect(wrapper.classes()).toContain('bg-gradient-to-br')
    })

    it('applies hover effect when hover prop is true', () => {
      const wrapper = mount(Card, {
        props: { hover: true },
        slots: { default: 'Content' }
      })
      
      expect(wrapper.classes()).toContain('hover:shadow-lg')
    })
  })

  describe('CardHeader', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardHeader, {
        slots: {
          default: 'Header content'
        }
      })
      
      expect(wrapper.text()).toBe('Header content')
      expect(wrapper.classes()).toContain('p-6')
    })
  })

  describe('CardTitle', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardTitle, {
        slots: {
          default: 'Title text'
        }
      })
      
      expect(wrapper.text()).toBe('Title text')
      expect(wrapper.element.tagName).toBe('H3')
    })
  })

  describe('CardContent', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardContent, {
        slots: {
          default: 'Content'
        }
      })
      
      expect(wrapper.text()).toBe('Content')
      expect(wrapper.classes()).toContain('p-6')
    })
  })
})

