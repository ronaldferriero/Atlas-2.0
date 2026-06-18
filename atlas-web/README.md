# Atlas 2.0 - Web Application Prototype

A web-based replacement for the Excel permit module configuration system.

## Features

This prototype demonstrates:

- **Dashboard/Overview** - Project statistics and recent activity
- **Type & Workclass** - Configure permit types with validation
- **Workflow Configuration** - Define workflow steps and actions with editable table
- **Fee Management** - Configure fees with character limits and validation
- **Inspections** - Set up recurring and one-time inspections
- **Navigation** - Easy sidebar navigation with completion tracking
- **Progress Tracking** - Visual progress indicator
- **Auto-save** - Automatic draft saving
- **Export Functionality** - Export to JSON, XML, or Excel formats

## How to Run

### Option 1: Open Directly in Browser (Easiest)

1. Navigate to the `atlas-web` folder
2. Double-click `index.html`
3. The application will open in your default browser

### Option 2: Using a Local Server (Recommended for Development)

If you have Python installed:

```bash
cd atlas-web
python3 -m http.server 8000
```

Then open: http://localhost:8000

If you have Node.js installed:

```bash
cd atlas-web
npx serve
```

## Prototype Features Demonstrated

### Navigation
- Click on any section in the sidebar to navigate
- Active section is highlighted
- Completion badges show progress per section

### Type & Workclass
- Form with validation
- Character limits
- Dropdown selections
- Help text

### Workflow
- Editable table
- Add new rows
- Edit and delete existing rows
- Inline editing

### Fees
- Character counter (0/50 limit)
- Currency input with $ prefix
- Configured fees list
- Add/edit/delete capabilities

### Inspections
- Card-based layout
- Grid display of configured inspections
- Add/edit/delete functions

### Export
- Click "Export" button in header
- Choose format (Excel, JSON, XML)
- Downloads configuration file
- JSON and XML exports are functional
- Excel export shows concept (would need backend)

## Current Limitations (Prototype)

This is a **frontend prototype** to demonstrate the UI/UX. It does not include:

- Backend API (no database)
- User authentication
- Real data persistence (data is stored in browser memory only)
- Excel import functionality
- Full validation logic
- All 27 sheets (only key modules implemented)

## Next Steps for Full Application

To build the complete production application:

1. **Backend Development**
   - Node.js + Express API
   - PostgreSQL database
   - Prisma ORM
   - Excel import/export with ExcelJS

2. **Frontend Enhancement**
   - React + TypeScript conversion
   - Form validation with Zod
   - State management with Zustand
   - API integration

3. **Remaining Modules**
   - Item Review Submittals
   - Required Documents
   - Contacts Per Workclass
   - Contractor Validation
   - Document Generation
   - Accounting
   - Custom Field Tables
   - ComboBox Templates
   - Bonds
   - CSS Online
   - All CONFIG sheets

4. **Features to Add**
   - User authentication
   - Real-time collaboration
   - Version history
   - Template management
   - Bulk import/export
   - Search and filtering
   - Audit logs

## File Structure

```
atlas-web/
├── index.html      # Main HTML structure
├── styles.css      # All styling
├── app.js          # Application logic
└── README.md       # This file
```

## Browser Support

Works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## Questions?

Review the ARCHITECTURE.md and ANALYSIS.md files in the parent directory for detailed technical specifications and implementation plans.
