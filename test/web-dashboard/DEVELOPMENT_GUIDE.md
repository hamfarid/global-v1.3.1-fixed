# Development Guide - Ultimate Security Testing Dashboard v2.0

Complete guide for developers working on the project.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)
- Backend server running (optional for development)

### Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd web-dashboard/frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable components
│   │   ├── ui/           # Base UI components (shadcn-vue)
│   │   ├── dashboard/    # Dashboard-specific components
│   │   └── charts/       # Chart components
│   ├── pages/            # Page components
│   ├── stores/           # Pinia stores
│   ├── services/         # API and external services
│   ├── composables/      # Vue composables
│   ├── router/           # Vue Router configuration
│   ├── lib/              # Utility functions
│   ├── utils/            # Helper utilities
│   └── assets/           # Static assets
├── tests/                # Test files
├── public/               # Public assets
└── docs/                 # Documentation
```

---

## 🛠️ Development Workflow

### Component Development

1. **Create Component**
   ```bash
   # Create new component in appropriate directory
   touch src/components/ui/NewComponent.vue
   ```

2. **Component Structure**
   ```vue
   <script setup>
   // Imports
   import { ref, computed } from 'vue'
   
   // Props
   const props = defineProps({
     // props here
   })
   
   // Emits
   const emit = defineEmits(['event'])
   
   // State
   const state = ref(null)
   
   // Computed
   const computedValue = computed(() => {
     // computation
   })
   
   // Methods
   function handleAction() {
     // action
   }
   </script>
   
   <template>
     <!-- Template -->
   </template>
   
   <style scoped>
   /* Styles */
   </style>
   ```

3. **Export Component**
   ```javascript
   // Add to src/components/ui/index.js
   export { default as NewComponent } from './NewComponent.vue'
   ```

### Store Development

1. **Create Store**
   ```bash
   touch src/stores/newStore.js
   ```

2. **Store Structure**
   ```javascript
   import { defineStore } from 'pinia'
   import { ref, computed } from 'vue'
   
   export const useNewStore = defineStore('newStore', () => {
     // State
     const state = ref(null)
     
     // Getters
     const getter = computed(() => state.value)
     
     // Actions
     function action() {
       // action
     }
     
     return { state, getter, action }
   })
   ```

### Page Development

1. **Create Page**
   ```bash
   touch src/pages/NewPage.vue
   ```

2. **Add Route**
   ```javascript
   // In src/router/index.js
   const NewPage = () => import('@/pages/NewPage.vue')
   
   {
     path: '/new-page',
     name: 'NewPage',
     component: NewPage,
     meta: {
       title: 'New Page'
     }
   }
   ```

---

## 🎨 Styling Guidelines

### TailwindCSS

- Use utility classes for styling
- Follow mobile-first approach
- Use custom CSS variables for theming
- Maintain consistent spacing (4px base unit)

### Component Styling

```vue
<template>
  <div class="p-4 rounded-lg border bg-card">
    <!-- Use TailwindCSS classes -->
  </div>
</template>
```

### Custom Styles

```vue
<style scoped>
/* Use scoped styles for component-specific styling */
.custom-class {
  /* Custom CSS */
}
</style>
```

---

## 📝 Code Standards

### Naming Conventions

- **Components:** PascalCase (`Button.vue`, `StatsCard.vue`)
- **Files:** kebab-case (`use-keyboard.js`, `api-service.js`)
- **Variables:** camelCase (`userName`, `isLoading`)
- **Constants:** UPPER_SNAKE_CASE (`API_URL`, `MAX_RETRIES`)

### Vue 3 Composition API

- Use `<script setup>` syntax
- Use `ref()` for reactive primitives
- Use `reactive()` for objects
- Use `computed()` for derived state
- Use `watch()` for side effects

### TypeScript (Optional)

```typescript
// If using TypeScript
interface Props {
  title: string
  count?: number
}

const props = defineProps<Props>()
```

---

## 🧪 Testing

### Unit Tests

```bash
# Run tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Test Structure

```javascript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Component from '@/components/ui/Button.vue'

describe('Button', () => {
  it('renders correctly', () => {
    const wrapper = mount(Component, {
      props: { label: 'Click me' }
    })
    expect(wrapper.text()).toContain('Click me')
  })
})
```

---

## 🔧 Development Tools

### VS Code Extensions

Recommended extensions:
- Vue Language Features (Volar)
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- GitLens

### VS Code Settings

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.experimental.classRegex": [
    ["cn\\(([^)]*)\\)", "(?:'|\"|`)([^\"'`]*)(?:'|\"|`)"]
  ]
}
```

---

## 🐛 Debugging

### Browser DevTools

- Vue DevTools extension
- React DevTools (if needed)
- Network tab for API calls
- Console for errors

### Debugging Tips

1. **Component State**
   ```javascript
   // Use Vue DevTools
   // Or console.log in component
   console.log('State:', state.value)
   ```

2. **API Calls**
   ```javascript
   // Check Network tab
   // Or add logging in api.js
   console.log('API Request:', config)
   ```

3. **Store State**
   ```javascript
   // Use Pinia DevTools
   // Or access store directly
   const store = useTestStore()
   console.log('Store:', store.$state)
   ```

---

## 📦 Building

### Development Build

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Build Analysis

```bash
npm run build:analyze
```

---

## 🔍 Code Quality

### Linting

```bash
npm run lint
```

### Formatting

```bash
npm run format
```

### Type Checking (if using TypeScript)

```bash
npm run type-check
```

---

## 🚢 Deployment

### Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Linting passes
- [ ] Build succeeds
- [ ] Environment variables set
- [ ] Documentation updated
- [ ] Version bumped

### Deployment Steps

1. Update version in `package.json`
2. Build for production: `npm run build`
3. Test production build: `npm run preview`
4. Deploy `dist/` folder
5. Verify deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

---

## 📚 Resources

### Documentation
- [Vue.js 3 Docs](https://vuejs.org/)
- [Vue Router Docs](https://router.vuejs.org/)
- [Pinia Docs](https://pinia.vuejs.org/)
- [TailwindCSS Docs](https://tailwindcss.com/)
- [shadcn/ui Docs](https://ui.shadcn.com/)

### Internal Documentation
- [README.md](README.md)
- [MODULE_MAP.md](docs/MODULE_MAP.md)
- [QUICK_START.md](QUICK_START.md)

---

## 🤝 Contributing

### Branch Naming

- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `refactor/component-name` - Refactoring
- `docs/documentation-name` - Documentation

### Commit Messages

```
feat: Add new export feature
fix: Fix error handling in API service
refactor: Improve component structure
docs: Update README
```

### Pull Request Process

1. Create feature branch
2. Make changes
3. Write/update tests
4. Update documentation
5. Submit PR with description

---

## ❓ FAQ

### Q: How do I add a new page?

A: Create component in `src/pages/`, add route in `src/router/index.js`, and add navigation link in `App.vue`.

### Q: How do I add a new store?

A: Create store in `src/stores/`, export from `src/stores/index.js`, and use in components.

### Q: How do I add a new UI component?

A: Create component in `src/components/ui/`, export from `src/components/ui/index.js`, and use in pages.

### Q: How do I test API calls?

A: Use mock data in development, or set `VITE_MOCK_API=true` in `.env`.

---

## 🆘 Getting Help

- Check [Help Page](/help) in application
- Review [VERIFICATION_CHECKLIST.md](VERIFICATION_CHECKLIST.md)
- Check browser console for errors
- Review [MODULE_MAP.md](docs/MODULE_MAP.md) for architecture

---

*Last Updated: December 8, 2025*

