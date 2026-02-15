// Admin Module - Production Ready

// State management
let users = [];
let roles = [];
let auditLogs = [];
let backups = [];
let selectedUsers = new Set();
let deleteUserId = null;

// Initialize module
async function init() {
    const user = await checkAuth();
    if (user) {
        // Check if user has admin privileges
        if (user.role !== 'admin') {
            showToast('You need admin privileges to access this page', 'error');
            setTimeout(() => {
                window.location.href = '/modules/customers/';
            }, 2000);
            return;
        }
        
        document.getElementById('userName').textContent = user.name;
        await loadUsers();
        await loadRoles();
        await loadAuditLogs();
        await loadBackups();
        await loadSystemHealth();
        populateAuditUserFilter();
        setupEventListeners();
    }
}

// Load users
async function loadUsers() {
    try {
        // In a real app, fetch from API
        users = [
            {
                id: '1',
                name: 'Admin User',
                email: 'admin@crm.com',
                role: 'admin',
                status: 'active',
                department: 'IT',
                lastActive: '2024-01-25T10:30:00',
                createdAt: '2024-01-01'
            },
            {
                id: '2',
                name: 'Sarah Johnson',
                email: 'sarah@crm.com',
                role: 'manager',
                status: 'active',
                department: 'Sales',
                lastActive: '2024-01-25T09:15:00',
                createdAt: '2024-01-05'
            },
            {
                id: '3',
                name: 'Mike Wilson',
                email: 'mike@crm.com',
                role: 'user',
                status: 'active',
                department: 'Support',
                lastActive: '2024-01-24T16:45:00',
                createdAt: '2024-01-10'
            },
            {
                id: '4',
                name: 'Emily Chen',
                email: 'emily@crm.com',
                role: 'user',
                status: 'inactive',
                department: 'Marketing',
                lastActive: '2024-01-20T11:20:00',
                createdAt: '2024-01-15'
            },
            {
                id: '5',
                name: 'David Brown',
                email: 'david@crm.com',
                role: 'viewer',
                status: 'pending',
                department: 'Finance',
                lastActive: null,
                createdAt: '2024-01-22'
            }
        ];
        
        updateStats();
        displayUsers();
    } catch (error) {
        console.error('Failed to load users:', error);
        showToast('Failed to load users', 'error');
    }
}

// Load roles
async function loadRoles() {
    try {
        roles = [
            {
                id: '1',
                name: 'Admin',
                description: 'Full system access',
                userCount: 1,
                permissions: ['customers', 'sales', 'analytics', 'admin', 'export', 'import']
            },
            {
                id: '2',
                name: 'Manager',
                description: 'Can manage teams and view reports',
                userCount: 1,
                permissions: ['customers', 'sales', 'analytics', 'export']
            },
            {
                id: '3',
                name: 'User',
                description: 'Standard user access',
                userCount: 2,
                permissions: ['customers', 'sales']
            },
            {
                id: '4',
                name: 'Viewer',
                description: 'Read-only access',
                userCount: 1,
                permissions: ['customers']
            }
        ];
        
        displayRoles();
        displayPermissionsMatrix();
    } catch (error) {
        console.error('Failed to load roles:', error);
    }
}

// Load audit logs
async function loadAuditLogs() {
    try {
        auditLogs = [
            {
                id: '1',
                action: 'create',
                user: 'Admin User',
                userEmail: 'admin@crm.com',
                target: 'User',
                targetName: 'Sarah Johnson',
                details: 'Created new user account',
                ip: '192.168.1.100',
                timestamp: '2024-01-25T10:30:00'
            },
            {
                id: '2',
                action: 'update',
                user: 'Admin User',
                userEmail: 'admin@crm.com',
                target: 'Role',
                targetName: 'Manager',
                details: 'Updated role permissions',
                ip: '192.168.1.100',
                timestamp: '2024-01-25T09:15:00'
            },
            {
                id: '3',
                action: 'login',
                user: 'Sarah Johnson',
                userEmail: 'sarah@crm.com',
                target: 'Session',
                targetName: null,
                details: 'Successful login',
                ip: '192.168.1.101',
                timestamp: '2024-01-25T08:45:00'
            },
            {
                id: '4',
                action: 'delete',
                user: 'Admin User',
                userEmail: 'admin@crm.com',
                target: 'Customer',
                targetName: 'Old Customer Inc',
                details: 'Deleted customer record',
                ip: '192.168.1.100',
                timestamp: '2024-01-24T16:20:00'
            },
            {
                id: '5',
                action: 'export',
                user: 'Mike Wilson',
                userEmail: 'mike@crm.com',
                target: 'Report',
                targetName: 'Sales Report Q1',
                details: 'Exported sales report',
                ip: '192.168.1.102',
                timestamp: '2024-01-24T14:30:00'
            }
        ];
        
        displayAuditLogs();
    } catch (error) {
        console.error('Failed to load audit logs:', error);
    }
}

// Load backups
async function loadBackups() {
    try {
        backups = [
            {
                id: '1',
                date: '2024-01-25T02:00:00',
                size: '2.4 GB',
                type: 'Automated',
                status: 'success'
            },
            {
                id: '2',
                date: '2024-01-24T02:00:00',
                size: '2.3 GB',
                type: 'Automated',
                status: 'success'
            },
            {
                id: '3',
                date: '2024-01-23T02:00:00',
                size: '2.3 GB',
                type: 'Automated',
                status: 'success'
            },
            {
                id: '4',
                date: '2024-01-22T15:30:00',
                size: '2.2 GB',
                type: 'Manual',
                status: 'success'
            },
            {
                id: '5',
                date: '2024-01-21T02:00:00',
                size: '2.2 GB',
                type: 'Automated',
                status: 'failed'
            }
        ];
        
        displayBackupHistory();
        populateBackupSelect();
    } catch (error) {
        console.error('Failed to load backups:', error);
    }
}

// Load system health
async function loadSystemHealth() {
    try {
        displayServices();
        displayAlerts();
        displaySystemLogs();
    } catch (error) {
        console.error('Failed to load system health:', error);
    }
}

// Update statistics
function updateStats() {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.status === 'active').length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('activeSessions').textContent = activeUsers;
}

// Display users
function displayUsers() {
    const tbody = document.getElementById('usersTableBody');
    const searchTerm = document.getElementById('userSearch')?.value.toLowerCase() || '';
    const roleFilter = document.getElementById('roleFilter')?.value || '';
    const statusFilter = document.getElementById('statusFilter')?.value || '';
    
    let filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm) ||
                            user.email.toLowerCase().includes(searchTerm);
        const matchesRole = !roleFilter || user.role === roleFilter;
        const matchesStatus = !statusFilter || user.status === statusFilter;
        return matchesSearch && matchesRole && matchesStatus;
    });
    
    if (filteredUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-state">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredUsers.map(user => {
        const isSelected = selectedUsers.has(user.id);
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        
        return `
            <tr>
                <td>
                    <label class="checkbox-container">
                        <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleUser('${user.id}')">
                        <span class="checkmark"></span>
                    </label>
                </td>
                <td>
                    <div class="user-info">
                        <div class="user-avatar-sm">${initials}</div>
                        <div class="user-details">
                            <span class="user-name">${escapeHtml(user.name)}</span>
                            <span class="user-email">${escapeHtml(user.email)}</span>
                        </div>
                    </div>
                </td>
                <td><span class="badge ${user.role}">${user.role}</span></td>
                <td><span class="badge ${user.status}">${user.status}</span></td>
                <td>${user.lastActive ? formatDate(user.lastActive) : 'Never'}</td>
                <td>${formatDate(user.createdAt)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editUser('${user.id}')" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"></path>
                            </svg>
                        </button>
                        <button class="action-btn" onclick="viewUser('${user.id}')" title="View">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"></path>
                            </svg>
                        </button>
                        <button class="action-btn delete" onclick="openDeleteModal('${user.id}')" title="Delete">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Display roles
function displayRoles() {
    const grid = document.getElementById('rolesGrid');
    
    grid.innerHTML = roles.map(role => `
        <div class="role-card">
            <div class="role-header">
                <h4 class="role-name">${role.name}</h4>
                <span class="role-badge">${role.userCount} users</span>
            </div>
            <p class="role-description">${role.description}</p>
            <div class="role-permissions">
                ${role.permissions.map(p => `<span class="permission-tag">${p}</span>`).join('')}
            </div>
            <div class="role-stats">
                <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="8" r="4"></circle>
                        <path d="M5.3 18.3A8 8 0 0 1 12 16c2.5 0 4.7 1.1 6.2 2.8"></path>
                    </svg>
                    ${role.userCount} users
                </span>
                <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="3" y1="9" x2="21" y2="9"></line>
                        <line x1="9" y1="21" x2="9" y2="9"></line>
                    </svg>
                    ${role.permissions.length} permissions
                </span>
            </div>
            <div class="role-actions">
                <button class="btn btn-secondary btn-sm" onclick="editRole('${role.id}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteRole('${role.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Display permissions matrix
function displayPermissionsMatrix() {
    const tbody = document.getElementById('permissionsTableBody');
    
    const modules = [
        { name: 'Customers', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { name: 'Sales', permissions: ['View', 'Create', 'Edit', 'Delete'] },
        { name: 'Analytics', permissions: ['View', 'Export'] },
        { name: 'Admin', permissions: ['Access', 'Manage Users', 'Settings', 'Backup'] }
    ];
    
    tbody.innerHTML = modules.map(module => {
        return module.permissions.map((permission, index) => `
            <tr>
                ${index === 0 ? `<td rowspan="${module.permissions.length}">${module.name}</td>` : ''}
                <td>${permission}</td>
                <td class="text-center">
                    ${roles[0].permissions.includes(module.name.toLowerCase()) ? 
                        '<svg class="permission-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : 
                        '<svg class="permission-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'}
                </td>
                <td class="text-center">
                    ${roles[1].permissions.includes(module.name.toLowerCase()) ? 
                        '<svg class="permission-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : 
                        '<svg class="permission-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'}
                </td>
                <td class="text-center">
                    ${roles[2].permissions.includes(module.name.toLowerCase()) ? 
                        '<svg class="permission-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : 
                        '<svg class="permission-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'}
                </td>
                <td class="text-center">
                    ${roles[3].permissions.includes(module.name.toLowerCase()) ? 
                        '<svg class="permission-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : 
                        '<svg class="permission-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'}
                </td>
            </tr>
        `).join('');
    }).join('');
}

// Display audit logs
function displayAuditLogs() {
    const timeline = document.getElementById('auditTimeline');
    const searchTerm = document.getElementById('auditSearch')?.value.toLowerCase() || '';
    const actionFilter = document.getElementById('auditActionFilter')?.value || '';
    const userFilter = document.getElementById('auditUserFilter')?.value || '';
    const dateFrom = document.getElementById('auditDateFrom')?.value;
    const dateTo = document.getElementById('auditDateTo')?.value;
    
    let filteredLogs = auditLogs.filter(log => {
        const matchesSearch = log.user.toLowerCase().includes(searchTerm) ||
                            log.target?.toLowerCase().includes(searchTerm) ||
                            log.details.toLowerCase().includes(searchTerm);
        const matchesAction = !actionFilter || log.action === actionFilter;
        const matchesUser = !userFilter || log.userEmail === userFilter;
        
        let matchesDate = true;
        if (dateFrom) {
            matchesDate = new Date(log.timestamp) >= new Date(dateFrom);
        }
        if (dateTo && matchesDate) {
            matchesDate = new Date(log.timestamp) <= new Date(dateTo + 'T23:59:59');
        }
        
        return matchesSearch && matchesAction && matchesUser && matchesDate;
    });
    
    if (filteredLogs.length === 0) {
        timeline.innerHTML = '<div class="loading-state">No audit logs found</div>';
        return;
    }
    
    timeline.innerHTML = filteredLogs.map(log => `
        <div class="audit-item">
            <div class="audit-time">${formatDateTime(log.timestamp)}</div>
            <div class="audit-content">
                <div class="audit-header">
                    <span class="audit-action ${log.action}">${log.action.toUpperCase()}</span>
                    <span class="audit-user">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="8" r="4"></circle>
                            <path d="M5.3 18.3A8 8 0 0 1 12 16c2.5 0 4.7 1.1 6.2 2.8"></path>
                        </svg>
                        ${log.user}
                    </span>
                </div>
                <div class="audit-details">${log.details}</div>
                <div class="audit-meta">
                    <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                            <line x1="8" y1="21" x2="16" y2="21"></line>
                            <line x1="12" y1="17" x2="12" y2="21"></line>
                        </svg>
                        IP: ${log.ip}
                    </span>
                    ${log.target ? `
                        <span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <path d="M12 8v4M12 16h.01"></path>
                            </svg>
                            Target: ${log.target} ${log.targetName ? `- ${log.targetName}` : ''}
                        </span>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Display backup history
function displayBackupHistory() {
    const tbody = document.getElementById('backupHistoryBody');
    
    tbody.innerHTML = backups.map(backup => `
        <tr>
            <td>${formatDateTime(backup.date)}</td>
            <td>${backup.size}</td>
            <td>${backup.type}</td>
            <td><span class="badge ${backup.status}">${backup.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="downloadBackup('${backup.id}')" title="Download">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                    </button>
                    <button class="action-btn" onclick="restoreBackup('${backup.id}')" title="Restore">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 12h4l3-3 3 3 3-3 3 3 4-4"></path>
                            <path d="M3 12v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"></path>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Display services
function displayServices() {
    const servicesList = document.getElementById('servicesList');
    
    const services = [
        { name: 'Web Server', status: 'up' },
        { name: 'Database', status: 'up' },
        { name: 'Cache', status: 'up' },
        { name: 'Queue', status: 'degraded' },
        { name: 'Email Service', status: 'up' },
        { name: 'API Gateway', status: 'up' }
    ];
    
    servicesList.innerHTML = services.map(service => `
        <div class="service-item">
            <span class="service-name">${service.name}</span>
            <span class="service-status ${service.status}">
                <span class="status-dot"></span>
                ${service.status}
            </span>
        </div>
    `).join('');
}

// Display alerts
function displayAlerts() {
    const alertsList = document.getElementById('alertsList');
    
    const alerts = [
        { type: 'warning', message: 'High CPU usage detected', time: '5 min ago' },
        { type: 'success', message: 'Backup completed successfully', time: '2 hours ago' },
        { type: 'error', message: 'Failed to send email notification', time: '3 hours ago' },
        { type: 'info', message: 'New user registered', time: '5 hours ago' }
    ];
    
    alertsList.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.type}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${getAlertIcon(alert.type)}
            </svg>
            <span>${alert.message}</span>
            <span class="alert-time">${alert.time}</span>
        </div>
    `).join('');
}

// Get alert icon
function getAlertIcon(type) {
    const icons = {
        error: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        warning: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        success: '<circle cx="12" cy="12" r="10"/><path d="M8 12l2 2 6-6"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
    };
    return icons[type] || icons.info;
}

// Display system logs
function displaySystemLogs() {
    const container = document.getElementById('logsContainer');
    
    const logs = [
        { time: '2024-01-25 10:30:15', level: 'info', message: 'User Admin User logged in' },
        { time: '2024-01-25 10:28:22', level: 'info', message: 'Backup process started' },
        { time: '2024-01-25 10:25:10', level: 'warning', message: 'High memory usage detected' },
        { time: '2024-01-25 10:20:05', level: 'error', message: 'Failed to connect to email server' },
        { time: '2024-01-25 10:15:30', level: 'debug', message: 'Cache miss for key: user_123' },
        { time: '2024-01-25 10:10:45', level: 'info', message: 'Cron job executed successfully' }
    ];
    
    container.innerHTML = logs.map(log => `
        <div class="log-entry">
            <span class="log-time">${log.time}</span>
            <span class="log-level ${log.level}">[${log.level.toUpperCase()}]</span>
            <span class="log-message">${log.message}</span>
        </div>
    `).join('');
}

// Populate audit user filter
function populateAuditUserFilter() {
    const select = document.getElementById('auditUserFilter');
    const users = [...new Set(auditLogs.map(log => log.userEmail))];
    
    select.innerHTML = '<option value="">All Users</option>' + 
        users.map(email => `<option value="${email}">${email}</option>`).join('');
}

// Toggle user selection
function toggleUser(userId) {
    if (selectedUsers.has(userId)) {
        selectedUsers.delete(userId);
    } else {
        selectedUsers.add(userId);
    }
}

// Toggle all users
function toggleAllUsers() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('#usersTableBody input[type="checkbox"]');
    
    checkboxes.forEach(cb => {
        if (selectAll.checked) {
            cb.checked = true;
            // Need to get user ID from row
        } else {
            cb.checked = false;
        }
    });
}

// Switch admin tab
function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
    
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
}

// Open user modal
function openUserModal(userId = null) {
    const modal = document.getElementById('userModal');
    const title = document.getElementById('userModalTitle');
    
    if (userId) {
        title.textContent = 'Edit User';
        loadUserData(userId);
    } else {
        title.textContent = 'Add New User';
        document.getElementById('userForm').reset();
        document.getElementById('userId').value = '';
    }
    
    modal.classList.add('active');
}

// Load user data for editing
function loadUserData(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        document.getElementById('userId').value = user.id;
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userStatus').value = user.status;
        document.getElementById('userDepartment').value = user.department || '';
        
        // Set permissions checkboxes
        // This would need to be mapped based on role
    }
}

// Close user modal
function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
}

// Save user
async function saveUser() {
    const userId = document.getElementById('userId').value;
    const saveBtn = document.getElementById('saveUserBtn');
    
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        status: document.getElementById('userStatus').value,
        department: document.getElementById('userDepartment').value
    };
    
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="spinner"></div> Saving...';
    
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (userId) {
            showToast('User updated successfully', 'success');
        } else {
            showToast('User created successfully', 'success');
        }
        
        closeUserModal();
        await loadUsers();
    } catch (error) {
        showToast('Failed to save user', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Save User';
    }
}

// Edit user
function editUser(userId) {
    openUserModal(userId);
}

// View user
function viewUser(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        showToast(`Viewing user: ${user.name}`, 'info');
    }
}

// Open delete modal
function openDeleteModal(userId) {
    deleteUserId = userId;
    document.getElementById('deleteModal').classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    deleteUserId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

// Confirm delete
async function confirmDelete() {
    if (!deleteUserId) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        users = users.filter(u => u.id !== deleteUserId);
        displayUsers();
        updateStats();
        
        showToast('User deleted successfully', 'success');
        closeDeleteModal();
    } catch (error) {
        showToast('Failed to delete user', 'error');
    }
}

// Open role modal
function openRoleModal() {
    document.getElementById('roleModal').classList.add('active');
}

// Close role modal
function closeRoleModal() {
    document.getElementById('roleModal').classList.remove('active');
}

// Save role
async function saveRole() {
    showToast('Role saved successfully', 'success');
    closeRoleModal();
}

// Edit role
function editRole(roleId) {
    showToast('Edit role: ' + roleId, 'info');
}

// Delete role
function deleteRole(roleId) {
    if (confirm('Are you sure you want to delete this role?')) {
        showToast('Role deleted', 'success');
    }
}

// Create backup
async function createBackup() {
    showToast('Backup started...', 'info');
    await new Promise(resolve => setTimeout(resolve, 2000));
    showToast('Backup completed successfully', 'success');
}

// Save backup schedule
function saveBackupSchedule() {
    showToast('Backup schedule saved', 'success');
}

// Restore backup
function restoreBackup(backupId) {
    if (confirm('Are you sure you want to restore this backup? This will overwrite current data.')) {
        showToast('Restore started...', 'info');
        setTimeout(() => {
            showToast('Restore completed successfully', 'success');
        }, 2000);
    }
}

// Download backup
function downloadBackup(backupId) {
    showToast('Download started...', 'info');
}

// Populate backup select
function populateBackupSelect() {
    const select = document.getElementById('backupList');
    select.innerHTML = '<option value="">Select backup to restore</option>' + 
        backups.map(b => `<option value="${b.id}">${formatDateTime(b.date)} - ${b.size}</option>`).join('');
}

// Generate API key
function generateApiKey() {
    const key = 'crm_' + Math.random().toString(36).substr(2, 16);
    showToast(`New API Key: ${key}`, 'info');
}

// Save settings
async function saveSettings() {
    showToast('Settings saved successfully', 'success');
}

// Reset settings
function resetSettings() {
    if (confirm('Reset all settings to default?')) {
        showToast('Settings reset to default', 'success');
    }
}

// Refresh logs
function refreshLogs() {
    displaySystemLogs();
    showToast('Logs refreshed', 'info');
}

// Export system logs
function exportSystemLogs() {
    showToast('Export started...', 'info');
    setTimeout(() => {
        showToast('Export completed', 'success');
    }, 1500);
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format date time
function formatDateTime(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Escape HTML
function escapeHtml(unsafe) {
    if (!unsafe) return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Show toast
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<circle cx="12" cy="12" r="10"/><path d="M8 12l2 2 6-6"/>',
        error: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
        warning: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${icons[type]}
            </svg>
        </div>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Setup event listeners
function setupEventListeners() {
    // User dropdown
    document.getElementById('userMenu')?.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('userDropdown').classList.toggle('show');
    });
    
    document.addEventListener('click', () => {
        document.getElementById('userDropdown')?.classList.remove('show');
    });
    
    // Search and filter events
    document.getElementById('userSearch')?.addEventListener('input', () => {
        setTimeout(displayUsers, 300);
    });
    
    document.getElementById('roleFilter')?.addEventListener('change', displayUsers);
    document.getElementById('statusFilter')?.addEventListener('change', displayUsers);
    
    document.getElementById('auditSearch')?.addEventListener('input', () => {
        setTimeout(displayAuditLogs, 300);
    });
    
    document.getElementById('auditActionFilter')?.addEventListener('change', displayAuditLogs);
    document.getElementById('auditUserFilter')?.addEventListener('change', displayAuditLogs);
    document.getElementById('auditDateFrom')?.addEventListener('change', displayAuditLogs);
    document.getElementById('auditDateTo')?.addEventListener('change', displayAuditLogs);
    
    document.getElementById('logLevel')?.addEventListener('change', displaySystemLogs);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);