// State management
let opportunities = [];
let quotes = [];
let invoices = [];
let customers = [];
let currentStage = 'pipeline';
let deleteItemId = null;
let deleteType = null;

// Initialize module
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = user.name;
        await loadCustomers();
        await loadOpportunities();
        await loadQuotes();
        await loadInvoices();
        setupEventListeners();
        updateStats();
    }
}

// Load customers for dropdowns
async function loadCustomers() {
    try {
        customers = await apiCall('/customers');
        populateCustomerDropdowns();
    } catch (error) {
        console.error('Failed to load customers:', error);
        showToast('Failed to load customers', 'error');
    }
}

// Populate customer dropdowns in modals
function populateCustomerDropdowns() {
    const selects = ['customerId', 'quoteCustomer', 'invoiceCustomer'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select customer</option>' + 
                customers.map(c => `<option value="${c.id}">${escapeHtml(c.name)} - ${escapeHtml(c.company || '')}</option>`).join('');
        }
    });
}

// Load opportunities
async function loadOpportunities() {
    try {
        // In a real app, this would be an API call
        // For demo, create sample data
        opportunities = [
            {
                id: '1',
                name: 'Enterprise Software License',
                customerId: 'cust1',
                customerName: 'John Doe',
                value: 50000,
                stage: 'negotiation',
                probability: 80,
                expectedClose: '2024-03-15',
                owner: 'me',
                nextStep: 'Finalize contract'
            },
            {
                id: '2',
                name: 'Consulting Services',
                customerId: 'cust2',
                customerName: 'Jane Smith',
                value: 25000,
                stage: 'proposal',
                probability: 60,
                expectedClose: '2024-02-28',
                owner: 'me',
                nextStep: 'Send proposal'
            },
            {
                id: '3',
                name: 'Hardware Upgrade',
                customerId: 'cust1',
                customerName: 'John Doe',
                value: 15000,
                stage: 'qualified',
                probability: 40,
                expectedClose: '2024-03-30',
                owner: 'me',
                nextStep: 'Schedule demo'
            }
        ];
        
        displayPipeline();
        displayOpportunities();
        updateStats();
    } catch (error) {
        console.error('Failed to load opportunities:', error);
        showToast('Failed to load opportunities', 'error');
    }
}

// Load quotes
async function loadQuotes() {
    try {
        // Sample data
        quotes = [
            {
                id: 'QT-001',
                number: 'QT-2024-001',
                customerId: 'cust1',
                customerName: 'John Doe',
                amount: 50000,
                status: 'sent',
                validUntil: '2024-03-01',
                createdAt: '2024-01-15'
            },
            {
                id: 'QT-002',
                number: 'QT-2024-002',
                customerId: 'cust2',
                customerName: 'Jane Smith',
                amount: 25000,
                status: 'draft',
                validUntil: '2024-03-15',
                createdAt: '2024-01-20'
            }
        ];
        
        displayQuotes();
    } catch (error) {
        console.error('Failed to load quotes:', error);
        showToast('Failed to load quotes', 'error');
    }
}

// Load invoices
async function loadInvoices() {
    try {
        // Sample data
        invoices = [
            {
                id: 'INV-001',
                number: 'INV-2024-001',
                customerId: 'cust1',
                customerName: 'John Doe',
                amount: 25000,
                status: 'paid',
                issueDate: '2024-01-10',
                dueDate: '2024-02-10'
            },
            {
                id: 'INV-002',
                number: 'INV-2024-002',
                customerId: 'cust2',
                customerName: 'Jane Smith',
                amount: 15000,
                status: 'sent',
                issueDate: '2024-01-20',
                dueDate: '2024-02-20'
            }
        ];
        
        displayInvoices();
    } catch (error) {
        console.error('Failed to load invoices:', error);
        showToast('Failed to load invoices', 'error');
    }
}

// Update statistics
function updateStats() {
    const totalOpportunities = opportunities.length;
    const pipelineValue = opportunities.reduce((sum, opp) => sum + opp.value, 0);
    const wonDeals = opportunities.filter(o => o.stage === 'closed-won').length;
    const conversionRate = opportunities.length ? 
        Math.round((wonDeals / opportunities.length) * 100) : 0;
    
    document.getElementById('totalOpportunities').textContent = totalOpportunities;
    document.getElementById('pipelineValue').textContent = formatCurrency(pipelineValue);
    document.getElementById('wonDeals').textContent = wonDeals;
    document.getElementById('conversionRate').textContent = conversionRate + '%';
}

// Display pipeline view
function displayPipeline() {
    const stages = [
        { id: 'lead', name: 'Lead', color: '#9ca3af' },
        { id: 'qualified', name: 'Qualified', color: '#3b82f6' },
        { id: 'proposal', name: 'Proposal', color: '#f59e0b' },
        { id: 'negotiation', name: 'Negotiation', color: '#8b5cf6' },
        { id: 'closed-won', name: 'Closed Won', color: '#10b981' },
        { id: 'closed-lost', name: 'Closed Lost', color: '#ef4444' }
    ];
    
    const board = document.getElementById('pipelineBoard');
    
    board.innerHTML = stages.map(stage => {
        const stageOpportunities = opportunities.filter(o => o.stage === stage.id);
        const stageValue = stageOpportunities.reduce((sum, o) => sum + o.value, 0);
        
        return `
            <div class="pipeline-column" data-stage="${stage.id}" ondrop="drop(${stage.id})" ondragover="allowDrop(event)">
                <div class="column-header">
                    <h4 class="column-title">${stage.name}</h4>
                    <div class="column-stats">
                        <span class="column-count">${stageOpportunities.length} deals</span>
                        <span class="column-value">${formatCurrency(stageValue)}</span>
                    </div>
                </div>
                <div class="pipeline-cards">
                    ${stageOpportunities.map(opp => `
                        <div class="pipeline-card" draggable="true" ondragstart="drag(event, '${opp.id}')" onclick="viewOpportunity('${opp.id}')">
                            <div class="card-header">
                                <span class="card-title">${escapeHtml(opp.name)}</span>
                                <span class="card-value">${formatCurrency(opp.value)}</span>
                            </div>
                            <div class="card-customer">${escapeHtml(opp.customerName)}</div>
                            <div class="card-footer">
                                <span class="card-probability ${getProbabilityClass(opp.probability)}">${opp.probability}%</span>
                                <span class="card-date">Due: ${formatDate(opp.expectedClose)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Display opportunities table
function displayOpportunities() {
    const tbody = document.getElementById('opportunitiesTableBody');
    
    if (opportunities.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading-state">No opportunities found</td></tr>';
        return;
    }
    
    tbody.innerHTML = opportunities.map(opp => {
        const probabilityBar = `
            <div class="probability-bar">
                <div class="probability-fill" style="width: ${opp.probability}%; background: ${getProbabilityColor(opp.probability)}"></div>
            </div>
        `;
        
        return `
            <tr>
                <td>${escapeHtml(opp.name)}</td>
                <td>${escapeHtml(opp.customerName)}</td>
                <td>${formatCurrency(opp.value)}</td>
                <td><span class="stage-badge stage-${opp.stage}">${opp.stage.replace('-', ' ')}</span></td>
                <td>
                    ${probabilityBar}
                    <span style="font-size: 11px; margin-left: 8px;">${opp.probability}%</span>
                </td>
                <td>${formatDate(opp.expectedClose)}</td>
                <td>${opp.owner}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editOpportunity('${opp.id}')" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"></path>
                            </svg>
                        </button>
                        <button class="action-btn delete" onclick="openDeleteModal('opportunity', '${opp.id}')" title="Delete">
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

// Display quotes table
function displayQuotes() {
    const tbody = document.getElementById('quotesTableBody');
    
    if (quotes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-state">No quotes found</td></tr>';
        return;
    }
    
    tbody.innerHTML = quotes.map(quote => `
        <tr>
            <td><strong>${quote.number}</strong></td>
            <td>${escapeHtml(quote.customerName)}</td>
            <td>${formatCurrency(quote.amount)}</td>
            <td><span class="stage-badge status-${quote.status}">${quote.status}</span></td>
            <td>${formatDate(quote.validUntil)}</td>
            <td>${formatDate(quote.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="viewQuote('${quote.id}')" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"></path>
                        </svg>
                    </button>
                    <button class="action-btn" onclick="editQuote('${quote.id}')" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"></path>
                        </svg>
                    </button>
                    <button class="action-btn" onclick="convertToInvoice('${quote.id}')" title="Convert to Invoice">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                            <line x1="8" y1="10" x2="16" y2="10"></line>
                            <line x1="8" y1="14" x2="12" y2="14"></line>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Display invoices table
function displayInvoices() {
    const tbody = document.getElementById('invoicesTableBody');
    
    if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-state">No invoices found</td></tr>';
        return;
    }
    
    tbody.innerHTML = invoices.map(invoice => `
        <tr>
            <td><strong>${invoice.number}</strong></td>
            <td>${escapeHtml(invoice.customerName)}</td>
            <td>${formatCurrency(invoice.amount)}</td>
            <td><span class="stage-badge status-${invoice.status}">${invoice.status}</span></td>
            <td>${formatDate(invoice.issueDate)}</td>
            <td>${formatDate(invoice.dueDate)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" onclick="viewInvoice('${invoice.id}')" title="View">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M22 12c-2.667 4.667-6 7-10 7s-7.333-2.333-10-7c2.667-4.667 6-7 10-7s7.333 2.333 10 7z"></path>
                        </svg>
                    </button>
                    <button class="action-btn" onclick="editInvoice('${invoice.id}')" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"></path>
                        </svg>
                    </button>
                    <button class="action-btn" onclick="downloadInvoice('${invoice.id}')" title="Download PDF">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Switch between tabs
function switchSalesTab(tab) {
    currentStage = tab;
    
    // Update tab buttons
    document.querySelectorAll('.sales-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
    
    // Update views
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(tab + 'View').classList.add('active');
}

// Open opportunity modal
function openOpportunityModal(opportunityId = null) {
    const modal = document.getElementById('opportunityModal');
    const title = document.getElementById('opportunityModalTitle');
    
    if (opportunityId) {
        title.textContent = 'Edit Opportunity';
        loadOpportunityData(opportunityId);
    } else {
        title.textContent = 'New Opportunity';
        document.getElementById('opportunityForm').reset();
        document.getElementById('opportunityId').value = '';
        
        // Set default values
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expectedCloseDate').value = today;
    }
    
    modal.classList.add('active');
}

// Load opportunity data for editing
function loadOpportunityData(opportunityId) {
    const opp = opportunities.find(o => o.id === opportunityId);
    if (opp) {
        document.getElementById('opportunityId').value = opp.id;
        document.getElementById('opportunityName').value = opp.name;
        document.getElementById('customerId').value = opp.customerId;
        document.getElementById('opportunityValue').value = opp.value;
        document.getElementById('opportunityStage').value = opp.stage;
        document.getElementById('opportunityProbability').value = opp.probability;
        document.getElementById('expectedCloseDate').value = opp.expectedClose;
        document.getElementById('nextStep').value = opp.nextStep || '';
        document.getElementById('opportunityNotes').value = opp.notes || '';
    }
}

// Save opportunity
async function saveOpportunity() {
    const opportunityId = document.getElementById('opportunityId').value;
    const saveBtn = document.getElementById('saveOpportunityBtn');
    
    // Validate form
    if (!validateOpportunityForm()) {
        return;
    }
    
    const opportunityData = {
        name: document.getElementById('opportunityName').value.trim(),
        customerId: document.getElementById('customerId').value,
        customerName: customers.find(c => c.id === document.getElementById('customerId').value)?.name || '',
        value: parseFloat(document.getElementById('opportunityValue').value),
        stage: document.getElementById('opportunityStage').value,
        probability: parseInt(document.getElementById('opportunityProbability').value),
        expectedClose: document.getElementById('expectedCloseDate').value,
        nextStep: document.getElementById('nextStep').value.trim(),
        notes: document.getElementById('opportunityNotes').value.trim(),
        owner: 'me'
    };

    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="spinner"></div> Saving...';

    try {
        // In a real app, make API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (opportunityId) {
            // Update existing
            const index = opportunities.findIndex(o => o.id === opportunityId);
            opportunities[index] = { ...opportunities[index], ...opportunityData, id: opportunityId };
            showToast('Opportunity updated successfully', 'success');
        } else {
            // Create new
            opportunityData.id = Date.now().toString();
            opportunities.push(opportunityData);
            showToast('Opportunity created successfully', 'success');
        }
        
        closeOpportunityModal();
        displayPipeline();
        displayOpportunities();
        updateStats();
    } catch (error) {
        console.error('Failed to save opportunity:', error);
        showToast('Failed to save opportunity', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Save Opportunity';
    }
}

// Validate opportunity form
function validateOpportunityForm() {
    const name = document.getElementById('opportunityName').value.trim();
    const customerId = document.getElementById('customerId').value;
    const value = document.getElementById('opportunityValue').value;
    
    if (!name) {
        showToast('Opportunity name is required', 'error');
        return false;
    }
    
    if (!customerId) {
        showToast('Please select a customer', 'error');
        return false;
    }
    
    if (!value || value <= 0) {
        showToast('Please enter a valid value', 'error');
        return false;
    }
    
    return true;
}

// Close opportunity modal
function closeOpportunityModal() {
    document.getElementById('opportunityModal').classList.remove('active');
}

// Line items for quotes
let lineItems = [];

function addLineItem() {
    const container = document.getElementById('lineItems');
    const itemId = Date.now();
    
    const itemHtml = `
        <div class="line-item" data-id="${itemId}">
            <input type="text" class="item-description" placeholder="Description" onchange="updateQuoteTotal()">
            <input type="number" class="item-quantity" placeholder="Qty" value="1" min="1" onchange="updateQuoteTotal()">
            <input type="number" class="item-price" placeholder="Unit Price" min="0" step="0.01" onchange="updateQuoteTotal()">
            <input type="number" class="item-total" placeholder="Total" readonly>
            <button type="button" class="remove-item" onclick="removeLineItem(this)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', itemHtml);
}

function removeLineItem(btn) {
    btn.closest('.line-item').remove();
    updateQuoteTotal();
}

function updateQuoteTotal() {
    let subtotal = 0;
    const items = document.querySelectorAll('.line-item');
    
    items.forEach(item => {
        const qty = parseFloat(item.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        const total = qty * price;
        
        item.querySelector('.item-total').value = total.toFixed(2);
        subtotal += total;
    });
    
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;
    
    document.getElementById('quoteSubtotal').textContent = formatCurrency(subtotal);
    document.getElementById('quoteTax').textContent = formatCurrency(tax);
    document.getElementById('quoteTotal').textContent = formatCurrency(total);
}

// Open quote modal
function openQuoteModal() {
    document.getElementById('quoteModal').classList.add('active');
    document.getElementById('quoteForm').reset();
    lineItems = [];
    document.getElementById('lineItems').innerHTML = '';
    addLineItem(); // Add first line item
    
    // Set default valid until date (30 days from now)
    const date = new Date();
    date.setDate(date.getDate() + 30);
    document.getElementById('quoteValidUntil').value = date.toISOString().split('T')[0];
}

// Close quote modal
function closeQuoteModal() {
    document.getElementById('quoteModal').classList.remove('active');
}

// Save quote
async function saveQuote() {
    const saveBtn = document.querySelector('#quoteModal .btn-primary');
    
    // Collect line items
    const items = [];
    document.querySelectorAll('.line-item').forEach(item => {
        items.push({
            description: item.querySelector('.item-description').value,
            quantity: parseFloat(item.querySelector('.item-quantity').value) || 0,
            unitPrice: parseFloat(item.querySelector('.item-price').value) || 0
        });
    });
    
    const quoteData = {
        id: 'QT-' + Date.now(),
        number: 'QT-' + new Date().getFullYear() + '-' + String(quotes.length + 1).padStart(3, '0'),
        customerId: document.getElementById('quoteCustomer').value,
        customerName: customers.find(c => c.id === document.getElementById('quoteCustomer').value)?.name || '',
        amount: parseFloat(document.getElementById('quoteTotal').textContent.replace('$', '').replace(',', '')),
        status: document.getElementById('quoteStatus').value,
        validUntil: document.getElementById('quoteValidUntil').value,
        items: items,
        notes: document.getElementById('quoteNotes').value,
        createdAt: new Date().toISOString().split('T')[0]
    };
    
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="spinner"></div> Saving...';
    
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        quotes.push(quoteData);
        closeQuoteModal();
        displayQuotes();
        showToast('Quote created successfully', 'success');
    } catch (error) {
        console.error('Failed to save quote:', error);
        showToast('Failed to save quote', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Create Quote';
    }
}

// Open invoice modal
function openInvoiceModal() {
    document.getElementById('invoiceModal').classList.add('active');
    document.getElementById('invoiceForm').reset();
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    
    document.getElementById('invoiceIssueDate').value = today;
    document.getElementById('invoiceDueDate').value = dueDate.toISOString().split('T')[0];
}

// Close invoice modal
function closeInvoiceModal() {
    document.getElementById('invoiceModal').classList.remove('active');
}

// Save invoice
async function saveInvoice() {
    const saveBtn = document.querySelector('#invoiceModal .btn-primary');
    
    const invoiceData = {
        id: 'INV-' + Date.now(),
        number: 'INV-' + new Date().getFullYear() + '-' + String(invoices.length + 1).padStart(3, '0'),
        customerId: document.getElementById('invoiceCustomer').value,
        customerName: customers.find(c => c.id === document.getElementById('invoiceCustomer').value)?.name || '',
        amount: 0, // Would calculate from items
        status: document.getElementById('invoiceStatus').value,
        issueDate: document.getElementById('invoiceIssueDate').value,
        dueDate: document.getElementById('invoiceDueDate').value
    };
    
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<div class="spinner"></div> Saving...';
    
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        invoices.push(invoiceData);
        closeInvoiceModal();
        displayInvoices();
        showToast('Invoice created successfully', 'success');
    } catch (error) {
        console.error('Failed to save invoice:', error);
        showToast('Failed to save invoice', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = 'Create Invoice';
    }
}

// Convert quote to invoice
function convertToInvoice(quoteId) {
    const quote = quotes.find(q => q.id === quoteId);
    if (quote) {
        openInvoiceModal();
        document.getElementById('invoiceCustomer').value = quote.customerId;
        document.getElementById('invoiceQuote').value = quote.id;
        showToast('Quote loaded. Complete invoice details.', 'info');
    }
}

// Open delete modal
function openDeleteModal(type, id) {
    deleteType = type;
    deleteItemId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    deleteType = null;
    deleteItemId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

// Confirm delete
async function confirmDelete() {
    if (!deleteItemId || !deleteType) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        switch(deleteType) {
            case 'opportunity':
                opportunities = opportunities.filter(o => o.id !== deleteItemId);
                displayPipeline();
                displayOpportunities();
                break;
            case 'quote':
                quotes = quotes.filter(q => q.id !== deleteItemId);
                displayQuotes();
                break;
            case 'invoice':
                invoices = invoices.filter(i => i.id !== deleteItemId);
                displayInvoices();
                break;
        }
        
        updateStats();
        showToast(`${deleteType} deleted successfully`, 'success');
        closeDeleteModal();
    } catch (error) {
        console.error('Failed to delete:', error);
        showToast('Failed to delete', 'error');
    }
}

// Drag and drop functionality
function drag(event, opportunityId) {
    event.dataTransfer.setData('text/plain', opportunityId);
    event.target.classList.add('dragging');
}

function allowDrop(event) {
    event.preventDefault();
    event.target.closest('.pipeline-column')?.classList.add('drag-over');
}

function drop(event, newStage) {
    event.preventDefault();
    const column = event.target.closest('.pipeline-column');
    column?.classList.remove('drag-over');
    
    const opportunityId = event.dataTransfer.getData('text/plain');
    const opportunity = opportunities.find(o => o.id === opportunityId);
    
    if (opportunity) {
        opportunity.stage = newStage;
        displayPipeline();
        displayOpportunities();
        updateStats();
        showToast(`Opportunity moved to ${newStage}`, 'success');
    }
}

// Helper functions
function getProbabilityClass(probability) {
    if (probability >= 70) return 'probability-high';
    if (probability >= 30) return 'probability-medium';
    return 'probability-low';
}

function getProbabilityColor(probability) {
    if (probability >= 70) return '#10b981';
    if (probability >= 30) return '#f59e0b';
    return '#ef4444';
}

// Export sales data
function exportSales() {
    let data = [];
    let filename = 'sales-export.csv';
    
    switch(currentStage) {
        case 'opportunities':
            data = opportunities;
            filename = 'opportunities.csv';
            break;
        case 'quotes':
            data = quotes;
            filename = 'quotes.csv';
            break;
        case 'invoices':
            data = invoices;
            filename = 'invoices.csv';
            break;
        default:
            data = opportunities;
    }
    
    if (data.length === 0) {
        showToast('No data to export', 'warning');
        return;
    }
    
    const csv = convertToCSV(data);
    downloadFile(filename, csv);
    showToast('Export completed', 'success');
}

// Convert to CSV
function convertToCSV(data) {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]).filter(key => 
        !['id', 'customerId', 'items'].includes(key)
    );
    
    const rows = data.map(item => 
        headers.map(header => {
            let value = item[header] || '';
            if (header.includes('Date') || header.includes('date')) {
                value = formatDate(value);
            }
            if (header.includes('amount') || header.includes('value')) {
                value = formatCurrency(value);
            }
            return `"${value}"`;
        }).join(',')
    );
    
    return [headers.join(','), ...rows].join('\n');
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

// Refresh pipeline
function refreshPipeline() {
    loadOpportunities();
    showToast('Pipeline refreshed', 'info');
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
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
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

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount || 0);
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
    
    // Search functionality
    document.getElementById('pipelineSearch')?.addEventListener('input', (e) => {
        // Implement search
    });
    
    document.getElementById('opportunitySearch')?.addEventListener('input', (e) => {
        // Implement search
    });
    
    document.getElementById('quoteSearch')?.addEventListener('input', (e) => {
        // Implement search
    });
    
    document.getElementById('invoiceSearch')?.addEventListener('input', (e) => {
        // Implement search
    });
    
    // Filter changes
    document.getElementById('stageFilter')?.addEventListener('change', () => {
        // Implement filtering
    });
    
    document.getElementById('probabilityFilter')?.addEventListener('change', () => {
        // Implement filtering
    });
    
    document.getElementById('invoiceStatusFilter')?.addEventListener('change', () => {
        // Implement filtering
    });
    
    // Drag and drop cleanup
    document.addEventListener('dragend', () => {
        document.querySelectorAll('.pipeline-card').forEach(c => c.classList.remove('dragging'));
        document.querySelectorAll('.pipeline-column').forEach(c => c.classList.remove('drag-over'));
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);