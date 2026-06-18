# Atlas 2.0 - Permit Module Analysis

## Overview
This document analyzes the existing Excel-based permit module configuration system to design a web-based replacement.

## Excel Structure Analysis

### Main Data Collection Sheets

1. **Table of Contents** - Navigation and overview
2. **Type & Workclass** - Define permit types and work classifications
   - Headers: Permit Type Name, Naming Scheme, Default Status, Default Online Status, Days Until Expiration, etc.
   
3. **Item Review Submittals** - Configure review items for submissions
   
4. **Required Submittal Docs** - Define required documentation for submissions
   
5. **Contacts Per Workclass** - Contact configuration per work classification
   
6. **Contractor Validation** - Contractor validation rules
   
7. **Inspections** - Inspection configuration
   - Headers: Recurring Inspection Name, Description, Recurrence Cycle
   
8. **Document Generation** - Document template configuration
   
9. **Workflow** - Workflow steps and actions
   - Headers: Step/Action, Name, Priority, Display Order, Type, Allow Redo, Auto Fill, Template Name, CSS Visibility, etc.
   
10. **Fees** - Fee configuration
    - Headers: Fee Name, Fee Amount, Fee Operation, Fee Input, Fee Conditions, Type of Fee, Fee Template Name, Fee Schedule Name, Work Class Name
    - Character limits tracked (0/50)
    
11. **Accounting** - Accounting configuration (300 rows)
    
12. **Adjustable Fees** - Large fee configuration (6013 rows)
    
13. **Custom Fields** - Custom field definitions
    - Custom Field Tab configuration (Tab 1-6+)
    
14. **ComboBox Templates** - Dropdown/combo box templates (4414 rows)
    
15. **Custom Field Tables** - Custom field table definitions (375 rows)
    
16. **Automations** - Automation rules and configurations
    
17. **Bonds** - Bond configuration
    
18. **CSS Online** - Customer Self-Service online portal configuration
    
19. **Permitting Index** - Large index of permitting data (726 rows)

### Configuration/Reference Sheets (CONFIG-*)
These appear to be lookup tables or reference data:
- **CONFIG-Automation** - Automation configuration lookup
- **CONFIG-CFTBLS** - Custom Field Tables lookup (500 rows)
- **CONFIG-Fees** - Fee configuration lookup (550 rows)
- **CONFIG-ComboBox** - ComboBox templates lookup (725 rows)
- **CONFIG-CustomFields** - Custom Fields lookup (1050 rows)
- **CONFIG-Type&Workclass** - Type & Workclass lookup
- **CONFIG-Workflow** - Workflow configuration lookup (500 rows)

### Deprecated Sheets
- ToBeDeletedGeo Query
- ToBeDeletedGeo Rules

## Key Observations

1. **Complex Data Model**: Multiple interconnected sheets with relationships (e.g., Fees → Fee Templates → Work Classes)

2. **Large Scale**: Some sheets have thousands of rows (Adjustable Fees: 6013, ComboBox: 4414, Permitting Index: 726)

3. **Validation & Rules**: Excel has built-in data validation that needs to be replicated

4. **Character Limits**: Tracked on Fee sheet (0/50 format)

5. **Navigation**: "Previous Page" and "Next Page" navigation pattern, "Return to Table of Contents"

6. **Help System**: "Need Help?" links for contextual assistance

7. **Template-Based**: Many references to "Template Name" suggesting reusable configurations

8. **Multi-Level Configuration**: Both main sheets and CONFIG sheets suggest a two-tier system (data entry + reference data)

## Web Platform Requirements

### Core Functionality
- Multi-page form wizard matching Excel sheet flow
- Data relationships and dependencies between forms
- Field validation (character limits, required fields, data types)
- Contextual help system
- Template/reference data management

### Data Export
- Export to format suitable for system configuration
- Support for bulk data operations
- Import/export for backup and migration

### User Experience
- Progressive disclosure (matching Excel's tab-based approach)
- Auto-save and draft functionality
- Navigation breadcrumbs
- Form completion progress tracking

### Technical Considerations
- Handle large datasets (6000+ rows)
- Relationship management between entities
- Role-based access (if multiple users)
- Audit trail for changes
