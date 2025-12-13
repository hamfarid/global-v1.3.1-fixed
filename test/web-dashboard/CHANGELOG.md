# Changelog

All notable changes to the Ultimate Security Testing Dashboard will be documented in this file.

## [2.0.0] - 2025-12-08

### 🎉 Major Release - Complete Frontend Overhaul

### Added

#### New Pages
- **Monitoring Page** (`/monitoring`) - Real-time system monitoring with CPU, Memory, Network metrics
- **Comparison Page** (`/comparison`) - Side-by-side report comparison with visual analytics
- **Tests Page** (`/tests`) - Comprehensive test management with category filtering
- **Help Page** (`/help`) - Documentation center with FAQs and keyboard shortcuts

#### New Components
- **ExportDialog** - Modal for exporting reports in multiple formats (PDF, CSV, Excel, JSON)
- **LoadingOverlay** - Reusable loading overlay component
- **ChartWrapper** - Generic Chart.js wrapper component

#### New Services
- **exportService.js** - Complete export functionality:
  - PDF generation with jsPDF
  - CSV export
  - Excel XML export
  - JSON export

#### New Stores
- **monitoring.js** - Real-time monitoring state management
  - Metrics tracking (CPU, Memory, Network)
  - Log management
  - Auto-refresh functionality
  - Chart data formatting

#### UI Components (22 Total)
- Button, Card (with sub-components), Input, Textarea, Select
- Badge, Progress, Alert, Spinner, Skeleton
- Dialog, Tooltip, Tabs (with sub-components)
- Toast, Toaster, ScrollArea, Separator, Switch, Label
- LoadingOverlay

### Enhanced

#### Reports Page
- Integrated ExportDialog for better export experience
- Improved report filtering and search
- Better visual feedback

#### Dashboard
- Updated navigation with all new pages
- Improved component organization
- Better state management

#### Settings Page
- Theme persistence
- Settings export/import
- Better UI organization

### Changed

#### Architecture
- Migrated to TailwindCSS v4 with PostCSS
- Integrated shadcn-vue components
- Improved component structure
- Better separation of concerns

#### Styling
- Complete redesign with TailwindCSS
- Custom CSS variables for theming
- RTL Arabic support
- Dark mode improvements

#### State Management
- Added Pinia stores for all major features
- Better state organization
- Improved reactivity

### Technical

#### Dependencies Added
- `jspdf` ^2.x - PDF generation
- `jspdf-autotable` ^3.x - PDF table support
- `@tailwindcss/postcss` ^4.x - PostCSS plugin
- `@tailwindcss/forms` ^0.5.x - Form styling
- `@tailwindcss/typography` ^0.5.x - Typography plugin
- `radix-vue` ^1.x - Accessible primitives
- `lucide-vue-next` ^0.x - Icon library
- `@vueuse/core` ^10.x - Vue utilities
- `class-variance-authority` ^0.7.x - Component variants
- `clsx` ^2.x - Class utilities
- `tailwind-merge` ^2.x - Tailwind merge

#### Build System
- Updated Vite configuration
- Improved PostCSS setup
- Better development experience

### Documentation

- Created comprehensive README.md
- Updated MODULE_MAP.md with all new components
- Added inline documentation
- Created CHANGELOG.md

### Testing

- Added unit tests for stores
- Added component tests
- Improved test coverage

---

## [1.0.0] - Previous Version

### Initial Release
- Basic dashboard functionality
- Security testing features
- Report generation
- Backend API integration

---

## Version History

- **v2.0.0** - Complete frontend overhaul with modern UI/UX
- **v1.0.0** - Initial release

---

## Migration Guide

### From v1.0 to v2.0

1. **Update Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   - Ensure `VITE_API_URL` is set in `.env`

3. **Component Updates**
   - Old components have been replaced with new shadcn-vue components
   - Update imports if using custom components

4. **Styling**
   - TailwindCSS classes are now used throughout
   - Custom CSS has been moved to `globals.css`

---

*For detailed migration instructions, see the [Documentation](docs/MODULE_MAP.md)*

