// Application State
let appState = {
    currentProject: {
        name: 'Permit Module - Building Permits',
        permitTypes: [],
        workflows: [],
        fees: [],
        inspections: [],
        customFields: [],
        automations: []
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeFormHandlers();
    loadMockData();
});

// Navigation
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.getAttribute('data-section');
            navigateToSection(sectionId);
        });
    });
}

function navigateToSection(sectionId) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

    // Show corresponding section
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${sectionId}-section`).classList.add('active');
}

// Form Handlers
function initializeFormHandlers() {
    // Character counter for fee name
    const feeNameInput = document.getElementById('feeName');
    if (feeNameInput) {
        feeNameInput.addEventListener('input', (e) => {
            const count = e.target.value.length;
            document.getElementById('feeNameCount').textContent = count;

            if (count > 45) {
                document.getElementById('feeNameCount').style.color = 'var(--danger-color)';
            } else {
                document.getElementById('feeNameCount').style.color = 'var(--text-secondary)';
            }
        });
    }

    // Update project name when permit type name changes
    const permitTypeNameInput = document.getElementById('permitTypeName');
    if (permitTypeNameInput) {
        permitTypeNameInput.addEventListener('input', (e) => {
            const permitTypeName = e.target.value.trim();
            if (permitTypeName) {
                updateProjectName(permitTypeName);
            } else {
                updateProjectName('[Process Name]');
            }
        });
    }

    // Auto-save functionality (simulated)
    const formControls = document.querySelectorAll('.form-control');
    formControls.forEach(control => {
        control.addEventListener('blur', () => {
            // Simulate auto-save
            console.log('Auto-saving form data...');
        });
    });
}

// Update project name in header
function updateProjectName(processName) {
    const projectNameElement = document.getElementById('projectName');
    projectNameElement.textContent = `Permit Module - ${processName}`;
    appState.currentProject.name = `Permit Module - ${processName}`;
}

// Mock Data
function loadMockData() {
    appState.currentProject.permitTypes = [
        {
            id: 1,
            name: 'Building Permit',
            namingScheme: 'BP-MMDDYY-####',
            defaultStatus: 'submitted',
            daysExpiration: 365
        }
    ];

    appState.currentProject.workflows = [
        { id: 1, type: 'Step', name: 'Initial Review', priority: 1, displayOrder: 1, allowRedo: true },
        { id: 2, type: 'Action', name: 'Submit Application', priority: 2, displayOrder: 2, allowRedo: false }
    ];

    appState.currentProject.fees = [
        { id: 1, name: 'Base Application Fee', amount: 150.00, type: 'base' },
        { id: 2, name: 'Plan Review Fee', amount: 250.00, type: 'additional' }
    ];

    appState.currentProject.inspections = [
        { id: 1, name: 'Foundation Inspection', cycle: 'one-time' },
        { id: 2, name: 'Framing Inspection', cycle: 'one-time' },
        { id: 3, name: 'Final Inspection', cycle: 'one-time' }
    ];
}

// Action Handlers
function addPermitType() {
    alert('Add Permit Type dialog would open here');
}

function addWorkflowStep() {
    const tableBody = document.getElementById('workflowTableBody');
    const newRow = tableBody.insertRow();

    newRow.innerHTML = `
        <td><input type="text" class="form-control" placeholder="Step/Action"></td>
        <td><input type="text" class="form-control" placeholder="Name"></td>
        <td><input type="number" class="form-control" placeholder="Priority"></td>
        <td><input type="number" class="form-control" placeholder="Order"></td>
        <td>
            <select class="form-control">
                <option>Select Type</option>
                <option>Review</option>
                <option>Approval</option>
                <option>Submission</option>
            </select>
        </td>
        <td><input type="checkbox"></td>
        <td>
            <button class="btn-icon" onclick="saveRow(this)">💾</button>
            <button class="btn-icon" onclick="deleteRow(this)">🗑️</button>
        </td>
    `;
}

function addFee() {
    alert('Add Fee dialog would open here');
}

function addInspection() {
    alert('Add Inspection dialog would open here');
}

function addSubmittal() {
    const tableBody = document.getElementById('submittalsTableBody');
    const newRow = tableBody.insertRow();

    newRow.innerHTML = `
        <td><input type="text" class="form-control" placeholder="Review Item Name"></td>
        <td>
            <select class="form-control">
                <option>Select Type</option>
                <option>Technical Review</option>
                <option>Legal Review</option>
                <option>Financial Review</option>
                <option>Environmental Review</option>
            </select>
        </td>
        <td><input type="number" class="form-control" placeholder="Days"></td>
        <td><input type="text" class="form-control" placeholder="Reviewer Role"></td>
        <td>
            <button class="btn-icon" onclick="saveRow(this)">💾</button>
            <button class="btn-icon" onclick="deleteRow(this)">🗑️</button>
        </td>
    `;
}

function addDocument() {
    alert('Add Document dialog would open here. You can configure document name, requirements, formats, and file size limits.');
}

function addCustomField() {
    const tableBody = document.getElementById('customFieldsTableBody');
    const newRow = tableBody.insertRow();

    newRow.innerHTML = `
        <td>
            <select class="form-control">
                <option>Tab 1</option>
                <option>Tab 2</option>
                <option>Tab 3</option>
                <option>Tab 4</option>
                <option>Tab 5</option>
                <option>Tab 6</option>
            </select>
        </td>
        <td><input type="text" class="form-control" placeholder="Field Name"></td>
        <td>
            <select class="form-control">
                <option>Text</option>
                <option>Number</option>
                <option>Date</option>
                <option>Dropdown</option>
                <option>Checkbox</option>
                <option>Text Area</option>
            </select>
        </td>
        <td>
            <select class="form-control">
                <option>No</option>
                <option>Yes</option>
            </select>
        </td>
        <td>
            <button class="btn-icon" onclick="saveRow(this)">💾</button>
            <button class="btn-icon" onclick="deleteRow(this)">🗑️</button>
        </td>
    `;
}

function addAutomation() {
    alert('Add Automation dialog would open here. You can configure trigger events, conditions, and actions.');
}

function addBond() {
    const tableBody = document.getElementById('bondsTableBody');
    const newRow = tableBody.insertRow();

    newRow.innerHTML = `
        <td><input type="text" class="form-control" placeholder="Bond Name"></td>
        <td>
            <select class="form-control">
                <option>Performance Bond</option>
                <option>Payment Bond</option>
                <option>Maintenance Bond</option>
                <option>Bid Bond</option>
            </select>
        </td>
        <td><input type="text" class="form-control" placeholder="$0.00"></td>
        <td><input type="number" class="form-control" placeholder="Days"></td>
        <td><input type="text" class="form-control" placeholder="Required For"></td>
        <td>
            <button class="btn-icon" onclick="saveRow(this)">💾</button>
            <button class="btn-icon" onclick="deleteRow(this)">🗑️</button>
        </td>
    `;
}

function editRow(button) {
    alert('Edit functionality would be implemented here');
}

function deleteRow(button) {
    if (confirm('Are you sure you want to delete this row?')) {
        const row = button.closest('tr');
        row.remove();
    }
}

function saveRow(button) {
    alert('Row saved!');
    const row = button.closest('tr');
    // Convert inputs to text
    Array.from(row.querySelectorAll('input[type="text"], input[type="number"], select')).forEach(input => {
        const td = input.parentElement;
        const value = input.value || input.options?.[input.selectedIndex]?.text;
        td.innerHTML = value;
    });

    // Update action buttons
    const actionsCell = row.querySelector('td:last-child');
    actionsCell.innerHTML = `
        <button class="btn-icon" onclick="editRow(this)">✏️</button>
        <button class="btn-icon" onclick="deleteRow(this)">🗑️</button>
    `;
}

function saveDraft() {
    // Simulate save
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
    `;
    notification.textContent = '✓ Draft saved successfully';
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function exportData() {
    // Show export options dialog
    const exportOptions = `
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000;" onclick="this.remove()">
            <div style="background: white; padding: 2rem; border-radius: 12px; max-width: 400px; width: 90%;" onclick="event.stopPropagation()">
                <h3 style="margin-bottom: 1rem;">Export Configuration</h3>
                <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Choose your export format:</p>
                <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                    <button class="btn btn-primary" onclick="doExport('excel')">Export to Excel</button>
                    <button class="btn btn-primary" onclick="doExport('json')">Export to JSON</button>
                    <button class="btn btn-primary" onclick="doExport('xml')">Export to XML</button>
                    <button class="btn btn-secondary" onclick="this.closest('div').parentElement.remove()">Cancel</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', exportOptions);
}

function doExport(format) {
    // Close dialog
    document.querySelector('[style*="rgba(0,0,0,0.5)"]').remove();

    // Create export data
    const exportData = {
        project: appState.currentProject.name,
        exportDate: new Date().toISOString(),
        permitTypes: appState.currentProject.permitTypes,
        workflows: appState.currentProject.workflows,
        fees: appState.currentProject.fees,
        inspections: appState.currentProject.inspections
    };

    let content, filename, mimeType;

    switch(format) {
        case 'json':
            content = JSON.stringify(exportData, null, 2);
            filename = 'permit-module-config.json';
            mimeType = 'application/json';
            break;
        case 'xml':
            content = convertToXML(exportData);
            filename = 'permit-module-config.xml';
            mimeType = 'application/xml';
            break;
        case 'excel':
            alert('Excel export would generate an .xlsx file matching the original format');
            return;
    }

    // Download file
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    // Show success message
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
    `;
    notification.textContent = `✓ Exported to ${format.toUpperCase()}`;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function convertToXML(data) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<PermitModuleConfiguration>\n';
    xml += `  <Project>${data.project}</Project>\n`;
    xml += `  <ExportDate>${data.exportDate}</ExportDate>\n`;

    xml += '  <PermitTypes>\n';
    data.permitTypes.forEach(pt => {
        xml += '    <PermitType>\n';
        xml += `      <Name>${pt.name}</Name>\n`;
        xml += `      <NamingScheme>${pt.namingScheme}</NamingScheme>\n`;
        xml += `      <DefaultStatus>${pt.defaultStatus}</DefaultStatus>\n`;
        xml += `      <DaysExpiration>${pt.daysExpiration}</DaysExpiration>\n`;
        xml += '    </PermitType>\n';
    });
    xml += '  </PermitTypes>\n';

    xml += '  <Workflows>\n';
    data.workflows.forEach(wf => {
        xml += '    <Workflow>\n';
        xml += `      <Type>${wf.type}</Type>\n`;
        xml += `      <Name>${wf.name}</Name>\n`;
        xml += `      <Priority>${wf.priority}</Priority>\n`;
        xml += `      <DisplayOrder>${wf.displayOrder}</DisplayOrder>\n`;
        xml += `      <AllowRedo>${wf.allowRedo}</AllowRedo>\n`;
        xml += '    </Workflow>\n';
    });
    xml += '  </Workflows>\n';

    xml += '  <Fees>\n';
    data.fees.forEach(fee => {
        xml += '    <Fee>\n';
        xml += `      <Name>${fee.name}</Name>\n`;
        xml += `      <Amount>${fee.amount}</Amount>\n`;
        xml += `      <Type>${fee.type}</Type>\n`;
        xml += '    </Fee>\n';
    });
    xml += '  </Fees>\n';

    xml += '  <Inspections>\n';
    data.inspections.forEach(insp => {
        xml += '    <Inspection>\n';
        xml += `      <Name>${insp.name}</Name>\n`;
        xml += `      <Cycle>${insp.cycle}</Cycle>\n`;
        xml += '    </Inspection>\n';
    });
    xml += '  </Inspections>\n';

    xml += '</PermitModuleConfiguration>';

    return xml;
}
