# Atlas 2.0 - Web Platform Architecture

## Technology Stack Recommendation

### Frontend
- **Framework**: React with TypeScript
- **UI Components**: Shadcn/ui + Tailwind CSS (modern, accessible, customizable)
- **Form Management**: React Hook Form + Zod (validation)
- **State Management**: Zustand or React Query (for server state)
- **Routing**: React Router v6

### Backend
- **Runtime**: Node.js with Express or Fastify
- **Language**: TypeScript
- **Database**: PostgreSQL (relational data with complex relationships)
- **ORM**: Prisma (type-safe, great developer experience)
- **API**: RESTful or GraphQL

### Additional Tools
- **File Export**: ExcelJS or xlsx (for Excel export)
- **PDF Generation**: PDFKit or Puppeteer
- **Authentication**: JWT or session-based
- **Deployment**: Docker containers

## Application Architecture

### High-Level Structure
```
atlas-2.0/
├── frontend/          # React application
├── backend/           # Node.js API
├── shared/            # Shared types and utilities
└── database/          # Database schema and migrations
```

### Data Model (Conceptual)

#### Core Entities
1. **Project/Implementation** - Top-level entity representing one configuration
2. **PermitType** - Type & Workclass data
3. **Workflow** - Steps and actions
4. **Fee** - Fee configurations
5. **Inspection** - Inspection configurations
6. **CustomField** - Custom field definitions
7. **Document** - Document templates
8. **Automation** - Automation rules
9. **Bond** - Bond configurations

#### Reference Data (CONFIG tables)
- **FeeTemplate**
- **WorkflowTemplate**
- **ComboBoxTemplate**
- **CustomFieldTemplate**

### User Interface Design

#### Main Layout
```
┌─────────────────────────────────────────────┐
│ Header: Atlas 2.0 - [Project Name]         │
├─────────────────────────────────────────────┤
│ ┌─────────────┐ ┌───────────────────────┐  │
│ │             │ │                       │  │
│ │  Sidebar    │ │   Main Content Area   │  │
│ │  Navigation │ │                       │  │
│ │             │ │   - Form Fields       │  │
│ │  □ Overview │ │   - Tables            │  │
│ │  □ Type &   │ │   - Help Context      │  │
│ │    Workclass│ │                       │  │
│ │  □ Submittals│ │                      │  │
│ │  □ Inspections│ │                     │  │
│ │  □ Workflow │ │                       │  │
│ │  □ Fees     │ │                       │  │
│ │  □ Custom   │ │                       │  │
│ │    Fields   │ │                       │  │
│ │  □ Automations│ │                     │  │
│ │  ...        │ │                       │  │
│ │             │ │                       │  │
│ │  Progress:  │ │                       │  │
│ │  [████░░] 60%│ │                      │  │
│ └─────────────┘ └───────────────────────┘  │
├─────────────────────────────────────────────┤
│ Footer: Save | Export | Help                │
└─────────────────────────────────────────────┘
```

#### Key Features

1. **Dashboard/Overview**
   - Project metadata
   - Completion status
   - Quick stats
   - Recent activity

2. **Section-Based Forms** (matching Excel sheets)
   - Each major sheet becomes a section
   - Multi-step forms within sections
   - Inline validation
   - Contextual help tooltips/panels

3. **Data Tables** (for large datasets)
   - Sortable, filterable, searchable
   - Inline editing for simple fields
   - Bulk operations (import/export rows)
   - Pagination for large datasets

4. **Template Management**
   - Browse and select from CONFIG templates
   - Create custom templates
   - Preview before applying

5. **Export Functionality**
   - Export to Excel (matching original format)
   - Export to JSON/XML for system configuration
   - Custom export formats
   - Export history/versioning

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Set up project structure (monorepo or separate repos)
- [ ] Initialize frontend (React + TypeScript)
- [ ] Initialize backend (Node.js + Express + Prisma)
- [ ] Set up PostgreSQL database
- [ ] Create base database schema for core entities
- [ ] Build authentication system
- [ ] Create basic layout and navigation

### Phase 2: Core Modules (Week 3-6)
- [ ] **Type & Workclass** module
- [ ] **Workflow** module
- [ ] **Fees** module
- [ ] **Inspections** module
- [ ] **Custom Fields** module

For each module:
- Database schema
- API endpoints
- Frontend forms
- Validation rules
- Unit tests

### Phase 3: Advanced Features (Week 7-9)
- [ ] **Automations** module
- [ ] **Document Generation** module
- [ ] **Bonds** module
- [ ] **CSS Online** configuration
- [ ] **Accounting** module
- [ ] Reference data (CONFIG tables) management

### Phase 4: Integration & Export (Week 10-11)
- [ ] Excel import (migrate existing sheets)
- [ ] Excel export (generate sheets from web data)
- [ ] JSON/XML export for system configuration
- [ ] Data validation across modules
- [ ] Relationship integrity checks

### Phase 5: Polish & Deploy (Week 12)
- [ ] UI/UX refinements
- [ ] Performance optimization
- [ ] Comprehensive testing
- [ ] Documentation
- [ ] Deployment setup
- [ ] User training materials

## Database Schema Preview

### Core Tables (Simplified)
```sql
-- Projects/Implementations
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  process_name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(50) -- draft, in_progress, completed
);

-- Permit Types
CREATE TABLE permit_types (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  name VARCHAR(255) NOT NULL,
  naming_scheme VARCHAR(100),
  default_status VARCHAR(100),
  default_online_status VARCHAR(100),
  days_until_expiration INTEGER,
  days_until_expire_from_last_inspection INTEGER
);

-- Workflows
CREATE TABLE workflows (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  step_action VARCHAR(50),
  name VARCHAR(255),
  priority INTEGER,
  display_order INTEGER,
  type VARCHAR(100),
  allow_redo BOOLEAN,
  auto_fill BOOLEAN,
  no_priority BOOLEAN,
  template_name VARCHAR(255),
  css_visible BOOLEAN,
  css_friendly_name VARCHAR(255),
  comments TEXT
);

-- Fees
CREATE TABLE fees (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  fee_name VARCHAR(50), -- character limit
  fee_amount DECIMAL(10,2),
  fee_operation VARCHAR(50),
  fee_input VARCHAR(100),
  fee_conditions TEXT,
  type_of_fee VARCHAR(100),
  fee_template_name VARCHAR(255),
  fee_schedule_name VARCHAR(255),
  work_class_name VARCHAR(255)
);

-- Custom Fields
CREATE TABLE custom_fields (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  tab_name VARCHAR(255),
  tab_number INTEGER,
  field_name VARCHAR(255),
  field_type VARCHAR(50),
  required BOOLEAN,
  default_value TEXT,
  validation_rules JSON
);

-- Inspections
CREATE TABLE inspections (
  id UUID PRIMARY KEY,
  project_id UUID REFERENCES projects(id),
  recurring_inspection_name VARCHAR(255),
  description TEXT,
  recurrence_cycle VARCHAR(100)
);

-- Reference/Template Tables
CREATE TABLE fee_templates (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  config JSON
);

CREATE TABLE workflow_templates (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  steps JSON
);

-- ... more template tables
```

## API Endpoints (Sample)

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Permit Types
- `GET /api/projects/:projectId/permit-types`
- `POST /api/projects/:projectId/permit-types`
- `GET /api/permit-types/:id`
- `PUT /api/permit-types/:id`
- `DELETE /api/permit-types/:id`

### Workflows, Fees, Inspections, etc. - Similar CRUD patterns

### Export
- `GET /api/projects/:id/export/excel` - Export to Excel
- `GET /api/projects/:id/export/json` - Export to JSON
- `GET /api/projects/:id/export/xml` - Export to XML

### Import
- `POST /api/projects/:id/import/excel` - Import from Excel

## Next Steps

1. **Review and Refine**: Review this architecture with stakeholders
2. **Choose Stack**: Confirm technology choices
3. **Prototype**: Build a quick prototype of 1-2 modules
4. **Iterate**: Refine based on feedback
5. **Build**: Execute phased implementation

## Questions to Address

1. **Users**: How many concurrent users? Single user or multi-user?
2. **Authentication**: What auth system (SSO, custom, none)?
3. **Hosting**: On-premise or cloud? Deployment constraints?
4. **Data Migration**: Need to import existing Excel files?
5. **Integration**: Does it need to integrate with other systems?
6. **Permissions**: Role-based access control needed?
7. **Audit**: Need to track who changed what and when?
