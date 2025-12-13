# Contributing to Ultimate Security Testing Dashboard

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

---

## 🤝 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect different viewpoints and experiences

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git
- Code editor (VS Code recommended)

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/web-dashboard.git
   cd web-dashboard/frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## 📝 Development Process

### 1. Make Changes

- Follow the existing code style
- Write clear, self-documenting code
- Add comments for complex logic
- Update documentation as needed

### 2. Test Your Changes

```bash
# Run tests
npm run test

# Check linting
npm run lint

# Format code
npm run format
```

### 3. Commit Changes

Use conventional commit messages:

```
feat: Add new export feature
fix: Fix error handling in API service
refactor: Improve component structure
docs: Update README
style: Format code
test: Add unit tests
chore: Update dependencies
```

### 4. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

---

## 🎨 Code Style

### Vue Components

- Use Composition API with `<script setup>`
- Use TypeScript when possible
- Follow component structure:
  1. Imports
  2. Props/Emits
  3. State
  4. Computed
  5. Methods
  6. Lifecycle hooks

### Naming Conventions

- **Components:** PascalCase (`Button.vue`)
- **Files:** kebab-case (`use-keyboard.js`)
- **Variables:** camelCase (`userName`)
- **Constants:** UPPER_SNAKE_CASE (`API_URL`)

### Styling

- Use TailwindCSS utility classes
- Prefer utility classes over custom CSS
- Use scoped styles when needed
- Follow mobile-first approach

---

## 🧪 Testing

### Writing Tests

- Write tests for new features
- Maintain or improve test coverage
- Test edge cases
- Use descriptive test names

### Test Structure

```javascript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Component from '@/components/ui/Button.vue'

describe('Button', () => {
  it('should render correctly', () => {
    const wrapper = mount(Component)
    expect(wrapper.exists()).toBe(true)
  })
})
```

---

## 📚 Documentation

### Code Documentation

- Add JSDoc comments for functions
- Document complex logic
- Update README for new features
- Keep MODULE_MAP.md updated

### Example

```javascript
/**
 * Formats a date to Arabic locale
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  // implementation
}
```

---

## 🐛 Reporting Bugs

### Before Reporting

1. Check existing issues
2. Verify it's a bug, not a feature request
3. Try to reproduce the issue
4. Check browser console for errors

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Screenshots**
If applicable

**Environment**
- Browser: [e.g., Chrome 120]
- OS: [e.g., Windows 11]
- Version: [e.g., 2.0.0]
```

---

## 💡 Feature Requests

### Before Requesting

1. Check if feature already exists
2. Verify it aligns with project goals
3. Consider implementation complexity

### Feature Request Template

```markdown
**Feature Description**
Clear description of the feature

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other approaches you've thought about
```

---

## 🔍 Pull Request Process

### PR Checklist

- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console errors
- [ ] Build succeeds
- [ ] Linting passes
- [ ] Self-reviewed code

### PR Description

Include:
- What changes were made
- Why changes were needed
- How to test the changes
- Screenshots (if UI changes)
- Related issues

---

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/    # Reusable components
│   ├── pages/         # Page components
│   ├── stores/        # Pinia stores
│   ├── services/      # API services
│   ├── composables/   # Vue composables
│   ├── router/        # Vue Router
│   └── utils/         # Utilities
├── tests/             # Test files
└── docs/              # Documentation
```

---

## 📋 Areas for Contribution

### High Priority

- [ ] Additional test coverage
- [ ] Performance optimizations
- [ ] Accessibility improvements
- [ ] Internationalization (i18n)
- [ ] PWA features

### Medium Priority

- [ ] New security tests
- [ ] Enhanced reporting
- [ ] Better error messages
- [ ] UI/UX improvements
- [ ] Documentation updates

### Low Priority

- [ ] Code refactoring
- [ ] Dependency updates
- [ ] Code cleanup
- [ ] Style improvements

---

## 🎯 Contribution Guidelines

### Do's

✅ Follow existing code style  
✅ Write meaningful commit messages  
✅ Add tests for new features  
✅ Update documentation  
✅ Keep PRs focused and small  
✅ Respond to feedback promptly  

### Don'ts

❌ Don't commit directly to main  
❌ Don't ignore linting errors  
❌ Don't skip tests  
❌ Don't break existing functionality  
❌ Don't submit incomplete work  

---

## 📞 Getting Help

- **Documentation:** Check [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md)
- **Issues:** Open an issue on GitHub
- **Questions:** Ask in discussions
- **Help Page:** Check `/help` in the app

---

## 🏆 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Credited in release notes
- Appreciated in the community

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

**Thank you for contributing!** 🎉

*Last Updated: December 8, 2025*

