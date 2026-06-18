# Atlas 2.0 - Permit Module Configuration Platform

A modern web-based replacement for Excel-based permit module configuration, built for Tyler Technologies EPL (Enterprise Permitting & Licensing).

## Overview

Atlas 2.0 transforms the traditional Excel spreadsheet workflow into an intuitive web application for configuring permit modules. Instead of navigating through 27+ Excel tabs, users can now configure their implementation through a clean, modern interface with real-time validation and progress tracking.

## Features

### Current Implementation
- ✅ **Dashboard/Overview** - Project statistics and activity tracking
- ✅ **Type & Workclass Configuration** - Define permit types, naming schemes, and expiration rules
- ✅ **Workflow Management** - Configure workflow steps and actions
- ✅ **Fee Configuration** - Set up fee structures with validation and character limits
- ✅ **Inspections** - Configure recurring and one-time inspections
- ✅ **Item Review Submittals** - Define review items and submission requirements
- ✅ **Required Documents** - Specify required documentation with format and size constraints
- ✅ **Custom Fields** - Create custom data collection fields across multiple tabs
- ✅ **Automations** - Configure automation rules and triggers
- ✅ **Bonds** - Set up bond requirements and calculations

### Key Capabilities
- 📊 Real-time progress tracking
- 💾 Auto-save functionality
- 📤 Export to JSON, XML, and Excel formats
- ✅ Form validation with character limits
- 🎯 Contextual help and guidance
- 🔄 Dynamic project naming
- 📱 Responsive design

## Quick Start

### Running the Application

**Option 1: Direct Browser Access** (Easiest)
1. Navigate to the `atlas-web` folder
2. Open `index.html` in your web browser

**Option 2: Local Server** (Recommended)

Using Python:
```bash
cd atlas-web
python3 -m http.server 8000
# Open http://localhost:8000
```

Using Node.js:
```bash
cd atlas-web
npx serve
```

## Project Structure

```
Atlas 2.0/
├── atlas-web/              # Web application
│   ├── index.html         # Main application
│   ├── styles.css         # Styling
│   ├── app.js            # Application logic
│   └── README.md         # Detailed docs
├── Atlas/                 # Original Excel files
│   └── EPL - Permit Module 2023 - [Process Name].xlsx
├── ANALYSIS.md           # Excel structure analysis
├── ARCHITECTURE.md       # Technical architecture
└── README.md            # This file
```

## Technology Stack

### Current (Prototype)
- **Frontend**: Pure HTML5, CSS3, JavaScript
- **No build tools required** - runs directly in browser

### Planned (Production)
- **Frontend**: React + TypeScript
- **Backend**: Node.js + Express
- **Database**: PostgreSQL with Prisma ORM
- **UI Framework**: Shadcn/ui + Tailwind CSS

## Module Coverage

### Implemented Modules
- [x] Overview Dashboard
- [x] Type & Workclass
- [x] Item Review Submittals
- [x] Required Documents
- [x] Inspections
- [x] Workflow
- [x] Fees
- [x] Custom Fields
- [x] Automations
- [x] Bonds

### Planned Modules
- [ ] Contacts Per Workclass
- [ ] Contractor Validation
- [ ] Document Generation
- [ ] Accounting
- [ ] Adjustable Fees
- [ ] ComboBox Templates
- [ ] Custom Field Tables
- [ ] CSS Online
- [ ] Permitting Index
- [ ] All CONFIG reference sheets

## Roadmap

### Phase 1: ✅ Prototype (Complete)
- Core UI/UX demonstration
- Key module implementation
- Export functionality

### Phase 2: Backend Development (Planned)
- API development
- Database schema
- Authentication system
- Excel import/export

### Phase 3: Full Feature Set (Planned)
- All 27+ sheet equivalents
- Template management
- Real-time collaboration
- Version control and audit logs

### Phase 4: Production Deployment (Planned)
- Performance optimization
- Security hardening
- User training materials
- Migration tools

## Development

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- For development server: Python 3.x or Node.js

### Local Development
1. Clone the repository
2. Navigate to `atlas-web` folder
3. Open `index.html` or start a local server
4. Start developing!

## Export Formats

Atlas 2.0 supports multiple export formats:

- **JSON** - For API integration and data interchange
- **XML** - For legacy system compatibility
- **Excel** - Maintains original spreadsheet format (planned)

## Browser Support

- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Modern mobile browsers

## Contributing

This is currently a Tyler Technologies internal project. For questions or contributions, please contact the development team.

## Documentation

- `ANALYSIS.md` - Detailed analysis of the original Excel structure
- `ARCHITECTURE.md` - Technical architecture and implementation plan
- `atlas-web/README.md` - Web application specific documentation

## License

Copyright © 2026 Tyler Technologies, Inc.

## Questions & Support

For implementation questions or technical support, please reach out to the project team.

---

**Built with** ❤️ **for Tyler Technologies EPL**
