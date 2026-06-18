// Application State
let appState = {
    currentClient: {
        name: '',
        modules: [],  // Will store: {id: 'permits-1', type: 'permit', name: 'Building Permits', icon: '📋', data: {}}
        globalDecisions: {}
    },
    currentProject: {
        name: 'Permit Module - Building Permits',
        permitTypes: [],
        workflows: [],
        fees: [],
        inspections: [],
        customFields: [],
        automations: []
    },
    currentPage: 'landing',
    currentModule: null,
    allClients: []  // Store all clients
};

// Persistence Functions
function saveToLocalStorage() {
    try {
        localStorage.setItem('eplAtlas_appState', JSON.stringify(appState));
        localStorage.setItem('eplAtlas_allClients', JSON.stringify(appState.allClients));
        showSaveIndicator('Saved');
        console.log('State saved to localStorage');
        return true;
    } catch (e) {
        console.error('Error saving to localStorage:', e);
        showSaveIndicator('Save Failed', true);
        return false;
    }
}

function loadFromLocalStorage() {
    try {
        const savedState = localStorage.getItem('eplAtlas_appState');
        const savedClients = localStorage.getItem('eplAtlas_allClients');

        if (savedState) {
            const loaded = JSON.parse(savedState);
            appState = {...appState, ...loaded};
            console.log('State loaded from localStorage');
        }

        if (savedClients) {
            appState.allClients = JSON.parse(savedClients);
            console.log('Clients loaded:', appState.allClients.length);
        }

        return true;
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return false;
    }
}

function showSaveIndicator(message, isError = false) {
    // Remove existing indicator
    const existing = document.getElementById('saveIndicator');
    if (existing) existing.remove();

    // Create new indicator
    const indicator = document.createElement('div');
    indicator.id = 'saveIndicator';
    indicator.textContent = message;
    indicator.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 0.75rem 1.5rem;
        background: ${isError ? '#ef4444' : '#10b981'};
        color: white;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1001;
        font-size: 0.9rem;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(indicator);

    // Remove after 2 seconds
    setTimeout(() => {
        indicator.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => indicator.remove(), 300);
    }, 2000);
}

// Auto-save on data changes
function autoSave() {
    saveToLocalStorage();
}

// Initialize dynamic navigation
function updateDynamicModules() {
    const container = document.getElementById('dynamicModules');
    const clientHomeLink = document.getElementById('clientHomeLink');
    const separator = document.getElementById('modulesSeparator');

    if (!container) return;

    // Update client home link
    if (clientHomeLink && appState.currentClient.name) {
        clientHomeLink.innerHTML = `
            <a href="#client-dashboard" class="hamburger-nav-item" onclick="showClientDashboard(); closeHamburgerMenu();" style="background: rgba(37, 99, 235, 0.1); font-weight: 600;">
                <span class="hamburger-icon">🏢</span>
                <span>${appState.currentClient.name}</span>
            </a>
        `;
    } else {
        clientHomeLink.innerHTML = '';
    }

    // Show/hide separator based on whether we have a client
    if (separator) {
        separator.style.display = appState.currentClient.name ? 'block' : 'none';
    }

    // Update modules list
    if (appState.currentClient.modules.length === 0) {
        container.innerHTML = '<div style="padding: 0.5rem 1rem; color: var(--text-secondary); font-size: 0.9rem; text-align: center;">No modules created yet</div>';
    } else {
        container.innerHTML = appState.currentClient.modules.map(module => `
            <a href="#${module.id}" class="hamburger-nav-item" onclick="navigateToModule('${module.id}')">
                <span class="hamburger-icon">${module.icon}</span>
                <span>${module.name}</span>
            </a>
        `).join('');
    }
}

function navigateToModule(moduleId) {
    console.log('navigateToModule called with ID:', moduleId);
    const module = appState.currentClient.modules.find(m => m.id === moduleId);
    console.log('Found module:', module);
    if (module) {
        appState.currentModule = module;
        console.log('Set currentModule to:', appState.currentModule);
        console.log('Navigating to page type:', module.type);
        navigateToPage(module.type);
    } else {
        console.error('Module not found with ID:', moduleId);
    }
}

function addModuleToClient(type, name, icon) {
    const id = `${type}-${Date.now()}`;
    appState.currentClient.modules.push({id, type, name, icon});
    updateDynamicModules();
    return id;
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Load saved data first
    loadFromLocalStorage();

    initializeNavigation();
    initializeFormHandlers();
    loadMockData();
    initializeHamburgerMenu();

    // Update dynamic modules from loaded data
    updateDynamicModules();

    // Start on landing page or client dashboard if client exists
    if (appState.currentClient.name) {
        navigateToPage('client-dashboard');
    } else {
        navigateToPage('landing');
    }
});

// Hamburger Menu Functions
function initializeHamburgerMenu() {
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        const menu = document.getElementById('hamburgerMenu');
        const button = document.querySelector('.hamburger-menu');

        if (!menu.contains(e.target) && !button.contains(e.target)) {
            closeHamburgerMenu();
        }
    });

    // Set initial active page
    updateActiveMenuItem(appState.currentPage);
}

function toggleHamburgerMenu() {
    const menu = document.getElementById('hamburgerMenu');
    const button = document.querySelector('.hamburger-menu');

    menu.classList.toggle('active');
    button.classList.toggle('active');
}

function closeHamburgerMenu() {
    const menu = document.getElementById('hamburgerMenu');
    const button = document.querySelector('.hamburger-menu');

    menu.classList.remove('active');
    button.classList.remove('active');
}

function navigateToPage(pageName) {
    // Close the menu
    closeHamburgerMenu();

    // Update state
    appState.currentPage = pageName;

    // Update active menu item
    updateActiveMenuItem(pageName);

    // Update UI based on page
    updatePageContent(pageName);

    // Prevent default anchor behavior
    event.preventDefault();
}

function updateActiveMenuItem(pageName) {
    document.querySelectorAll('.hamburger-nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const activeItem = document.querySelector(`.hamburger-nav-item[href="#${pageName}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
    }
}

function updatePageContent(pageName) {
    // Update project name based on selected page
    const projectNameElement = document.getElementById('projectName');

    // If we're in a module and have a current module set, show its name
    const configModules = ['permits', 'planning', 'code', 'environmental', 'licensing'];
    if (configModules.includes(pageName) && appState.currentModule) {
        projectNameElement.textContent = `${appState.currentModule.name} - ${appState.currentClient.name}`;
    } else {
        const projectNameMap = {
            'landing': 'EPL Atlas 2.0 - Home',
            'client-dashboard': appState.currentClient.name || 'Client Dashboard',
            'permits': 'Permit Module',
            'inspections': 'Inspection Module',
            'code': 'Code Enforcement Module',
            'code-enforcement': 'Code Enforcement Module',
            'environmental': 'Environmental Health Module',
            'planning': 'Planning Module',
            'licensing': 'Licensing Module',
            'reports': 'Reports & Analytics',
            'global': 'Global Decisions',
            'settings': 'System Settings'
        };
        projectNameElement.textContent = projectNameMap[pageName] || 'EPL Atlas 2.0';
    }

    // Get main elements
    const sidebar = document.querySelector('.sidebar');
    const content = document.querySelector('.content');

    // Show/hide sidebar based on page - configuration modules need sidebar
    // configModules already defined above

    if (configModules.includes(pageName)) {
        // Show sidebar for configuration pages
        sidebar.style.display = 'flex';
        content.style.marginLeft = 'var(--sidebar-width)';
        // Update sidebar content based on module
        updateSidebarForModule(pageName);
        // Show the configuration content
        if (pageName === 'permits') {
            showOriginalContent();
        } else if (pageName === 'planning') {
            // Show planning overview
            content.innerHTML = getPlanningSectionContent('planning-overview');
        } else if (pageName === 'code') {
            // Show code overview
            content.innerHTML = getCodeSectionContent('code-overview');
        } else if (pageName === 'environmental') {
            // Show environmental overview
            content.innerHTML = getEnvironmentalSectionContent('env-overview');
        } else if (pageName === 'licensing') {
            // Show licensing overview
            content.innerHTML = getLicensingSectionContent('lic-overview');
        } else {
            showCustomPageContent(pageName);
        }
    } else {
        // Hide sidebar for other pages
        sidebar.style.display = 'none';
        content.style.marginLeft = '0';
        // Show custom page content
        showCustomPageContent(pageName);
    }

    console.log(`Navigated to: ${pageName}`);
}

function updateSidebarForModule(moduleName) {
    console.log('updateSidebarForModule called with:', moduleName);
    const sidebar = document.querySelector('.sidebar');
    const navSection = sidebar.querySelector('.nav-section');

    console.log('Sidebar:', sidebar);
    console.log('NavSection:', navSection);

    if (!navSection) {
        console.error('Nav section not found!');
        return;
    }

    if (moduleName === 'planning') {
        // Update sidebar for Planning module
        navSection.innerHTML = `
            <h3>Configuration</h3>
            <ul class="nav-list">
                <li class="nav-item active" data-section="planning-overview">
                    <span class="nav-icon">📊</span>
                    <span class="nav-label">Overview</span>
                    <span class="completion-badge">100%</span>
                </li>
                <li class="nav-item" data-section="planning-application-types">
                    <span class="nav-icon">📋</span>
                    <span class="nav-label">Application Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-submittals">
                    <span class="nav-icon">📄</span>
                    <span class="nav-label">Required Submittals</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-review-criteria">
                    <span class="nav-icon">✓</span>
                    <span class="nav-label">Review Criteria</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-workflow">
                    <span class="nav-icon">⚙️</span>
                    <span class="nav-label">Workflow</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-meetings">
                    <span class="nav-icon">📅</span>
                    <span class="nav-label">Commission Meetings</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-fees">
                    <span class="nav-icon">💰</span>
                    <span class="nav-label">Fees</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-conditions">
                    <span class="nav-icon">📝</span>
                    <span class="nav-label">Conditions of Approval</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-notifications">
                    <span class="nav-icon">📧</span>
                    <span class="nav-label">Notifications</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="planning-custom-fields">
                    <span class="nav-icon">🔧</span>
                    <span class="nav-label">Custom Fields</span>
                    <span class="completion-badge">0%</span>
                </li>
            </ul>
        `;

        // Re-attach click handlers for planning nav items after DOM updates
        setTimeout(() => {
            const planningNavItems = document.querySelectorAll('.nav-item');
            planningNavItems.forEach(item => {
                item.addEventListener('click', () => {
                    const sectionId = item.getAttribute('data-section');
                    navigateToPlanningSection(sectionId);
                });
            });
        }, 0);
    } else if (moduleName === 'code') {
        // Update sidebar for Code Enforcement module
        navSection.innerHTML = `
            <h3>Configuration</h3>
            <ul class="nav-list">
                <li class="nav-item active" data-section="code-overview">
                    <span class="nav-icon">📊</span>
                    <span class="nav-label">Overview</span>
                    <span class="completion-badge">100%</span>
                </li>
                <li class="nav-item" data-section="code-case-types">
                    <span class="nav-icon">📋</span>
                    <span class="nav-label">Case Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-violations">
                    <span class="nav-icon">⚠️</span>
                    <span class="nav-label">Violation Library</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-workflow">
                    <span class="nav-icon">⚙️</span>
                    <span class="nav-label">Workflow</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-inspections">
                    <span class="nav-icon">🔍</span>
                    <span class="nav-label">Inspections</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-documents">
                    <span class="nav-icon">📄</span>
                    <span class="nav-label">Required Documents</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-fees">
                    <span class="nav-icon">💰</span>
                    <span class="nav-label">Fees</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="code-custom-fields">
                    <span class="nav-icon">🔧</span>
                    <span class="nav-label">Custom Fields</span>
                    <span class="completion-badge">0%</span>
                </li>
            </ul>
        `;
        attachModuleNavHandlers('code');
    } else if (moduleName === 'environmental') {
        // Update sidebar for Environmental Health module
        navSection.innerHTML = `
            <h3>Configuration</h3>
            <ul class="nav-list">
                <li class="nav-item active" data-section="env-overview">
                    <span class="nav-icon">📊</span>
                    <span class="nav-label">Overview</span>
                    <span class="completion-badge">100%</span>
                </li>
                <li class="nav-item" data-section="env-inspection-types">
                    <span class="nav-icon">🔍</span>
                    <span class="nav-label">Inspection Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-violation-library">
                    <span class="nav-icon">📚</span>
                    <span class="nav-label">Violation Library</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-observation-types">
                    <span class="nav-icon">👁️</span>
                    <span class="nav-label">Observation Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-corrective-actions">
                    <span class="nav-icon">🔧</span>
                    <span class="nav-label">Corrective Actions</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-enforcement-actions">
                    <span class="nav-icon">⚖️</span>
                    <span class="nav-label">Enforcement Actions</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-severity-types">
                    <span class="nav-icon">🌡️</span>
                    <span class="nav-label">Severity Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="env-custom-fields">
                    <span class="nav-icon">🔧</span>
                    <span class="nav-label">Custom Fields</span>
                    <span class="completion-badge">0%</span>
                </li>
            </ul>
        `;
        attachModuleNavHandlers('environmental');
    } else if (moduleName === 'licensing') {
        // Update sidebar for Licensing module
        navSection.innerHTML = `
            <h3>Configuration</h3>
            <ul class="nav-list">
                <li class="nav-item active" data-section="lic-overview">
                    <span class="nav-icon">📊</span>
                    <span class="nav-label">Overview</span>
                    <span class="completion-badge">100%</span>
                </li>
                <li class="nav-item" data-section="lic-license-types">
                    <span class="nav-icon">🎫</span>
                    <span class="nav-label">License Types</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-submittals">
                    <span class="nav-icon">📄</span>
                    <span class="nav-label">Required Submittals</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-workflow">
                    <span class="nav-icon">⚙️</span>
                    <span class="nav-label">Workflow</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-renewals">
                    <span class="nav-icon">🔄</span>
                    <span class="nav-label">Renewal Settings</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-inspections">
                    <span class="nav-icon">🔍</span>
                    <span class="nav-label">Inspections</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-fees">
                    <span class="nav-icon">💰</span>
                    <span class="nav-label">Fees</span>
                    <span class="completion-badge">0%</span>
                </li>
                <li class="nav-item" data-section="lic-custom-fields">
                    <span class="nav-icon">🔧</span>
                    <span class="nav-label">Custom Fields</span>
                    <span class="completion-badge">0%</span>
                </li>
            </ul>
        `;
        attachModuleNavHandlers('licensing');
    } else if (moduleName === 'permits') {
        // Keep original permit sidebar - it's already in the HTML
        // Just ensure click handlers are attached
        initializeNavigation();
    } else {
        console.warn('Unknown module type:', moduleName);
        console.warn('Valid types are: planning, code, environmental, licensing, permits');
    }

    console.log('Sidebar updated for module:', moduleName);
}

function attachModuleNavHandlers(moduleName) {
    // Use setTimeout to ensure DOM is updated before attaching handlers
    setTimeout(() => {
        const navItems = document.querySelectorAll('.nav-item');
        console.log(`Attaching ${navItems.length} nav handlers for ${moduleName}`);
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const sectionId = item.getAttribute('data-section');
                console.log(`Clicked: ${sectionId} in ${moduleName}`);
                navigateToModuleSection(moduleName, sectionId);
            });
        });
    }, 0);
}

function navigateToModuleSection(moduleName, sectionId) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeItem = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
    }

    // Update content based on module and section
    const content = document.querySelector('.content');

    if (moduleName === 'planning') {
        content.innerHTML = getPlanningSectionContent(sectionId);
    } else if (moduleName === 'code') {
        content.innerHTML = getCodeSectionContent(sectionId);
    } else if (moduleName === 'environmental') {
        content.innerHTML = getEnvironmentalSectionContent(sectionId);
    } else if (moduleName === 'licensing') {
        content.innerHTML = getLicensingSectionContent(sectionId);
    }
}

function navigateToPlanningSection(sectionId) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeItem = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
    }

    // Update content based on section
    const content = document.querySelector('.content');
    content.innerHTML = getPlanningSectionContent(sectionId);
}

function getPlanningSectionContent(sectionId) {
    const moduleName = appState.currentModule ? appState.currentModule.name : 'Planning';
    const sections = {
        'planning-overview': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>${moduleName} - Overview</h2>
                        <p class="section-description">Configure your planning and zoning application process</p>
                    </div>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">📋</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Application Types</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⚙️</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Workflow Steps</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">💰</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Fee Configurations</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📅</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Meeting Types</div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Configuration Progress</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                        Complete each section to configure your planning module. Use the navigation on the left to move between sections.
                    </p>
                    <div style="display: grid; gap: 1rem;">
                        <div style="padding: 1rem; background: var(--background); border-radius: 6px;">
                            <strong>Application Types</strong>
                            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.25rem;">
                                Define the types of planning applications (Site Plan, Subdivision, Variance, etc.)
                            </p>
                        </div>
                        <div style="padding: 1rem; background: var(--background); border-radius: 6px;">
                            <strong>Review Workflow</strong>
                            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.25rem;">
                                Configure the review process and approval workflow for each application type
                            </p>
                        </div>
                        <div style="padding: 1rem; background: var(--background); border-radius: 6px;">
                            <strong>Required Submittals</strong>
                            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.25rem;">
                                Specify documents and information required for each application type
                            </p>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Quick Start Guide</h3>
                    <div class="activity-list">
                        <div class="activity-item">
                            <span class="activity-time">Step 1</span>
                            <span class="activity-description">Define your application types and naming schemes</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">Step 2</span>
                            <span class="activity-description">Configure review criteria and approval standards</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">Step 3</span>
                            <span class="activity-description">Set up the workflow and routing rules</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">Step 4</span>
                            <span class="activity-description">Configure commission meetings and public hearings</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">Step 5</span>
                            <span class="activity-description">Define fees, notifications, and conditions</span>
                        </div>
                    </div>
                </div>
            </div>
        `,
        'planning-application-types': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Application Types</h2>
                        <p class="section-description">Define the types of planning applications your jurisdiction processes</p>
                    </div>
                    <button class="btn btn-primary" onclick="addApplicationType()">+ Add Application Type</button>
                </div>

                <div class="card">
                    <h3>Application Type Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Application Type Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Site Plan Review">
                        </div>
                        <div class="form-group">
                            <label>Abbreviation</label>
                            <input type="text" class="form-control" placeholder="e.g., SPR">
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select class="form-control">
                                <option>Select Category</option>
                                <option>Land Use</option>
                                <option>Subdivision</option>
                                <option>Variance/Appeal</option>
                                <option>Zoning</option>
                                <option>Special Use</option>
                                <option>Annexation</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Review Level</label>
                            <select class="form-control">
                                <option>Administrative</option>
                                <option>Planning Commission</option>
                                <option>Board of Adjustment</option>
                                <option>City Council</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Numbering Scheme</label>
                            <input type="text" class="form-control" placeholder="e.g., SPR-YYYY-####">
                        </div>
                        <div class="form-group">
                            <label>Review Period (Days)</label>
                            <input type="number" class="form-control" placeholder="30">
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="3" placeholder="Brief description of this application type..."></textarea>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Requires Public Hearing
                            </label>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Requires Neighborhood Notice
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveApplicationType()">Save Application Type</button>
                </div>

                <div class="card">
                    <h3>Configured Application Types</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Review Level</th>
                                    <th>Review Period</th>
                                    <th>Public Hearing</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${(() => {
                                    const appTypes = appState.currentModule?.data?.applicationTypes || [];
                                    if (appTypes.length === 0) {
                                        return `
                                            <tr>
                                                <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                                    No application types configured yet. Fill in the form above and click "Save Application Type".
                                                </td>
                                            </tr>
                                        `;
                                    }
                                    return appTypes.map(appType => `
                                        <tr>
                                            <td><strong>${appType.name}</strong></td>
                                            <td>${appType.category || 'N/A'}</td>
                                            <td>${appType.reviewLevel || 'N/A'}</td>
                                            <td>${appType.reviewPeriod ? appType.reviewPeriod + ' days' : 'N/A'}</td>
                                            <td>${appType.requiresPublicHearing ? '✓' : '-'}</td>
                                            <td>
                                                <button class="btn btn-sm btn-secondary" onclick="editApplicationType(${appType.id})">Edit</button>
                                                <button class="btn btn-sm btn-danger" onclick="deleteApplicationType(${appType.id})">Delete</button>
                                            </td>
                                        </tr>
                                    `).join('');
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'planning-submittals': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Required Submittals</h2>
                        <p class="section-description">Define documents and information required for each application type</p>
                    </div>
                    <button class="btn btn-primary">+ Add Submittal</button>
                </div>

                <div class="card">
                    <h3>Submittal Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Application Type <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Select Application Type</option>
                                <option>Site Plan Review</option>
                                <option>Subdivision</option>
                                <option>Variance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Submittal Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Site Plan Drawing">
                        </div>
                        <div class="form-group">
                            <label>Document Type</label>
                            <select class="form-control">
                                <option>PDF</option>
                                <option>CAD Drawing (DWG/DXF)</option>
                                <option>Image</option>
                                <option>Spreadsheet</option>
                                <option>Any</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Number of Copies</label>
                            <input type="number" class="form-control" value="1">
                        </div>
                        <div class="form-group full-width">
                            <label>Description/Requirements</label>
                            <textarea class="form-control" rows="3" placeholder="Describe what this submittal should include..."></textarea>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" checked style="margin-right: 0.5rem;">
                                Required
                            </label>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Allow Multiple Files
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Submittal</button>
                </div>
            </div>
        `,
        'planning-review-criteria': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Review Criteria</h2>
                        <p class="section-description">Define standards and criteria for reviewing applications</p>
                    </div>
                    <button class="btn btn-primary">+ Add Criterion</button>
                </div>

                <div class="card">
                    <h3>Review Criterion Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group full-width">
                            <label>Application Type <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Select Application Type</option>
                                <option>Site Plan Review</option>
                                <option>Subdivision</option>
                                <option>Variance</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Criterion Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Consistency with Comprehensive Plan">
                        </div>
                        <div class="form-group full-width">
                            <label>Criterion Description</label>
                            <textarea class="form-control" rows="4" placeholder="Describe what reviewers should evaluate..."></textarea>
                        </div>
                        <div class="form-group">
                            <label>Code Reference</label>
                            <input type="text" class="form-control" placeholder="e.g., Section 12.34.567">
                        </div>
                        <div class="form-group">
                            <label>Display Order</label>
                            <input type="number" class="form-control" value="1">
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" checked style="margin-right: 0.5rem;">
                                Required for Approval
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Criterion</button>
                </div>
            </div>
        `,
        'planning-workflow': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Workflow Configuration</h2>
                        <p class="section-description">Define review steps and routing for applications</p>
                    </div>
                    <button class="btn btn-primary">+ Add Workflow Step</button>
                </div>

                <div class="card">
                    <h3>Workflow Step Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Application Type <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Select Application Type</option>
                                <option>Site Plan Review</option>
                                <option>Subdivision</option>
                                <option>Variance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Step Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Planning Staff Review">
                        </div>
                        <div class="form-group">
                            <label>Assigned To</label>
                            <select class="form-control">
                                <option>Planning Department</option>
                                <option>Engineering Department</option>
                                <option>Fire Department</option>
                                <option>Building Department</option>
                                <option>External Reviewer</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Review Days</label>
                            <input type="number" class="form-control" placeholder="10">
                        </div>
                        <div class="form-group">
                            <label>Display Order</label>
                            <input type="number" class="form-control" value="1">
                        </div>
                        <div class="form-group">
                            <label>Next Step On Approval</label>
                            <select class="form-control">
                                <option>Next Step</option>
                                <option>Complete</option>
                                <option>Commission Meeting</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Allow Comments
                            </label>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Can Request Revisions
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Workflow Step</button>
                </div>
            </div>
        `,
        'planning-meetings': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Commission Meetings</h2>
                        <p class="section-description">Configure meeting types and scheduling</p>
                    </div>
                    <button class="btn btn-primary">+ Add Meeting Type</button>
                </div>

                <div class="card">
                    <h3>Meeting Type Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Meeting Type <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Planning Commission">
                        </div>
                        <div class="form-group">
                            <label>Meeting Frequency</label>
                            <select class="form-control">
                                <option>Weekly</option>
                                <option>Bi-Weekly</option>
                                <option>Monthly</option>
                                <option>As Needed</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Day of Week/Month</label>
                            <select class="form-control">
                                <option>First Tuesday</option>
                                <option>Second Thursday</option>
                                <option>Third Wednesday</option>
                                <option>Last Monday</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Start Time</label>
                            <input type="time" class="form-control" value="18:00">
                        </div>
                        <div class="form-group">
                            <label>Submittal Deadline (Days Before)</label>
                            <input type="number" class="form-control" value="14">
                        </div>
                        <div class="form-group">
                            <label>Public Notice Period (Days)</label>
                            <input type="number" class="form-control" value="10">
                        </div>
                        <div class="form-group full-width">
                            <label>Location</label>
                            <input type="text" class="form-control" placeholder="e.g., City Hall Council Chambers">
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" checked style="margin-right: 0.5rem;">
                                Public Meeting
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Meeting Type</button>
                </div>
            </div>
        `,
        'planning-fees': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Fee Configuration</h2>
                        <p class="section-description">Define application fees and calculation methods</p>
                    </div>
                    <button class="btn btn-primary">+ Add Fee</button>
                </div>

                <div class="card">
                    <h3>Fee Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Fee Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Site Plan Review Fee">
                        </div>
                        <div class="form-group">
                            <label>Application Type</label>
                            <select class="form-control">
                                <option>All Types</option>
                                <option>Site Plan Review</option>
                                <option>Subdivision</option>
                                <option>Variance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Calculation Method</label>
                            <select class="form-control">
                                <option>Flat Fee</option>
                                <option>Per Acre</option>
                                <option>Per Unit</option>
                                <option>Percentage of Value</option>
                                <option>Tiered</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Amount <span class="required">*</span></label>
                            <div class="input-group">
                                <span class="input-prefix">$</span>
                                <input type="number" class="form-control" placeholder="0.00" step="0.01">
                            </div>
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="2" placeholder="Fee description..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Fee</button>
                </div>
            </div>
        `,
        'planning-conditions': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Conditions of Approval</h2>
                        <p class="section-description">Define standard conditions that can be applied to approvals</p>
                    </div>
                    <button class="btn btn-primary">+ Add Condition</button>
                </div>

                <div class="card">
                    <h3>Condition Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group full-width">
                            <label>Condition Title <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Landscaping Installation">
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select class="form-control">
                                <option>General</option>
                                <option>Engineering</option>
                                <option>Environmental</option>
                                <option>Traffic</option>
                                <option>Utilities</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Compliance Deadline</label>
                            <select class="form-control">
                                <option>Prior to Certificate of Occupancy</option>
                                <option>Prior to Building Permit</option>
                                <option>Within 30 Days</option>
                                <option>Within 60 Days</option>
                                <option>Within 90 Days</option>
                                <option>Custom</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Condition Text <span class="required">*</span></label>
                            <textarea class="form-control" rows="4" placeholder="Enter the full text of the condition..."></textarea>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Requires Compliance Verification
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Condition</button>
                </div>
            </div>
        `,
        'planning-notifications': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Notification Configuration</h2>
                        <p class="section-description">Configure automated notifications for applicants and stakeholders</p>
                    </div>
                    <button class="btn btn-primary">+ Add Notification</button>
                </div>

                <div class="card">
                    <h3>Notification Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group full-width">
                            <label>Notification Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Application Received">
                        </div>
                        <div class="form-group">
                            <label>Trigger Event <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Application Submitted</option>
                                <option>Review Started</option>
                                <option>Comments Posted</option>
                                <option>Meeting Scheduled</option>
                                <option>Decision Made</option>
                                <option>Condition Added</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Recipients</label>
                            <select class="form-control" multiple style="height: 80px;">
                                <option>Applicant</option>
                                <option>Property Owner</option>
                                <option>Neighbors (within radius)</option>
                                <option>Planning Staff</option>
                                <option>Commission Members</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Email Subject</label>
                            <input type="text" class="form-control" placeholder="Your application has been received">
                        </div>
                        <div class="form-group full-width">
                            <label>Email Body</label>
                            <textarea class="form-control" rows="6" placeholder="Email message content..."></textarea>
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" checked style="margin-right: 0.5rem;">
                                Active
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Notification</button>
                </div>
            </div>
        `,
        'planning-custom-fields': `
            <div class="page-container">
                <div class="section-header">
                    <div>
                        <h2>Custom Fields</h2>
                        <p class="section-description">Define custom data fields for your planning applications</p>
                    </div>
                    <button class="btn btn-primary">+ Add Custom Field</button>
                </div>

                <div class="card">
                    <h3>Custom Field Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Field Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Number of Dwelling Units">
                        </div>
                        <div class="form-group">
                            <label>Field Type <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Text</option>
                                <option>Number</option>
                                <option>Date</option>
                                <option>Dropdown</option>
                                <option>Yes/No</option>
                                <option>Multi-Select</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Application Type</label>
                            <select class="form-control">
                                <option>All Types</option>
                                <option>Site Plan Review</option>
                                <option>Subdivision</option>
                                <option>Variance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Display Order</label>
                            <input type="number" class="form-control" value="1">
                        </div>
                        <div class="form-group full-width">
                            <label>Help Text</label>
                            <input type="text" class="form-control" placeholder="Guidance for applicants">
                        </div>
                        <div class="form-group full-width">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Required Field
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Custom Field</button>
                </div>
            </div>
        `
    };

    return sections[sectionId] || sections['planning-overview'];
}

function showOriginalContent() {
    const content = document.querySelector('.content');
    // The original sections are already in the HTML, just make them visible
    const sections = content.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.display = '';
    });
}

function showCustomPageContent(pageName) {
    const content = document.querySelector('.content');

    // Clear existing content
    content.innerHTML = '';

    // Page-specific content
    const pageContent = {
        'client-dashboard': `
            <div class="page-container">
                <div class="section-header">
                    <h2>${appState.currentClient.name || 'Client Dashboard'}</h2>
                    <button class="btn btn-primary" onclick="showAddModuleDialog()">+ Add Module</button>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">📦</div>
                        <div class="stat-content">
                            <div class="stat-value">${appState.currentClient.modules.length}</div>
                            <div class="stat-label">Configured Modules</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">✓</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Completed</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⚙️</div>
                        <div class="stat-content">
                            <div class="stat-value">${appState.currentClient.modules.length}</div>
                            <div class="stat-label">In Progress</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🌐</div>
                        <div class="stat-content">
                            <div class="stat-value">1</div>
                            <div class="stat-label">Global Decisions</div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Configured Modules</h3>
                    ${appState.currentClient.modules.length === 0 ? `
                        <p style="color: var(--text-secondary); text-align: center; padding: 2rem;">
                            No modules configured yet. Click "Add Module" to get started.
                        </p>
                    ` : `
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
                            ${appState.currentClient.modules.map(module => `
                                <div class="card" style="cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'" onclick="navigateToModule('${module.id}')">
                                    <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">${module.icon}</div>
                                    <h4>${module.name}</h4>
                                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin: 0.5rem 0;">Configuration in progress</p>
                                    <div style="margin-top: 1rem;">
                                        <button class="btn btn-sm btn-primary" onclick="navigateToModule('${module.id}'); event.stopPropagation();">Configure</button>
                                        <button class="btn btn-sm btn-secondary" onclick="alert('Export ${module.name}'); event.stopPropagation();">Export</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>

                <div class="card">
                    <h3>Global Configuration</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
                        System-wide settings that apply to all modules for this client
                    </p>
                    <button class="btn btn-primary" onclick="navigateToPage('global')">Configure Global Decisions</button>
                </div>
            </div>
        `,
        'landing': `
            <div class="page-container">
                <div class="section-header" style="text-align: center; margin-bottom: 3rem;">
                    <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">Welcome to EPL Atlas 2.0</h2>
                    <p class="section-description" style="font-size: 1.1rem;">Enterprise Permitting & Licensing - Client Configuration & Module Management</p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
                    <div class="card" style="text-align: center; padding: 3rem 2rem; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 8px 16px rgba(0,0,0,0.1)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'" onclick="showNewClientDialog()">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">➕</div>
                        <h3 style="margin-bottom: 0.5rem; font-size: 1.5rem;">New Client</h3>
                        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Start configuration for a new client</p>
                        <button class="btn btn-primary" onclick="showNewClientDialog(); event.stopPropagation();">Create Client</button>
                    </div>

                    <div class="card" style="text-align: center; padding: 3rem 2rem; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 8px 16px rgba(0,0,0,0.1)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'" onclick="showImportDialog()">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">📥</div>
                        <h3 style="margin-bottom: 0.5rem; font-size: 1.5rem;">Import Client Data</h3>
                        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Import existing Atlas workbooks or configurations</p>
                        <button class="btn btn-secondary" onclick="showImportDialog(); event.stopPropagation();">Import Files</button>
                    </div>
                </div>

                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3>Recent Clients</h3>
                        <button class="btn btn-sm btn-secondary">View All</button>
                    </div>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Client Name</th>
                                    <th>Modules Configured</th>
                                    <th>Last Modified</th>
                                    <th>Status</th>
                                    <th>Overall Progress</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${appState.allClients.length === 0 ? `
                                    <tr>
                                        <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                                            No clients yet. Click "New Client" above to get started.
                                        </td>
                                    </tr>
                                ` : appState.allClients.map(client => {
                                    const moduleNames = client.modules.map(m => m.name).join(', ') || 'None';
                                    const progress = Math.round((client.modules.length / 5) * 100); // Simple calculation
                                    const lastMod = client.lastModified ? new Date(client.lastModified).toLocaleDateString() : 'N/A';

                                    return `
                                        <tr>
                                            <td><strong>${client.name}</strong></td>
                                            <td>${moduleNames}</td>
                                            <td>${lastMod}</td>
                                            <td><span style="color: var(--primary-color); font-weight: 500;">In Progress</span></td>
                                            <td>
                                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden;">
                                                        <div style="height: 100%; width: ${progress}%; background: var(--primary-color);"></div>
                                                    </div>
                                                    <span style="font-size: 0.875rem; color: var(--text-secondary);">${progress}%</span>
                                                </div>
                                            </td>
                                            <td><button class="btn btn-sm btn-primary" onclick="openClient('${client.id}')">Open</button></td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-top: 2rem;">
                    <div class="card" style="text-align: center;">
                        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">📚</div>
                        <h4 style="margin-bottom: 0.5rem;">Documentation</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Learn how to configure Atlas modules</p>
                        <button class="btn btn-sm btn-secondary">View Guides</button>
                    </div>
                    <div class="card" style="text-align: center;">
                        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🎓</div>
                        <h4 style="margin-bottom: 0.5rem;">Training</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Access video tutorials and courses</p>
                        <button class="btn btn-sm btn-secondary">Start Learning</button>
                    </div>
                    <div class="card" style="text-align: center;">
                        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">💬</div>
                        <h4 style="margin-bottom: 0.5rem;">Support</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Get help from our support team</p>
                        <button class="btn btn-sm btn-secondary">Contact Us</button>
                    </div>
                    <div class="card" style="text-align: center;">
                        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">📦</div>
                        <h4 style="margin-bottom: 0.5rem;">Templates</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Browse pre-built configuration templates</p>
                        <button class="btn btn-sm btn-secondary">Browse</button>
                    </div>
                </div>
            </div>
        `,
        'inspections': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Inspection Management</h2>
                    <p class="section-description">Schedule, track, and manage inspections</p>
                </div>

                <div class="card">
                    <h3>Today's Inspections</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Type</th>
                                    <th>Address</th>
                                    <th>Inspector</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>9:00 AM</td>
                                    <td>Final Building</td>
                                    <td>123 Main St</td>
                                    <td>Mike Johnson</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Completed</span></td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                                <tr>
                                    <td>11:00 AM</td>
                                    <td>Electrical Rough-In</td>
                                    <td>456 Oak Ave</td>
                                    <td>Sarah Davis</td>
                                    <td><span style="color: var(--primary-color); font-weight: 500;">In Progress</span></td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                                <tr>
                                    <td>2:00 PM</td>
                                    <td>Foundation</td>
                                    <td>789 Pine Rd</td>
                                    <td>Mike Johnson</td>
                                    <td><span style="color: var(--secondary-color); font-weight: 500;">Scheduled</span></td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3>Schedule New Inspection</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Permit Number</label>
                            <input type="text" class="form-control" placeholder="2024-XXXX">
                        </div>
                        <div class="form-group">
                            <label>Inspection Type</label>
                            <select class="form-control">
                                <option>Select Type</option>
                                <option>Foundation</option>
                                <option>Framing</option>
                                <option>Electrical Rough-In</option>
                                <option>Plumbing Rough-In</option>
                                <option>Final Building</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>Inspector</label>
                            <select class="form-control">
                                <option>Auto-Assign</option>
                                <option>Mike Johnson</option>
                                <option>Sarah Davis</option>
                            </select>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;">Schedule Inspection</button>
                </div>
            </div>
        `,
        'code-enforcement': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Code Enforcement</h2>
                    <p class="section-description">Manage violations and compliance cases</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">⚠️</div>
                        <div class="stat-content">
                            <div class="stat-value">12</div>
                            <div class="stat-label">Active Cases</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">✅</div>
                        <div class="stat-content">
                            <div class="stat-value">45</div>
                            <div class="stat-label">Resolved This Month</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📅</div>
                        <div class="stat-content">
                            <div class="stat-value">7</div>
                            <div class="stat-label">Pending Hearings</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">💰</div>
                        <div class="stat-content">
                            <div class="stat-value">$8,500</div>
                            <div class="stat-label">Fines Collected</div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Active Code Cases</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Case #</th>
                                    <th>Violation Type</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    <th>Officer</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>CE-2024-089</td>
                                    <td>Overgrown Vegetation</td>
                                    <td>234 Elm St</td>
                                    <td><span style="color: var(--danger-color); font-weight: 500;">Notice Issued</span></td>
                                    <td>Officer Brown</td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                                <tr>
                                    <td>CE-2024-087</td>
                                    <td>Unauthorized Construction</td>
                                    <td>567 Maple Dr</td>
                                    <td><span style="color: var(--primary-color); font-weight: 500;">Investigation</span></td>
                                    <td>Officer Chen</td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'planning': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Planning & Zoning</h2>
                    <p class="section-description">Review applications and manage land use</p>
                </div>

                <div class="card">
                    <h3>Current Applications</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Application #</th>
                                    <th>Type</th>
                                    <th>Project Name</th>
                                    <th>Applicant</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>PL-2024-045</td>
                                    <td>Site Plan</td>
                                    <td>Riverside Commercial Center</td>
                                    <td>ABC Development</td>
                                    <td><span style="color: var(--primary-color); font-weight: 500;">Under Review</span></td>
                                    <td><button class="btn btn-sm btn-secondary">Review</button></td>
                                </tr>
                                <tr>
                                    <td>PL-2024-043</td>
                                    <td>Subdivision</td>
                                    <td>Oakwood Estates Phase 2</td>
                                    <td>Smith Properties</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Approved</span></td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3>Upcoming Commission Meetings</h3>
                    <div class="activity-list">
                        <div class="activity-item">
                            <span class="activity-time">June 25, 2026</span>
                            <span class="activity-description">Planning Commission - 15 items on agenda</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">July 9, 2026</span>
                            <span class="activity-description">Board of Adjustments - 3 variance requests</span>
                        </div>
                    </div>
                </div>
            </div>
        `,
        'licensing': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Business Licensing</h2>
                    <p class="section-description">Manage business licenses and renewals</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🎫</div>
                        <div class="stat-content">
                            <div class="stat-value">1,247</div>
                            <div class="stat-label">Active Licenses</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⏰</div>
                        <div class="stat-content">
                            <div class="stat-value">89</div>
                            <div class="stat-label">Expiring This Month</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📝</div>
                        <div class="stat-content">
                            <div class="stat-value">34</div>
                            <div class="stat-label">Pending Applications</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">💵</div>
                        <div class="stat-content">
                            <div class="stat-value">$45,200</div>
                            <div class="stat-label">Revenue This Month</div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Recent License Applications</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>License #</th>
                                    <th>Business Name</th>
                                    <th>Type</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>BL-2024-567</td>
                                    <td>Main Street Coffee</td>
                                    <td>Food Service</td>
                                    <td>06/15/2026</td>
                                    <td><span style="color: var(--primary-color); font-weight: 500;">Processing</span></td>
                                    <td><button class="btn btn-sm btn-secondary">Review</button></td>
                                </tr>
                                <tr>
                                    <td>BL-2024-565</td>
                                    <td>Tech Solutions LLC</td>
                                    <td>Professional Services</td>
                                    <td>06/14/2026</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Approved</span></td>
                                    <td><button class="btn btn-sm btn-secondary">View</button></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'reports': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Reports & Analytics</h2>
                    <p class="section-description">View system metrics and generate reports</p>
                </div>

                <div class="card">
                    <h3>Quick Reports</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem;">
                        <button class="btn btn-secondary">📊 Permit Activity Summary</button>
                        <button class="btn btn-secondary">🔍 Inspection Performance</button>
                        <button class="btn btn-secondary">💰 Revenue Report</button>
                        <button class="btn btn-secondary">⚖️ Code Enforcement Stats</button>
                        <button class="btn btn-secondary">📅 Monthly Dashboard</button>
                        <button class="btn btn-secondary">🏗️ Project Tracking</button>
                    </div>
                </div>

                <div class="card">
                    <h3>Custom Report Builder</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Report Type</label>
                            <select class="form-control">
                                <option>Select Report Type</option>
                                <option>Permit Activity</option>
                                <option>Inspection Summary</option>
                                <option>Revenue Analysis</option>
                                <option>Code Compliance</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Date Range</label>
                            <select class="form-control">
                                <option>Last 30 Days</option>
                                <option>Last Quarter</option>
                                <option>Last Year</option>
                                <option>Custom Range</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Start Date</label>
                            <input type="date" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>End Date</label>
                            <input type="date" class="form-control">
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;">Generate Report</button>
                </div>

                <div class="card">
                    <h3>Recent Reports</h3>
                    <div class="activity-list">
                        <div class="activity-item">
                            <span class="activity-time">Today, 2:30 PM</span>
                            <span class="activity-description">Monthly Permit Revenue Report - May 2026</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">Yesterday, 4:15 PM</span>
                            <span class="activity-description">Inspection Completion Rates - Q2 2026</span>
                        </div>
                        <div class="activity-item">
                            <span class="activity-time">June 15, 2026</span>
                            <span class="activity-description">Code Enforcement Activity Summary</span>
                        </div>
                    </div>
                </div>
            </div>
        `,
        'settings': `
            <div class="page-container">
                <div class="section-header">
                    <h2>System Settings</h2>
                    <p class="section-description">Configure system preferences and user management</p>
                </div>

                <div class="card">
                    <h3>General Settings</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Organization Name</label>
                            <input type="text" class="form-control" value="City of Springfield">
                        </div>
                        <div class="form-group">
                            <label>Timezone</label>
                            <select class="form-control">
                                <option>Eastern Time (ET)</option>
                                <option>Central Time (CT)</option>
                                <option>Mountain Time (MT)</option>
                                <option>Pacific Time (PT)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Default Language</label>
                            <select class="form-control">
                                <option>English</option>
                                <option>Spanish</option>
                                <option>French</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Date Format</label>
                            <select class="form-control">
                                <option>MM/DD/YYYY</option>
                                <option>DD/MM/YYYY</option>
                                <option>YYYY-MM-DD</option>
                            </select>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;">Save Settings</button>
                </div>

                <div class="card">
                    <h3>User Management</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>John Admin</td>
                                    <td>john.admin@springfield.gov</td>
                                    <td>System Administrator</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Active</span></td>
                                    <td><button class="btn btn-sm btn-secondary">Edit</button></td>
                                </tr>
                                <tr>
                                    <td>Sarah Inspector</td>
                                    <td>sarah.davis@springfield.gov</td>
                                    <td>Building Inspector</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Active</span></td>
                                    <td><button class="btn btn-sm btn-secondary">Edit</button></td>
                                </tr>
                                <tr>
                                    <td>Mike Reviewer</td>
                                    <td>mike.johnson@springfield.gov</td>
                                    <td>Plan Reviewer</td>
                                    <td><span style="color: var(--success-color); font-weight: 500;">Active</span></td>
                                    <td><button class="btn btn-sm btn-secondary">Edit</button></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;">Add New User</button>
                </div>

                <div class="card">
                    <h3>System Information</h3>
                    <div style="display: grid; gap: 0.5rem;">
                        <p><strong>Version:</strong> Atlas 2.0.5</p>
                        <p><strong>Last Updated:</strong> June 18, 2026</p>
                        <p><strong>Database Status:</strong> <span style="color: var(--success-color); font-weight: 500;">Connected</span></p>
                        <p><strong>API Status:</strong> <span style="color: var(--success-color); font-weight: 500;">Operational</span></p>
                    </div>
                </div>
            </div>
        `,
        'global': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Global Decisions</h2>
                    <p class="section-description" style="color: var(--danger-color); font-weight: 500;">⚠️ Only ONE Global Decisions configuration per client - applies to all modules</p>
                </div>

                <div class="card" style="background: rgba(239, 68, 68, 0.1); border-color: var(--danger-color);">
                    <h3 style="color: var(--danger-color);">Important Notice</h3>
                    <p style="margin-bottom: 0;">
                        Global Decisions are system-wide settings that affect all modules (Permits, Planning, Code, Environmental Health, etc.).
                        Only configure this ONCE per client implementation. Changes here will apply across all modules.
                    </p>
                </div>

                <div class="card">
                    <h3>System-Wide Configuration Sections</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Email & Users configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📧</div>
                            <h4>Email & Users</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Configure system email settings and user roles</p>
                        </div>
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Status configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📊</div>
                            <h4>Status Types</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Define permit, application, code case, and inspection statuses</p>
                        </div>
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Contact Types configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">👥</div>
                            <h4>Contact Types</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Configure contact and address types across all modules</p>
                        </div>
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Holidays configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📅</div>
                            <h4>Holidays & Calendar</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Define holidays and business day calculations</p>
                        </div>
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Districts configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🗺️</div>
                            <h4>Districts & Zones</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Configure geographic districts and zoning</p>
                        </div>
                        <div style="padding: 1.5rem; background: var(--background); border-radius: 8px; cursor: pointer;" onclick="alert('Navigate to Activities configuration')">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">⚡</div>
                            <h4>Activities</h4>
                            <p style="color: var(--text-secondary); font-size: 0.9rem;">Define system activities and action types</p>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <h3>Status Configurations</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Configure the standard statuses used across all modules</p>

                    <div style="display: grid; gap: 1rem;">
                        <details style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem;">
                            <summary style="cursor: pointer; font-weight: 600; margin-bottom: 1rem;">Permit Statuses</summary>
                            <div class="table-container">
                                <table class="data-table">
                                    <thead>
                                        <tr>
                                            <th>Status Name</th>
                                            <th>Description</th>
                                            <th>Completed Flag</th>
                                            <th>Issued Flag</th>
                                            <th>Hold Flag</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Complete</td>
                                            <td>Permit work is completed and approved</td>
                                            <td>✓</td>
                                            <td></td>
                                            <td></td>
                                            <td><button class="btn btn-sm btn-secondary">Edit</button></td>
                                        </tr>
                                        <tr>
                                            <td>Issued</td>
                                            <td>Permit has been issued</td>
                                            <td></td>
                                            <td>✓</td>
                                            <td></td>
                                            <td><button class="btn btn-sm btn-secondary">Edit</button></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <button class="btn btn-primary" style="margin-top: 1rem;">+ Add Permit Status</button>
                        </details>

                        <details style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem;">
                            <summary style="cursor: pointer; font-weight: 600; margin-bottom: 1rem;">Application Statuses</summary>
                            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Define statuses for planning applications, license applications, etc.</p>
                            <button class="btn btn-primary">+ Add Application Status</button>
                        </details>

                        <details style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem;">
                            <summary style="cursor: pointer; font-weight: 600; margin-bottom: 1rem;">Code Case Statuses</summary>
                            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Define statuses for code enforcement cases</p>
                            <button class="btn btn-primary">+ Add Code Case Status</button>
                        </details>

                        <details style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem;">
                            <summary style="cursor: pointer; font-weight: 600; margin-bottom: 1rem;">Inspection Statuses</summary>
                            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Define statuses used across all inspection types</p>
                            <button class="btn btn-primary">+ Add Inspection Status</button>
                        </details>

                        <details style="border: 1px solid var(--border); border-radius: 8px; padding: 1rem;">
                            <summary style="cursor: pointer; font-weight: 600; margin-bottom: 1rem;">Business/License Statuses</summary>
                            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Define statuses for business licenses</p>
                            <button class="btn btn-primary">+ Add License Status</button>
                        </details>
                    </div>
                </div>

                <div class="card">
                    <h3>Integration Settings</h3>
                    <div class="form-grid">
                        <div class="form-group full-width">
                            <label>Are you integrating with other Tyler products?</label>
                            <select class="form-control">
                                <option>No Integration</option>
                                <option>Tyler ERP (Munis, Eden, New World)</option>
                                <option>Tyler Courts & Justice</option>
                                <option>Tyler Property & Tax</option>
                                <option>Multiple Tyler Products</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Third-party integrations?</label>
                            <textarea class="form-control" rows="3" placeholder="List any third-party systems you plan to integrate with..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;">Save Integration Settings</button>
                </div>
            </div>
        `
    };

    // Insert the content
    content.innerHTML = pageContent[pageName] || '<div class="section-header"><h2>Page Not Found</h2></div>';
}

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
    // Capture all form data from the current page
    captureCurrentPageData();

    // Save to localStorage
    const success = saveToLocalStorage();

    if (success) {
        showSaveIndicator('✓ Draft saved successfully');
    } else {
        showSaveIndicator('Save failed - please try again', true);
    }
}

function captureCurrentPageData() {
    // Get all form inputs on the current page
    const inputs = document.querySelectorAll('.content input, .content textarea, .content select');
    const formData = {};

    inputs.forEach(input => {
        if (input.id) {
            if (input.type === 'checkbox') {
                formData[input.id] = input.checked;
            } else {
                formData[input.id] = input.value;
            }
        }
    });

    // Store in current module data if a module is active
    if (appState.currentModule) {
        const module = appState.currentClient.modules.find(m => m.id === appState.currentModule.id);
        if (module) {
            if (!module.data) module.data = {};
            module.data[appState.currentPage] = formData;
            module.lastModified = new Date().toISOString();
        }
    }

    console.log('Captured form data:', formData);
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

// Project Dialog Functions
function showNewClientDialog() {
    const dialogHTML = `
        <div id="clientDialog" class="dialog-overlay" onclick="closeDialog(event)">
            <div class="dialog-content" onclick="event.stopPropagation()">
                <div class="dialog-header">
                    <h3>Create New Client</h3>
                    <button class="dialog-close" onclick="closeDialog()">&times;</button>
                </div>
                <div class="dialog-body">
                    <div class="form-group">
                        <label>Client Name <span class="required">*</span></label>
                        <input type="text" id="newClientName" class="form-control" placeholder="e.g., City of Springfield">
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="newClientDescription" class="form-control" rows="3" placeholder="Brief description of this client..."></textarea>
                    </div>
                    <div class="form-group">
                        <label style="display: block; margin-bottom: 0.5rem;">Initial Modules (select all that apply)</label>
                        <label style="display: block; margin-bottom: 0.5rem;">
                            <input type="checkbox" value="permits" style="margin-right: 0.5rem;">
                            📋 Permits
                        </label>
                        <label style="display: block; margin-bottom: 0.5rem;">
                            <input type="checkbox" value="planning" style="margin-right: 0.5rem;">
                            🗺️ Planning & Zoning
                        </label>
                        <label style="display: block; margin-bottom: 0.5rem;">
                            <input type="checkbox" value="code" style="margin-right: 0.5rem;">
                            ⚖️ Code Enforcement
                        </label>
                        <label style="display: block; margin-bottom: 0.5rem;">
                            <input type="checkbox" value="environmental" style="margin-right: 0.5rem;">
                            🌿 Environmental Health
                        </label>
                        <label style="display: block; margin-bottom: 0.5rem;">
                            <input type="checkbox" value="licensing" style="margin-right: 0.5rem;">
                            🎫 Business Licensing
                        </label>
                        <p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">You can add more modules later</p>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary" onclick="closeDialog()">Cancel</button>
                    <button class="btn btn-primary" onclick="createNewClient()">Create Client</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function showNewProjectDialog() {
    showNewClientDialog();
}

function showImportDialog() {
    const dialogHTML = `
        <div id="importDialog" class="dialog-overlay" onclick="closeDialog(event)">
            <div class="dialog-content" onclick="event.stopPropagation()">
                <div class="dialog-header">
                    <h3>Import Project</h3>
                    <button class="dialog-close" onclick="closeDialog()">&times;</button>
                </div>
                <div class="dialog-body">
                    <div class="form-group">
                        <label>Import Source <span class="required">*</span></label>
                        <select id="importSource" class="form-control" onchange="updateImportOptions()">
                            <option value="">Select Source</option>
                            <option value="atlas">Atlas Workbook (.xlsx)</option>
                            <option value="json">JSON Configuration</option>
                            <option value="xml">XML Configuration</option>
                            <option value="url">From URL</option>
                        </select>
                    </div>
                    <div id="fileUploadSection" style="display: none;">
                        <div class="form-group">
                            <label>Select File <span class="required">*</span></label>
                            <div class="file-upload-area" onclick="document.getElementById('importFile').click()">
                                <div style="text-align: center; padding: 2rem;">
                                    <div style="font-size: 3rem; margin-bottom: 0.5rem;">📁</div>
                                    <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">Click to browse or drag and drop</p>
                                    <p style="color: var(--text-secondary); font-size: 0.875rem;">Supported formats: .xlsx, .json, .xml</p>
                                </div>
                                <input type="file" id="importFile" style="display: none;" accept=".xlsx,.json,.xml" onchange="handleFileSelect(event)">
                            </div>
                            <div id="selectedFileName" style="margin-top: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);"></div>
                        </div>
                    </div>
                    <div id="urlInputSection" style="display: none;">
                        <div class="form-group">
                            <label>URL <span class="required">*</span></label>
                            <input type="url" id="importURL" class="form-control" placeholder="https://example.com/config.json">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Project Name</label>
                        <input type="text" id="importProjectName" class="form-control" placeholder="Leave blank to use name from file">
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary" onclick="closeDialog()">Cancel</button>
                    <button class="btn btn-primary" onclick="processImport()">Import</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function closeDialog(event) {
    if (event && event.target.classList.contains('dialog-overlay')) {
        // Only close if clicking the overlay itself
    } else if (!event) {
        // Close button or cancel was clicked
    } else {
        return;
    }

    const dialogs = document.querySelectorAll('.dialog-overlay');
    dialogs.forEach(dialog => dialog.remove());
}

function updateImportOptions() {
    const source = document.getElementById('importSource').value;
    const fileSection = document.getElementById('fileUploadSection');
    const urlSection = document.getElementById('urlInputSection');

    if (source === 'atlas' || source === 'json' || source === 'xml') {
        fileSection.style.display = 'block';
        urlSection.style.display = 'none';
    } else if (source === 'url') {
        fileSection.style.display = 'none';
        urlSection.style.display = 'block';
    } else {
        fileSection.style.display = 'none';
        urlSection.style.display = 'none';
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        document.getElementById('selectedFileName').textContent = `Selected: ${file.name}`;
    }
}

function createNewProject() {
    const name = document.getElementById('newProjectName').value;
    const type = document.getElementById('newProjectType').value;
    const description = document.getElementById('newProjectDescription').value;
    const useTemplate = document.getElementById('newProjectTemplate').checked;

    if (!name || !type) {
        alert('Please fill in all required fields.');
        return;
    }

    // Store project info
    appState.currentProject.name = name;
    appState.currentProject.type = type;
    appState.currentProject.description = description;

    console.log('Creating new project:', { name, type, description, useTemplate });

    // Close dialog and navigate to appropriate module
    closeDialog();

    // Navigate to the appropriate module based on type
    const moduleMap = {
        'permit': 'permits',
        'inspection': 'inspections',
        'code': 'code-enforcement',
        'planning': 'planning',
        'licensing': 'licensing'
    };

    navigateToPage(moduleMap[type] || 'permits');
}

function processImport() {
    const source = document.getElementById('importSource').value;
    const projectName = document.getElementById('importProjectName').value;

    if (!source) {
        alert('Please select an import source.');
        return;
    }

    if (source === 'atlas' || source === 'json' || source === 'xml') {
        const file = document.getElementById('importFile').files[0];
        if (!file) {
            alert('Please select a file to import.');
            return;
        }

        // In a real implementation, you would parse the file here
        console.log('Importing file:', file.name);
        alert(`Importing ${file.name}... This feature will parse and load the configuration.`);

    } else if (source === 'url') {
        const url = document.getElementById('importURL').value;
        if (!url) {
            alert('Please enter a URL.');
            return;
        }

        console.log('Importing from URL:', url);
        alert(`Importing from ${url}... This feature will fetch and load the configuration.`);
    }

    // Close dialog and navigate to landing
    closeDialog();
    navigateToPage('landing');
}

// Client Management Functions
function createNewClient() {
    const name = document.getElementById('newClientName').value;
    const description = document.getElementById('newClientDescription').value;

    if (!name) {
        alert('Please enter a client name.');
        return;
    }

    // Get selected modules
    const checkboxes = document.querySelectorAll('#clientDialog input[type="checkbox"]:checked');
    const modules = [];
    checkboxes.forEach(cb => {
        const moduleType = cb.value;
        const icons = {
            'permits': '📋',
            'planning': '🗺️',
            'code': '⚖️',
            'environmental': '🌿',
            'licensing': '🎫'
        };
        const names = {
            'permits': 'Permits',
            'planning': 'Planning',
            'code': 'Code',
            'environmental': 'Environmental Health',
            'licensing': 'Licensing'
        };
        modules.push({
            id: `${moduleType}-${Date.now()}`,
            type: moduleType,
            name: names[moduleType],
            icon: icons[moduleType]
        });
    });

    // Create client object
    const newClient = {
        id: `client-${Date.now()}`,
        name: name,
        description: description,
        modules: modules,
        globalDecisions: {},
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
    };

    // Update app state
    appState.currentClient = newClient;

    // Add to all clients list
    appState.allClients.push(newClient);

    console.log('Creating new client:', appState.currentClient);

    // Save to localStorage
    saveToLocalStorage();

    // Update dynamic navigation
    updateDynamicModules();

    // Close dialog
    closeDialog();

    // Show client dashboard
    showClientDashboard();
}

function openClient(clientId) {
    // Find client in allClients array
    const client = appState.allClients.find(c => c.id === clientId || c.name.toLowerCase().includes(clientId));

    if (client) {
        appState.currentClient = client;
        updateDynamicModules();
        showClientDashboard();
        console.log('Opened client:', client.name);
    } else {
        console.error('Client not found:', clientId);
        alert('Client not found');
    }
}

function showClientDashboard() {
    navigateToPage('client-dashboard');
}

// Module Section Content Functions
function getCodeSectionContent(sectionId) {
    const moduleName = appState.currentModule ? appState.currentModule.name : 'Code Enforcement';
    const sections = {
        'code-overview': `
            <div class="page-container">
                <div class="section-header">
                    <h2>${moduleName} - Overview</h2>
                    <p class="section-description">Configure your code enforcement case management process</p>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">📋</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Case Types</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⚠️</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Violations</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⚙️</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Workflow Steps</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔍</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Inspections</div>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <h3>Quick Start</h3>
                    <p style="color: var(--text-secondary);">Use the navigation on the left to configure each section of your Code Enforcement module.</p>
                </div>
            </div>
        `,
        'code-case-types': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Case Types</h2>
                    <p class="section-description">Define the types of code enforcement cases</p>
                </div>
                <div class="card">
                    <h3>Case Type Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Case Type Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Property Maintenance">
                        </div>
                        <div class="form-group">
                            <label>Naming Scheme</label>
                            <input type="text" class="form-control" placeholder="e.g., CODE-YYYY-####">
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="3"></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Case Type</button>
                </div>
            </div>
        `,
        'code-violations': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Violation Library</h2>
                    <p class="section-description">Configure violation codes and descriptions</p>
                    <button class="btn btn-primary" onclick="addViolation()">+ Add Violation</button>
                </div>
                <div class="card">
                    <h3>Violation Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Code Number <span class="required">*</span></label>
                            <input type="text" id="codeNumber" class="form-control" placeholder="e.g., 12.34.567">
                        </div>
                        <div class="form-group">
                            <label>Code Description</label>
                            <input type="text" id="codeDescription" class="form-control" placeholder="Brief description">
                        </div>
                        <div class="form-group">
                            <label>Code Category</label>
                            <select id="codeCategory" class="form-control">
                                <option>Select Category</option>
                                <option>Property Maintenance</option>
                                <option>Zoning</option>
                                <option>Building</option>
                                <option>Health & Safety</option>
                                <option>Environmental</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Default Priority</label>
                            <select id="codePriority" class="form-control">
                                <option>High</option>
                                <option>Medium</option>
                                <option>Low</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Code Text</label>
                            <textarea id="codeText" class="form-control" rows="4" placeholder="Full text of the code..."></textarea>
                        </div>
                        <div class="form-group full-width">
                            <label>Corrective Action</label>
                            <textarea id="correctiveAction" class="form-control" rows="3" placeholder="What needs to be done to correct this violation..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Violation</button>
                </div>
                <div class="card" style="margin-top: 1.5rem;">
                    <h3>Configured Violations</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Code Number</th>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th>Priority</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                        No violations configured yet. Add violations using the form above.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'code-workflow': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Workflow Configuration</h2>
                    <p class="section-description">Define workflow steps and actions for code cases</p>
                    <button class="btn btn-primary" onclick="addWorkflowStep()">+ Add Step</button>
                </div>
                <div class="card">
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Step/Action</th>
                                    <th>Name</th>
                                    <th>Priority</th>
                                    <th>Display Order</th>
                                    <th>Type</th>
                                    <th>Allow Redo</th>
                                    <th>Auto Fill</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Step</td>
                                    <td>Initial Complaint</td>
                                    <td>1</td>
                                    <td>1</td>
                                    <td>Intake</td>
                                    <td>✓</td>
                                    <td>-</td>
                                    <td>
                                        <button class="btn-icon">✏️</button>
                                        <button class="btn-icon">🗑️</button>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Step</td>
                                    <td>Investigation</td>
                                    <td>2</td>
                                    <td>2</td>
                                    <td>Field Visit</td>
                                    <td>✓</td>
                                    <td>-</td>
                                    <td>
                                        <button class="btn-icon">✏️</button>
                                        <button class="btn-icon">🗑️</button>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Action</td>
                                    <td>Issue Notice</td>
                                    <td>3</td>
                                    <td>3</td>
                                    <td>Notification</td>
                                    <td>-</td>
                                    <td>✓</td>
                                    <td>
                                        <button class="btn-icon">✏️</button>
                                        <button class="btn-icon">🗑️</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'code-inspections': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Inspections</h2>
                    <p class="section-description">Configure inspection types for code enforcement</p>
                    <button class="btn btn-primary" onclick="addInspection()">+ Add Inspection</button>
                </div>
                <div class="card">
                    <h3>Inspection Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Inspection Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Property Compliance Check">
                        </div>
                        <div class="form-group">
                            <label>Inspection Description</label>
                            <input type="text" class="form-control" placeholder="Brief description">
                        </div>
                        <div class="form-group">
                            <label>Prefix</label>
                            <input type="text" class="form-control" placeholder="e.g., PCC">
                        </div>
                        <div class="form-group">
                            <label>Department</label>
                            <select class="form-control">
                                <option>Code Enforcement</option>
                                <option>Building</option>
                                <option>Fire</option>
                                <option>Health</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Assignment Type</label>
                            <select class="form-control">
                                <option>Auto-Assign</option>
                                <option>Manual</option>
                                <option>Round Robin</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Recurring Cycle</label>
                            <select class="form-control">
                                <option>None</option>
                                <option>Weekly</option>
                                <option>Monthly</option>
                                <option>Quarterly</option>
                                <option>Annually</option>
                            </select>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Inspection</button>
                </div>
                <div class="card" style="margin-top: 1.5rem;">
                    <h3>Configured Inspections</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Department</th>
                                    <th>Assignment</th>
                                    <th>Recurring</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                        No inspections configured yet.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'code-documents': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Required Documents</h2>
                    <p class="section-description">Configure required documents for code cases</p>
                    <button class="btn btn-primary" onclick="addDocument()">+ Add Document</button>
                </div>
                <div class="card">
                    <h3>Document Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Document Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Property Photos">
                        </div>
                        <div class="form-group">
                            <label>Document Type</label>
                            <select class="form-control">
                                <option>Photo/Image</option>
                                <option>PDF</option>
                                <option>Word Document</option>
                                <option>Spreadsheet</option>
                                <option>Any</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Required For</label>
                            <select class="form-control">
                                <option>All Cases</option>
                                <option>Specific Violation Types</option>
                                <option>Investigation Phase</option>
                                <option>Enforcement Phase</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Required
                            </label>
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="2" placeholder="Description of what this document should contain..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Document</button>
                </div>
                <div class="card" style="margin-top: 1.5rem;">
                    <h3>Configured Documents</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Document Name</th>
                                    <th>Type</th>
                                    <th>Required For</th>
                                    <th>Required</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                        No documents configured yet.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'code-fees': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Fee Configuration</h2>
                    <p class="section-description">Configure fees for code enforcement cases</p>
                    <button class="btn btn-primary" onclick="addFee()">+ Add Fee</button>
                </div>
                <div class="card">
                    <h3>Fee Details</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Fee Name <span class="required">*</span></label>
                            <input type="text" id="feeName" class="form-control" placeholder="e.g., Reinspection Fee">
                            <div class="char-counter">
                                <span id="feeNameCounter">0</span> / 50 characters
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Fee Amount <span class="required">*</span></label>
                            <div class="input-group">
                                <span class="input-prefix">$</span>
                                <input type="number" class="form-control" placeholder="0.00" step="0.01">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Fee Type</label>
                            <select class="form-control">
                                <option>Flat Fee</option>
                                <option>Hourly</option>
                                <option>Daily</option>
                                <option>Per Violation</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Applied At</label>
                            <select class="form-control">
                                <option>Case Opening</option>
                                <option>Notice Issued</option>
                                <option>Reinspection</option>
                                <option>Hearing</option>
                                <option>Manual</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Fee Description</label>
                            <textarea class="form-control" rows="2" placeholder="When and why this fee is charged..."></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Fee</button>
                </div>
                <div class="card" style="margin-top: 1.5rem;">
                    <h3>Configured Fees</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Fee Name</th>
                                    <th>Amount</th>
                                    <th>Type</th>
                                    <th>Applied At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                        No fees configured yet.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `,
        'code-custom-fields': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Custom Fields</h2>
                    <p class="section-description">Define custom fields for code enforcement cases</p>
                    <button class="btn btn-primary" onclick="addCustomField()">+ Add Custom Field</button>
                </div>
                <div class="card">
                    <h3>Custom Field Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Field Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Complaint Source">
                        </div>
                        <div class="form-group">
                            <label>Field Type <span class="required">*</span></label>
                            <select class="form-control">
                                <option>Text</option>
                                <option>Number</option>
                                <option>Date</option>
                                <option>Dropdown</option>
                                <option>Multi-Select</option>
                                <option>Yes/No</option>
                                <option>Text Area</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Display Order</label>
                            <input type="number" class="form-control" value="1">
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Required Field
                            </label>
                        </div>
                        <div class="form-group full-width">
                            <label>Field Options (for dropdown/multi-select, one per line)</label>
                            <textarea class="form-control" rows="4" placeholder="Option 1&#10;Option 2&#10;Option 3"></textarea>
                        </div>
                        <div class="form-group full-width">
                            <label>Help Text</label>
                            <input type="text" class="form-control" placeholder="Guidance text for users">
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Custom Field</button>
                </div>
                <div class="card" style="margin-top: 1.5rem;">
                    <h3>Configured Custom Fields</h3>
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Field Name</th>
                                    <th>Type</th>
                                    <th>Required</th>
                                    <th>Display Order</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                                        No custom fields configured yet.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `
    };
    return sections[sectionId] || `<div class="page-container"><h2>Code Module - ${sectionId}</h2><p>Configuration section coming soon...</p></div>`;
}

function getEnvironmentalSectionContent(sectionId) {
    const moduleName = appState.currentModule ? appState.currentModule.name : 'Environmental Health';
    const sections = {
        'env-overview': `
            <div class="page-container">
                <div class="section-header">
                    <h2>${moduleName} - Overview</h2>
                    <p class="section-description">Configure environmental health inspections and violations</p>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🔍</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Inspection Types</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📚</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Violation Libraries</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">👁️</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Observation Types</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔧</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Corrective Actions</div>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <h3>Quick Start</h3>
                    <p style="color: var(--text-secondary);">Use the navigation on the left to configure each section of your Environmental Health module.</p>
                </div>
            </div>
        `,
        'env-inspection-types': `
            <div class="page-container">
                <div class="section-header">
                    <h2>Inspection Types</h2>
                    <p class="section-description">Configure environmental health inspection types</p>
                </div>
                <div class="card">
                    <h3>Inspection Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Inspection Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Food Service Inspection">
                        </div>
                        <div class="form-group">
                            <label>Prefix</label>
                            <input type="text" class="form-control" placeholder="e.g., FSI">
                        </div>
                        <div class="form-group">
                            <label>Recurrence Cycle</label>
                            <select class="form-control">
                                <option>Annual</option>
                                <option>Semi-Annual</option>
                                <option>Quarterly</option>
                                <option>Monthly</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Violation Library</label>
                            <select class="form-control">
                                <option>Select Library</option>
                            </select>
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="3"></textarea>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save Inspection Type</button>
                </div>
            </div>
        `
    };
    return sections[sectionId] || `<div class="page-container"><h2>Environmental Health - ${sectionId}</h2><p>Configuration section coming soon...</p></div>`;
}

function getLicensingSectionContent(sectionId) {
    const moduleName = appState.currentModule ? appState.currentModule.name : 'Business Licensing';
    const sections = {
        'lic-overview': `
            <div class="page-container">
                <div class="section-header">
                    <h2>${moduleName} - Overview</h2>
                    <p class="section-description">Configure business license types and renewals</p>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🎫</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">License Types</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⚙️</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Workflow Steps</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">💰</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Fees</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔄</div>
                        <div class="stat-content">
                            <div class="stat-value">0</div>
                            <div class="stat-label">Renewal Cycles</div>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <h3>Quick Start</h3>
                    <p style="color: var(--text-secondary);">Use the navigation on the left to configure each section of your Licensing module.</p>
                </div>
            </div>
        `,
        'lic-license-types': `
            <div class="page-container">
                <div class="section-header">
                    <h2>License Types</h2>
                    <p class="section-description">Configure business license types and workclasses</p>
                </div>
                <div class="card">
                    <h3>License Type Configuration</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label>License Type Name <span class="required">*</span></label>
                            <input type="text" class="form-control" placeholder="e.g., Food Service License">
                        </div>
                        <div class="form-group">
                            <label>Prefix</label>
                            <input type="text" class="form-control" placeholder="e.g., FSL">
                        </div>
                        <div class="form-group">
                            <label>Renewal Cycle</label>
                            <select class="form-control">
                                <option>Annual</option>
                                <option>Bi-Annual</option>
                                <option>Every 3 Years</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Early Renewal Buffer (Days)</label>
                            <input type="number" class="form-control" placeholder="30">
                        </div>
                        <div class="form-group full-width">
                            <label>Description</label>
                            <textarea class="form-control" rows="3"></textarea>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Allow Online Application
                            </label>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" style="margin-right: 0.5rem;">
                                Allow Online Renewal
                            </label>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="saveDraft()">Save License Type</button>
                </div>
            </div>
        `
    };
    return sections[sectionId] || `<div class="page-container"><h2>Licensing Module - ${sectionId}</h2><p>Configuration section coming soon...</p></div>`;
}

// Save Application Type - validates all required fields
function saveApplicationType() {
    // Get all form fields
    const formData = {
        name: document.querySelector('input[placeholder="e.g., Site Plan Review"]')?.value || '',
        abbreviation: document.querySelector('input[placeholder="e.g., SPR"]')?.value || '',
        category: document.querySelectorAll('.form-control')[2]?.value || '',
        reviewLevel: document.querySelectorAll('.form-control')[3]?.value || '',
        numberingScheme: document.querySelector('input[placeholder="e.g., SPR-YYYY-####"]')?.value || '',
        reviewPeriod: document.querySelector('input[placeholder="30"]')?.value || '',
        description: document.querySelector('textarea[placeholder*="Brief description"]')?.value || '',
        requiresPublicHearing: document.querySelectorAll('input[type="checkbox"]')[0]?.checked || false,
        requiresNeighborhoodNotice: document.querySelectorAll('input[type="checkbox"]')[1]?.checked || false
    };

    // Validate required fields
    if (!formData.name) {
        alert('Please enter an Application Type Name (required field)');
        return;
    }

    // Check if we have a current module
    if (!appState.currentModule) {
        alert('No module selected. Please select a module from the client dashboard.');
        return;
    }

    // Create application type object
    const appType = {
        id: Date.now(),
        ...formData,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
    };

    // Initialize data structure if needed
    if (!appState.currentModule.data) {
        appState.currentModule.data = {};
    }
    if (!appState.currentModule.data.applicationTypes) {
        appState.currentModule.data.applicationTypes = [];
    }

    // Add to module data
    appState.currentModule.data.applicationTypes.push(appType);

    // Find the module in the client's modules array and update it
    const moduleIndex = appState.currentClient.modules.findIndex(m => m.id === appState.currentModule.id);
    if (moduleIndex !== -1) {
        appState.currentClient.modules[moduleIndex] = appState.currentModule;
    }

    // Save to localStorage
    saveToLocalStorage();

    // Re-render the section to show the new item
    navigateToModuleSection('planning', 'planning-application-types');

    showSaveIndicator('✓ Application Type Saved');
}

// Add Application Type button - just shows message
function addApplicationType() {
    alert('Fill in all required fields in the form above, then click "Save Application Type" to add it to the list.');
}

function editApplicationType(id) {
    alert('Edit functionality coming soon. For now, you can delete and re-add the item.');
}

function deleteApplicationType(id) {
    if (!confirm('Are you sure you want to delete this application type?')) {
        return;
    }

    if (!appState.currentModule?.data?.applicationTypes) {
        return;
    }

    // Remove from array
    appState.currentModule.data.applicationTypes = appState.currentModule.data.applicationTypes.filter(
        item => item.id !== id
    );

    // Update in client modules
    const moduleIndex = appState.currentClient.modules.findIndex(m => m.id === appState.currentModule.id);
    if (moduleIndex !== -1) {
        appState.currentClient.modules[moduleIndex] = appState.currentModule;
    }

    // Save and refresh
    saveToLocalStorage();
    navigateToModuleSection('planning', 'planning-application-types');
    showSaveIndicator('✓ Application Type Deleted');
}

function addFee() {
    alert('Add Fee functionality coming soon. Use the form to configure fees.');
}

function addWorkflowStep() {
    alert('Add Workflow Step functionality coming soon.');
}

function addCriterion() {
    alert('Add Criterion functionality coming soon.');
}

function addSubmittal() {
    alert('Add Submittal functionality coming soon.');
}

function addMeetingType() {
    alert('Add Meeting Type functionality coming soon.');
}

function addCondition() {
    alert('Add Condition functionality coming soon.');
}

function addNotification() {
    alert('Add Notification functionality coming soon.');
}

function addCustomField() {
    alert('Add Custom Field functionality coming soon.');
}

function showAddModuleDialog() {
    // Check if a client is selected
    if (!appState.currentClient || !appState.currentClient.name) {
        alert('Please create or select a client first before adding modules.');
        return;
    }

    const dialogHTML = `
        <div id="addModuleDialog" class="dialog-overlay" onclick="closeDialog(event)">
            <div class="dialog-content" onclick="event.stopPropagation()">
                <div class="dialog-header">
                    <h3>Add Module to ${appState.currentClient.name}</h3>
                    <button class="dialog-close" onclick="closeDialog()">&times;</button>
                </div>
                <div class="dialog-body">
                    <div class="form-group">
                        <label>Module Type <span class="required">*</span></label>
                        <select id="newModuleType" class="form-control">
                            <option value="">Select Module Type</option>
                            <option value="permits">📋 Permit Module</option>
                            <option value="planning">🗺️ Planning & Zoning Module</option>
                            <option value="code">⚖️ Code Enforcement Module</option>
                            <option value="environmental">🌿 Environmental Health Module</option>
                            <option value="licensing">🎫 Business Licensing Module</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Module Name <span class="required">*</span></label>
                        <input type="text" id="newModuleName" class="form-control" placeholder="e.g., Building Permits, Residential Code">
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="newModuleDescription" class="form-control" rows="3" placeholder="Brief description of this module..."></textarea>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary" onclick="closeDialog()">Cancel</button>
                    <button class="btn btn-primary" onclick="addModule()">Add Module</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', dialogHTML);
}

function addModule() {
    const type = document.getElementById('newModuleType').value;
    const name = document.getElementById('newModuleName').value;
    const description = document.getElementById('newModuleDescription').value;

    if (!type || !name) {
        alert('Please fill in all required fields.');
        return;
    }

    const icons = {
        'permits': '📋',
        'planning': '🗺️',
        'code': '⚖️',
        'environmental': '🌿',
        'licensing': '🎫'
    };

    const moduleId = addModuleToClient(type, name, icons[type]);

    // Add description to the module
    const module = appState.currentClient.modules.find(m => m.id === moduleId);
    if (module) {
        module.description = description;
        module.data = {};
        module.createdAt = new Date().toISOString();
        module.lastModified = new Date().toISOString();
    }

    console.log('Added module:', moduleId);

    // Save to localStorage
    saveToLocalStorage();

    // Close dialog and refresh dashboard
    closeDialog();
    showClientDashboard();
}
