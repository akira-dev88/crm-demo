let customers = [];
let filteredCustomers = [];

// Check authentication on page load
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = `Welcome, ${user.name}`;
        loadCustomers();
    }
}

// Load customers from API
async function loadCustomers() {
    try {
        customers = await apiCall('/customers');
        filteredCustomers = [...customers];
        displayCustomers();
        updateStats();
    } catch (error) {
        console.error('Failed to load customers:', error);
        showError('Failed to load customers');
    }
}

// Display customers in table
function displayCustomers() {
    const tableBody = document.getElementById('customersTableBody');
    
    if (filteredCustomers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No customers found</td></tr>';
        return;
    }

    tableBody.innerHTML = filteredCustomers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone || '-'}</td>
            <td>${customer.company || '-'}</td>
            <td><span class="badge badge-${getTypeBadgeClass(customer.type)}">${customer.type}</span></td>
            <td><span class="badge badge-${getStatusBadgeClass(customer.status)}">${customer.status}</span></td>
            <td>${formatDate(customer.lastContact)}</td>
            <td class="actions">
                <button class="icon-btn" onclick="editCustomer('${customer.id}')" title="Edit">✏️</button>
                <button class="icon-btn" onclick="viewCustomer('${customer.id}')" title="View">👁️</button>
                <button class="icon-btn" onclick="deleteCustomer('${customer.id}')" title="Delete">🗑️</button>
            </td>
        </tr>
    `).join('');
}

// Get badge class based on customer type
function getTypeBadgeClass(type) {
    const classes = {
        'vip': 'warning',
        'premium': 'info',
        'regular': 'success'
    };
    return classes[type] || 'info';
}

// Get badge class based on status
function getStatusBadgeClass(status) {
    return status === 'active' ? 'success' : 'danger';
}

// Update statistics (could be displayed in a summary section)
function updateStats() {
    const total = customers.length;
    const active = customers.filter(c => c.status === 'active').length;
    const vip = customers.filter(c => c.type === 'vip').length;
    
    // You could display these stats in a summary section
    console.log(`Total: ${total}, Active: ${active}, VIP: ${vip}`);
}

// Search and filter functions
const searchCustomers = debounce(function() {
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
    
    displayCustomers();
}, 300);

// Event listeners for filters
document.getElementById('customerSearch').addEventListener('input', searchCustomers);
document.getElementById('typeFilter').addEventListener('change', searchCustomers);
document.getElementById('statusFilter').addEventListener('change', searchCustomers);

// Open modal for new customer
function openCustomerModal() {
    document.getElementById('modalTitle').textContent = 'Add New Customer';
    document.getElementById('customerForm').reset();
    document.getElementById('customerId').value = '';
    document.getElementById('customerModal').classList.add('active');
}

// Edit customer
async function editCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        document.getElementById('modalTitle').textContent = 'Edit Customer';
        document.getElementById('customerId').value = customer.id;
        document.getElementById('customerName').value = customer.name;
        document.getElementById('customerEmail').value = customer.email;
        document.getElementById('customerPhone').value = customer.phone || '';
        document.getElementById('customerCompany').value = customer.company || '';
        document.getElementById('customerAddress').value = customer.address || '';
        document.getElementById('customerType').value = customer.type || 'regular';
        document.getElementById('customerStatus').value = customer.status || 'active';
        document.getElementById('customerNotes').value = customer.notes || '';
        
        document.getElementById('customerModal').classList.add('active');
    }
}

// View customer details
async function viewCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        alert(`
Customer Details:
----------------
Name: ${customer.name}
Email: ${customer.email}
Phone: ${customer.phone || 'N/A'}
Company: ${customer.company || 'N/A'}
Address: ${customer.address || 'N/A'}
Type: ${customer.type}
Status: ${customer.status}
Created: ${formatDate(customer.createdAt)}
Last Contact: ${formatDate(customer.lastContact)}
Notes: ${customer.notes || 'No notes'}
        `);
    }
}

// Save customer
async function saveCustomer() {
    const customerId = document.getElementById('customerId').value;
    const customerData = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        company: document.getElementById('customerCompany').value,
        address: document.getElementById('customerAddress').value,
        type: document.getElementById('customerType').value,
        status: document.getElementById('customerStatus').value,
        notes: document.getElementById('customerNotes').value
    };

    // Validate required fields
    if (!customerData.name || !customerData.email) {
        alert('Name and email are required');
        return;
    }

    try {
        let result;
        if (customerId) {
            result = await apiCall(`/customers/${customerId}`, 'PUT', customerData);
        } else {
            result = await apiCall('/customers', 'POST', customerData);
        }

        if (result.error) {
            alert(result.error);
        } else {
            closeCustomerModal();
            loadCustomers(); // Reload customers list
        }
    } catch (error) {
        console.error('Failed to save customer:', error);
        alert('Failed to save customer');
    }
}

// Delete customer
async function deleteCustomer(customerId) {
    if (confirm('Are you sure you want to delete this customer?')) {
        try {
            const result = await apiCall(`/customers/${customerId}`, 'DELETE');
            
            if (result.success) {
                loadCustomers(); // Reload customers list
            } else {
                alert(result.error || 'Failed to delete customer');
            }
        } catch (error) {
            console.error('Failed to delete customer:', error);
            alert('Failed to delete customer');
        }
    }
}

// Close modal
function closeCustomerModal() {
    document.getElementById('customerModal').classList.remove('active');
}

// Show error message
function showError(message) {
    const tableBody = document.getElementById('customersTableBody');
    tableBody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: #e53e3e;">${message}</td></tr>`;
}

// Initialize on page load
init();