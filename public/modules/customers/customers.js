// State management
let customers = [];
let filteredCustomers = [];
let selectedCustomers = new Set();
let currentPage = 1;
let pageSize = 10;
let sortField = 'name';
let sortDirection = 'asc';
let deleteCustomerId = null;

// Initialize module
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = user.name;
        loadCustomers();
        setupEventListeners();
    }
}

// Load customers
async function loadCustomers() {
    showLoading();
    try {
        customers = await apiCall('/customers');
        filteredCustomers = [...customers];
        applyFilters();
        updateStats();
        hideLoading();
    } catch (error) {
        console.error('Failed to load customers:', error);
        showToast('Failed to load customers', 'error');
        hideLoading();
    }
}

// Apply filters and sorting
function applyFilters() {
    const searchTerm = document.getElementById('customerSearch').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    filteredCustomers = customers.filter(customer => {
        const matchesSearch = 
            customer.name.toLowerCase().includes(searchTerm) ||
            customer.email.toLowerCase().includes(searchTerm) ||
            (customer.company && customer.company.toLowerCase().includes(searchTerm)) ||
            (customer.phone && customer.phone.includes(searchTerm));
        
        const matchesType = !typeFilter || customer.type === typeFilter;
        const matchesStatus = !statusFilter || customer.status === statusFilter;
        
        return matchesSearch && matchesType && matchesStatus;
    });
    
    // Apply sorting
    filteredCustomers.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (sortField === 'name') {
            aVal = a.name.toLowerCase();
            bVal = b.name.toLowerCase();
        }
        
        if (sortField === 'lastContact') {
            aVal = new Date(a.lastContact || 0);
            bVal = new Date(b.lastContact || 0);
        }
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    updatePagination();
    displayCustomers();
}

// Update statistics
function updateStats() {
    const total = customers.length;
    const active = customers.filter(c => c.status === 'active').length;
    const vip = customers.filter(c => c.type === 'vip').length;
    const newThisMonth = customers.filter(c => {
        const created = new Date(c.createdAt);
        const now = new Date();
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length;
    
    document.getElementById('totalCustomers').textContent = total;
    document.getElementById('activeCustomers').textContent = active;
    document.getElementById('vipCustomers').textContent = vip;
    document.getElementById('newCustomers').textContent = newThisMonth;
}

// Display customers with pagination
function displayCustomers() {
    const tableBody = document.getElementById('customersTableBody');
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageCustomers = filteredCustomers.slice(start, end);
    
    if (pageCustomers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="1">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M12 8v4M12 16h.01"></path>
                    </svg>
                    <p>No customers found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = pageCustomers.map(customer => {
        const isSelected = selectedCustomers.has(customer.id);
        const initials = customer.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        
        return `
            <tr class="${isSelected ? 'selected' : ''}">
                <td>
                    <label class="checkbox-container">
                        <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSelect('${customer.id}')">
                        <span class="checkmark"></span>
                    </label>
                </td>
                <td>
                    <div class="customer-info">
                        <div class="customer-avatar">${initials}</div>
                        <div class="customer-details">
                            <span class="customer-name">${escapeHtml(customer.name)}</span>
                            <span class="customer-email">${escapeHtml(customer.email)}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="contact-info">
                        <span class="contact-phone">${customer.phone || '-'}</span>
                        <span class="contact-email">${escapeHtml(customer.email)}</span>
                    </div>
                </td>
                <td>${escapeHtml(customer.company || '-')}</td>
                <td><span class="badge ${customer.type}">${customer.type}</span></td>
                <td><span class="badge ${customer.status}">${customer.status}</span></td>
                <td>${formatDate(customer.lastContact)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="viewCustomer('${customer.id}')" title="View">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"></path>
                            </svg>
                        </button>
                        <button class="action-btn" onclick="editCustomer('${customer.id}')" title="Edit">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"></path>
                            </svg>
                        </button>
                        <button class="action-btn delete" onclick="openDeleteModal('${customer.id}', '${escapeHtml(customer.name)}')" title="Delete">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    updatePaginationInfo();
}

// Toggle select all
function toggleAll() {
    const selectAll = document.getElementById('selectAll');
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageCustomers = filteredCustomers.slice(start, end);
    
    if (selectAll.checked) {
        pageCustomers.forEach(c => selectedCustomers.add(c.id));
    } else {
        pageCustomers.forEach(c => selectedCustomers.delete(c.id));
    }
    
    displayCustomers();
    updateBulkActions();
}

// Toggle single select
function toggleSelect(customerId) {
    if (selectedCustomers.has(customerId)) {
        selectedCustomers.delete(customerId);
    } else {
        selectedCustomers.add(customerId);
    }
    
    updateBulkActions();
    
    // Update select all checkbox
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageCustomers = filteredCustomers.slice(start, end);
    const allSelected = pageCustomers.every(c => selectedCustomers.has(c.id));
    document.getElementById('selectAll').checked = allSelected;
}

// Update bulk actions visibility
function updateBulkActions() {
    const bulkActions = document.getElementById('bulkActions');
    const selectedCount = document.getElementById('selectedCount');
    
    if (selectedCustomers.size > 0) {
        selectedCount.textContent = `${selectedCustomers.size} item${selectedCustomers.size > 1 ? 's' : ''} selected`;
        bulkActions.style.display = 'flex';
    } else {
        bulkActions.style.display = 'none';
    }
}

// Bulk edit
function bulkEdit() {
    if (selectedCustomers.size === 0) return;
    
    const selectedIds = Array.from(selectedCustomers);
    const selectedCustomersData = customers.filter(c => selectedIds.includes(c.id));
    
    // Show bulk edit modal (simplified for demo)
    alert(`Bulk edit ${selectedCustomers.size} customers. This would open a bulk edit interface.`);
}

// Bulk export
function bulkExport() {
    if (selectedCustomers.size === 0) return;
    
    const selectedIds = Array.from(selectedCustomers);
    const selectedCustomersData = customers.filter(c => selectedIds.includes(c.id));
    
    // Create CSV
    const csv = convertToCSV(selectedCustomersData);
    downloadFile('customers.csv', csv);
    
    showToast(`Exported ${selectedCustomers.size} customers`, 'success');
}

// Bulk delete
function bulkDelete() {
    if (selectedCustomers.size === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedCustomers.size} customers?`)) {
        // In a real app, you'd make API calls for each
        showToast(`Deleted ${selectedCustomers.size} customers`, 'success');
        selectedCustomers.clear();
        loadCustomers();
    }
}

// Export all customers
function exportCustomers() {
    const csv = convertToCSV(filteredCustomers);
    downloadFile('customers.csv', csv);
    showToast(`Exported ${filteredCustomers.length} customers`, 'success');
}

// Convert to CSV
function convertToCSV(data) {
    const headers = ['Name', 'Email', 'Phone', 'Company', 'Type', 'Status', 'Created', 'Last Contact'];
    const rows = data.map(c => [
        c.name,
        c.email,
        c.phone || '',
        c.company || '',
        c.type,
        c.status,
        new Date(c.createdAt).toLocaleDateString(),
        c.lastContact ? new Date(c.lastContact).toLocaleDateString() : ''
    ]);
    
    return [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
}

// Download file
function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// Pagination functions
function updatePagination() {
    const totalPages = Math.ceil(filteredCustomers.length / pageSize);
    const pageNumbers = document.getElementById('pageNumbers');
    
    let pages = [];
    for (let i = 1; i <= totalPages; i++) {
        if (
            i === 1 ||
            i === totalPages ||
            (i >= currentPage - 2 && i <= currentPage + 2)
        ) {
            pages.push(i);
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
        }
    }
    
    pageNumbers.innerHTML = pages.map(page => {
        if (page === '...') {
            return '<span class="pagination-ellipsis">...</span>';
        }
        return `<button class="page-number ${page === currentPage ? 'active' : ''}" onclick="goToPage(${page})">${page}</button>`;
    }).join('');
    
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages;
}

function updatePaginationInfo() {
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, filteredCustomers.length);
    document.getElementById('showingStart').textContent = filteredCustomers.length ? start : 0;
    document.getElementById('showingEnd').textContent = end;
    document.getElementById('totalItems').textContent = filteredCustomers.length;
}

function changePage(direction) {
    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < Math.ceil(filteredCustomers.length / pageSize)) {
        currentPage++;
    }
    displayCustomers();
    updatePagination();
}

function goToPage(page) {
    currentPage = page;
    displayCustomers();
    updatePagination();
}

function changePageSize() {
    pageSize = parseInt(document.getElementById('pageSize').value);
    currentPage = 1;
    displayCustomers();
    updatePagination();
}

// Reset filters
function resetFilters() {
    document.getElementById('customerSearch').value = '';
    document.getElementById('typeFilter').value = '';
    document.getElementById('statusFilter').value = '';
    applyFilters();
}

// Refresh data
function refreshData() {
    loadCustomers();
    showToast('Data refreshed', 'info');
}

// View customer
function viewCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        // In a real app, you'd open a detailed view modal
        showToast(`Viewing customer: ${customer.name}`, 'info');
    }
}

// Edit customer
function editCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        openCustomerModal(customerId);
    }
}

// Open customer modal
function openCustomerModal(customerId = null) {
    const modal = document.getElementById('customerModal');
    const title = document.getElementById('modalTitle');
    
    if (customerId) {
        title.textContent = 'Edit Customer';
        loadCustomerData(customerId);
    } else {
        title.textContent = 'Add New Customer';
        document.getElementById('customerForm').reset();
        document.getElementById('customerId').value = '';
    }
    
    modal.classList.add('active');
}

// Load customer data for editing
function loadCustomerData(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        document.getElementById('customerId').value = customer.id;
        document.getElementById('customerName').value = customer.name;
        document.getElementById('customerEmail').value = customer.email;
        document.getElementById('customerPhone').value = customer.phone || '';
        document.getElementById('customerCompany').value = customer.company || '';
        document.getElementById('customerAddress').value = customer.address || '';
        document.getElementById('customerType').value = customer.type || 'regular';
        document.getElementById('customerStatus').value = customer.status || 'active';
        document.getElementById('customerTags').value = (customer.tags || []).join(', ');
        document.getElementById('customerNotes').value = customer.notes || '';
    }
}

// Save customer
async function saveCustomer() {
    const customerId = document.getElementById('customerId').value;
    const saveBtn = document.getElementById('saveCustomerBtn');
    
    // Validate form
    if (!validateCustomerForm()) {
        return;
    }
    
    const customerData = {
        name: document.getElementById('customerName').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        phone: document.getElementById('customerPhone').value.trim(),
        company: document.getElementById('customerCompany').value.trim(),
        address: document.getElementById('customerAddress').value.trim(),
        type: document.getElementById('customerType').value,
        status: document.getElementById('customerStatus').value,
        tags: document.getElementById('customerTags').value.split(',').map(t => t.trim()).filter(t => t),
        notes: document.getElementById('customerNotes').value.trim()
    };

    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="spinner"></div> Saving...';

    try {
        let result;
        if (customerId) {
            result = await apiCall(`/customers/${customerId}`, 'PUT', customerData);
        } else {
            result = await apiCall('/customers', 'POST', customerData);
        }

        if (result.error) {
            showToast(result.error, 'error');
        } else {
            closeCustomerModal();
            loadCustomers();
            showToast(customerId ? 'Customer updated successfully' : 'Customer created successfully', 'success');
        }
    } catch (error) {
        console.error('Failed to save customer:', error);
        showToast('Failed to save customer', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Save Customer';
    }
}

// Validate customer form
function validateCustomerForm() {
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    
    if (!name) {
        showToast('Name is required', 'error');
        return false;
    }
    
    if (!email) {
        showToast('Email is required', 'error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address', 'error');
        return false;
    }
    
    return true;
}

// Open delete modal
function openDeleteModal(customerId, customerName) {
    deleteCustomerId = customerId;
    document.getElementById('deleteCustomerName').textContent = customerName;
    document.getElementById('deleteModal').classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    deleteCustomerId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

// Confirm delete
async function confirmDelete() {
    if (!deleteCustomerId) return;
    
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<div class="spinner"></div> Deleting...';
    
    try {
        const result = await apiCall(`/customers/${deleteCustomerId}`, 'DELETE');
        
        if (result.success) {
            closeDeleteModal();
            loadCustomers();
            showToast('Customer deleted successfully', 'success');
        } else {
            showToast(result.error || 'Failed to delete customer', 'error');
        }
    } catch (error) {
        console.error('Failed to delete customer:', error);
        showToast('Failed to delete customer', 'error');
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = 'Delete Customer';
    }
}

// Close customer modal
function closeCustomerModal() {
    document.getElementById('customerModal').classList.remove('active');
}

// Show loading state
function showLoading() {
    document.getElementById('customersTableBody').innerHTML = `
        <tr>
            <td colspan="8" class="loading-state">
                <div class="spinner"></div>
                <p>Loading customers...</p>
            </td>
        </tr>
    `;
}

// Hide loading state
function hideLoading() {
    // Loading is removed when displaying customers
}

// Show toast notification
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
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Escape HTML to prevent XSS
function escapeHtml(unsafe) {
    if (!unsafe) return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Setup event listeners
function setupEventListeners() {
    // Search with debounce
    let searchTimeout;
    document.getElementById('customerSearch').addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentPage = 1;
            applyFilters();
        }, 300);
    });
    
    // Filter changes
    document.getElementById('typeFilter').addEventListener('change', () => {
        currentPage = 1;
        applyFilters();
    });
    
    document.getElementById('statusFilter').addEventListener('change', () => {
        currentPage = 1;
        applyFilters();
    });
    
    // User dropdown
    document.getElementById('userMenu').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('userDropdown').classList.toggle('show');
    });
    
    document.addEventListener('click', () => {
        document.getElementById('userDropdown').classList.remove('show');
    });
    
    // Sortable columns (would need to add click handlers on th)
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);