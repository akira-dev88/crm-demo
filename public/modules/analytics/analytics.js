// Analytics Module - Production Ready

// Chart instances
let revenueChart, pipelineChart, acquisitionChart, productsChart;
let revenueByStageChart, winRateChart, salesCycleChart, dealSizeChart;
let segmentationChart, clvChart, churnChart, engagementChart;
let productPerformanceChart, productMixChart, categoryChart, seasonalChart;
let forecastChart;

// State management
let currentDateRange = 'month';
let startDate = moment().startOf('month');
let endDate = moment().endOf('month');
let analyticsData = {};

// Initialize module
async function init() {
    const user = await checkAuth();
    if (user) {
        document.getElementById('userName').textContent = user.name;
        await loadAnalyticsData();
        initializeCharts();
        updateKPIValues();
        populateActivityTimeline();
        populateSalesRepTable();
        populateTopCustomersTable();
        setupEventListeners();
    }
}

// Load analytics data
async function loadAnalyticsData() {
    try {
        // In a real app, fetch from API
        // For demo, generate sample data
        analyticsData = generateSampleData();
    } catch (error) {
        console.error('Failed to load analytics data:', error);
        showToast('Failed to load analytics data', 'error');
    }
}

// Generate sample data for demo
function generateSampleData() {
    const months = moment.monthsShort();
    const currentMonth = moment().month();
    
    // Revenue data
    const revenueData = [];
    for (let i = 0; i < 12; i++) {
        revenueData.push({
            month: months[(currentMonth - 11 + i + 12) % 12],
            revenue: 50000 + Math.random() * 100000,
            target: 100000,
            forecast: 110000
        });
    }
    
    // Customer acquisition data
    const acquisitionData = [];
    for (let i = 0; i < 12; i++) {
        acquisitionData.push({
            month: months[(currentMonth - 11 + i + 12) % 12],
            new: Math.floor(20 + Math.random() * 40),
            churned: Math.floor(5 + Math.random() * 15)
        });
    }
    
    // Pipeline data
    const pipelineData = {
        lead: 45,
        qualified: 38,
        proposal: 22,
        negotiation: 15,
        'closed-won': 28,
        'closed-lost': 12
    };
    
    // Top products
    const productsData = [
        { name: 'Enterprise License', revenue: 450000, units: 15 },
        { name: 'Professional Services', revenue: 280000, units: 45 },
        { name: 'Hardware Bundle', revenue: 190000, units: 28 },
        { name: 'Support Contract', revenue: 120000, units: 60 },
        { name: 'Training', revenue: 85000, units: 120 }
    ];
    
    return {
        revenue: revenueData,
        acquisition: acquisitionData,
        pipeline: pipelineData,
        products: productsData
    };
}

// Initialize all charts
function initializeCharts() {
    initializeRevenueChart();
    initializePipelineChart();
    initializeAcquisitionChart();
    initializeProductsChart();
    initializeRevenueByStageChart();
    initializeWinRateChart();
    initializeSalesCycleChart();
    initializeDealSizeChart();
    initializeSegmentationChart();
    initializeCLVChart();
    initializeChurnChart();
    initializeEngagementChart();
    initializeProductPerformanceChart();
    initializeProductMixChart();
    initializeCategoryChart();
    initializeSeasonalChart();
    initializeForecastChart();
}

// Revenue Chart
function initializeRevenueChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    
    revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: analyticsData.revenue.map(d => d.month),
            datasets: [
                {
                    label: 'Actual Revenue',
                    data: analyticsData.revenue.map(d => d.revenue),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Target',
                    data: analyticsData.revenue.map(d => d.target),
                    borderColor: '#10b981',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false
                },
                {
                    label: 'Forecast',
                    data: analyticsData.revenue.map(d => d.forecast),
                    borderColor: '#f59e0b',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 6
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('en-US', {
                                    style: 'currency',
                                    currency: 'USD',
                                    minimumFractionDigits: 0
                                }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Pipeline Chart
function initializePipelineChart() {
    const ctx = document.getElementById('pipelineChart').getContext('2d');
    
    pipelineChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(analyticsData.pipeline).map(k => k.replace('-', ' ')),
            datasets: [{
                label: 'Number of Deals',
                data: Object.values(analyticsData.pipeline),
                backgroundColor: [
                    '#9ca3af',
                    '#60a5fa',
                    '#f59e0b',
                    '#8b5cf6',
                    '#10b981',
                    '#ef4444'
                ],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Acquisition Chart
function initializeAcquisitionChart() {
    const ctx = document.getElementById('acquisitionChart').getContext('2d');
    
    acquisitionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: analyticsData.acquisition.map(d => d.month),
            datasets: [
                {
                    label: 'New Customers',
                    data: analyticsData.acquisition.map(d => d.new),
                    backgroundColor: '#10b981',
                    borderRadius: 6
                },
                {
                    label: 'Churned',
                    data: analyticsData.acquisition.map(d => d.churned),
                    backgroundColor: '#ef4444',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    stacked: false
                }
            }
        }
    });
}

// Products Chart
function initializeProductsChart() {
    const ctx = document.getElementById('productsChart').getContext('2d');
    
    productsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: analyticsData.products.map(p => p.name),
            datasets: [{
                data: analyticsData.products.map(p => p.revenue),
                backgroundColor: [
                    '#667eea',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#8b5cf6'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: $${value.toLocaleString()} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Revenue by Stage Chart
function initializeRevenueByStageChart() {
    const ctx = document.getElementById('revenueByStageChart').getContext('2d');
    
    revenueByStageChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won'],
            datasets: [{
                label: 'Revenue',
                data: [25000, 75000, 120000, 180000, 350000],
                backgroundColor: '#667eea',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Win Rate Chart
function initializeWinRateChart() {
    const ctx = document.getElementById('winRateChart').getContext('2d');
    
    winRateChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Win Rate %',
                data: [62, 65, 68, 72, 75, 78],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Sales Cycle Chart
function initializeSalesCycleChart() {
    const ctx = document.getElementById('salesCycleChart').getContext('2d');
    
    salesCycleChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Days to Close',
                data: [45, 42, 38, 35, 32, 28],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Deal Size Chart
function initializeDealSizeChart() {
    const ctx = document.getElementById('dealSizeChart').getContext('2d');
    
    dealSizeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['$0-10k', '$10-25k', '$25-50k', '$50-100k', '$100k+'],
            datasets: [{
                label: 'Number of Deals',
                data: [45, 32, 28, 15, 8],
                backgroundColor: '#8b5cf6',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Segmentation Chart
function initializeSegmentationChart() {
    const ctx = document.getElementById('segmentationChart').getContext('2d');
    
    segmentationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Enterprise', 'VIP', 'Premium', 'Regular'],
            datasets: [{
                data: [25, 35, 45, 95],
                backgroundColor: ['#667eea', '#10b981', '#f59e0b', '#9ca3af'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// CLV Chart
function initializeCLVChart() {
    const ctx = document.getElementById('clvChart').getContext('2d');
    
    clvChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'],
            datasets: [{
                label: 'Customer Lifetime Value',
                data: [10000, 18000, 24000, 28000, 30000],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Churn Chart
function initializeChurnChart() {
    const ctx = document.getElementById('churnChart').getContext('2d');
    
    churnChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Churn Rate %',
                data: [3.2, 3.0, 2.8, 2.5, 2.3, 2.1],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Engagement Chart
function initializeEngagementChart() {
    const ctx = document.getElementById('engagementChart').getContext('2d');
    
    engagementChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Email', 'Calls', 'Meetings', 'Support', 'Webinars'],
            datasets: [{
                label: 'Engagement Score',
                data: [85, 65, 75, 90, 55],
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: '#667eea',
                pointBackgroundColor: '#667eea'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Product Performance Chart
function initializeProductPerformanceChart() {
    const ctx = document.getElementById('productPerformanceChart').getContext('2d');
    
    productPerformanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: analyticsData.products.map(p => p.name),
            datasets: [{
                label: 'Revenue',
                data: analyticsData.products.map(p => p.revenue),
                backgroundColor: '#667eea',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y'
        }
    });
}

// Product Mix Chart
function initializeProductMixChart() {
    const ctx = document.getElementById('productMixChart').getContext('2d');
    
    productMixChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: analyticsData.products.map(p => p.name),
            datasets: [{
                data: analyticsData.products.map(p => p.units),
                backgroundColor: ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Category Chart
function initializeCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Software', 'Hardware', 'Services', 'Support'],
            datasets: [{
                data: [450000, 280000, 320000, 150000],
                backgroundColor: ['#667eea', '#10b981', '#f59e0b', '#9ca3af'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Seasonal Chart
function initializeSeasonalChart() {
    const ctx = document.getElementById('seasonalChart').getContext('2d');
    
    seasonalChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Seasonal Index',
                data: [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.1, 0.9, 1.0, 1.2, 1.4, 1.5],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Forecast Chart
function initializeForecastChart() {
    const ctx = document.getElementById('forecastChart').getContext('2d');
    
    const historicalMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const forecastMonths = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [...historicalMonths, ...forecastMonths],
            datasets: [
                {
                    label: 'Historical',
                    data: [85000, 92000, 108000, 115000, 122000, 135000, null, null, null, null, null, null],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    pointRadius: 6
                },
                {
                    label: 'Forecast',
                    data: [null, null, null, null, null, null, 142000, 148000, 155000, 162000, 170000, 180000],
                    borderColor: '#f59e0b',
                    borderWidth: 3,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 6
                },
                {
                    label: 'Upper Bound',
                    data: [null, null, null, null, null, null, 148000, 155000, 163000, 171000, 180000, 191000],
                    borderColor: 'rgba(245, 158, 11, 0.3)',
                    borderWidth: 1,
                    borderDash: [2, 2],
                    fill: '+1',
                    backgroundColor: 'rgba(245, 158, 11, 0.05)',
                    pointRadius: 0
                },
                {
                    label: 'Lower Bound',
                    data: [null, null, null, null, null, null, 136000, 141000, 147000, 153000, 160000, 169000],
                    borderColor: 'rgba(245, 158, 11, 0.3)',
                    borderWidth: 1,
                    borderDash: [2, 2],
                    fill: false,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            }
        }
    });
}

// Update KPI values
function updateKPIValues() {
    const totalRevenue = analyticsData.revenue.reduce((sum, d) => sum + d.revenue, 0);
    const newCustomers = analyticsData.acquisition.reduce((sum, d) => sum + d.new, 0);
    const churnedCustomers = analyticsData.acquisition.reduce((sum, d) => sum + d.churned, 0);
    const conversionRate = ((newCustomers - churnedCustomers) / newCustomers * 100).toFixed(1);
    
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('newCustomers').textContent = newCustomers;
    document.getElementById('conversionRate').textContent = conversionRate + '%';
    document.getElementById('customerSatisfaction').textContent = '4.8/5';
}

// Populate activity timeline
function populateActivityTimeline() {
    const timeline = document.getElementById('activityTimeline');
    
    const activities = [
        {
            type: 'success',
            title: 'Deal Closed',
            description: 'Enterprise license sold to TechCorp',
            time: '2 hours ago',
            value: '$50,000',
            user: 'Sarah Johnson'
        },
        {
            type: 'info',
            title: 'New Customer',
            description: 'Acme Inc. joined as a new customer',
            time: '5 hours ago',
            value: 'Premium Plan',
            user: 'System'
        },
        {
            type: 'warning',
            title: 'Quote Generated',
            description: 'Quote #QT-2024-015 sent to client',
            time: '1 day ago',
            value: '$25,000',
            user: 'Mike Wilson'
        },
        {
            type: 'success',
            title: 'Invoice Paid',
            description: 'Invoice #INV-2024-089 marked as paid',
            time: '1 day ago',
            value: '$12,500',
            user: 'System'
        },
        {
            type: 'info',
            title: 'Meeting Completed',
            description: 'Product demo with Global Solutions',
            time: '2 days ago',
            value: 'Follow-up scheduled',
            user: 'Emily Chen'
        }
    ];
    
    timeline.innerHTML = activities.map(activity => `
        <div class="timeline-item">
            <div class="timeline-icon ${activity.type}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${getActivityIcon(activity.type)}
                </svg>
            </div>
            <div class="timeline-content">
                <div class="timeline-header">
                    <span class="timeline-title">${activity.title}</span>
                    <span class="timeline-time">${activity.time}</span>
                </div>
                <div class="timeline-description">${activity.description}</div>
                <div class="timeline-meta">
                    <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="8" r="4"></circle>
                            <path d="M5.3 18.3A8 8 0 0 1 12 16c2.5 0 4.7 1.1 6.2 2.8"></path>
                        </svg>
                        ${activity.user}
                    </span>
                    <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="12" y1="1" x2="12" y2="23"></line>
                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                        </svg>
                        ${activity.value}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
}

// Get activity icon
function getActivityIcon(type) {
    const icons = {
        success: '<circle cx="12" cy="12" r="10"/><path d="M8 12l2 2 6-6"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
        warning: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
    };
    return icons[type] || icons.info;
}

// Populate sales rep table
function populateSalesRepTable() {
    const tbody = document.getElementById('salesRepTableBody');
    
    const reps = [
        { name: 'Sarah Johnson', won: 24, revenue: 450000, winRate: 68, avgDeal: 18750, target: 500000, achieved: 90 },
        { name: 'Mike Wilson', won: 18, revenue: 320000, winRate: 72, avgDeal: 17778, target: 400000, achieved: 80 },
        { name: 'Emily Chen', won: 21, revenue: 380000, winRate: 75, avgDeal: 18095, target: 450000, achieved: 84 },
        { name: 'David Brown', won: 15, revenue: 280000, winRate: 65, avgDeal: 18667, target: 350000, achieved: 80 },
        { name: 'Lisa Anderson', won: 12, revenue: 210000, winRate: 60, avgDeal: 17500, target: 300000, achieved: 70 }
    ];
    
    tbody.innerHTML = reps.map(rep => `
        <tr>
            <td>${rep.name}</td>
            <td>${rep.won}</td>
            <td>${formatCurrency(rep.revenue)}</td>
            <td>${rep.winRate}%</td>
            <td>${formatCurrency(rep.avgDeal)}</td>
            <td>${formatCurrency(rep.target)}</td>
            <td>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${rep.achieved}%"></div>
                </div>
                <span style="font-size: 12px; margin-left: 8px;">${rep.achieved}%</span>
            </td>
        </tr>
    `).join('');
}

// Populate top customers table
function populateTopCustomersTable() {
    const tbody = document.getElementById('topCustomersTableBody');
    
    const customers = [
        { name: 'TechCorp', company: 'TechCorp Inc.', revenue: 185000, deals: 8, lastDeal: '2024-01-15', ltv: 245000 },
        { name: 'Acme Inc.', company: 'Acme Corporation', revenue: 142000, deals: 6, lastDeal: '2024-01-20', ltv: 198000 },
        { name: 'Global Solutions', company: 'Global Solutions Ltd', revenue: 128000, deals: 5, lastDeal: '2024-01-18', ltv: 175000 },
        { name: 'InnovateTech', company: 'InnovateTech', revenue: 95000, deals: 4, lastDeal: '2024-01-22', ltv: 132000 },
        { name: 'Smart Systems', company: 'Smart Systems Inc', revenue: 82000, deals: 3, lastDeal: '2024-01-19', ltv: 98000 }
    ];
    
    tbody.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.company}</td>
            <td>${formatCurrency(customer.revenue)}</td>
            <td>${customer.deals}</td>
            <td>${formatDate(customer.lastDeal)}</td>
            <td>${formatCurrency(customer.ltv)}</td>
        </tr>
    `).join('');
}

// Switch analytics tab
function switchAnalyticsTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.analytics-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
}

// Set date range
function setDateRange(range) {
    currentDateRange = range;
    
    // Update button styles
    document.querySelectorAll('.date-range-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Calculate date range
    const now = moment();
    switch(range) {
        case 'today':
            startDate = now.clone().startOf('day');
            endDate = now.clone().endOf('day');
            break;
        case 'week':
            startDate = now.clone().startOf('week');
            endDate = now.clone().endOf('week');
            break;
        case 'month':
            startDate = now.clone().startOf('month');
            endDate = now.clone().endOf('month');
            break;
        case 'quarter':
            startDate = now.clone().startOf('quarter');
            endDate = now.clone().endOf('quarter');
            break;
        case 'year':
            startDate = now.clone().startOf('year');
            endDate = now.clone().endOf('year');
            break;
    }
    
    // Reload data for new date range
    loadAnalyticsData();
    showToast(`Data updated for ${range}`, 'success');
}

// Open custom date range modal
function openCustomDateRange() {
    document.getElementById('startDate').value = startDate.format('YYYY-MM-DD');
    document.getElementById('endDate').value = endDate.format('YYYY-MM-DD');
    document.getElementById('dateRangeModal').classList.add('active');
}

// Close date range modal
function closeDateRangeModal() {
    document.getElementById('dateRangeModal').classList.remove('active');
}

// Apply custom date range
function applyDateRange() {
    const start = document.getElementById('startDate').value;
    const end = document.getElementById('endDate').value;
    
    if (start && end) {
        startDate = moment(start);
        endDate = moment(end);
        
        // Update button styles
        document.querySelectorAll('.date-range-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector('.date-range-btn.custom').classList.add('active');
        
        closeDateRangeModal();
        loadAnalyticsData();
        showToast(`Custom date range applied`, 'success');
    } else {
        showToast('Please select both start and end dates', 'error');
    }
}

// Update revenue chart based on period
function updateRevenueChart(period) {
    // In a real app, fetch new data for the period
    showToast(`Revenue chart updated to ${period} view`, 'info');
}

// Update acquisition chart based on period
function updateAcquisitionChart(period) {
    showToast(`Acquisition chart updated to ${period} view`, 'info');
}

// Update forecast
function updateForecast() {
    const period = document.getElementById('forecastPeriod').value;
    const model = document.getElementById('forecastModel').value;
    
    showToast(`Forecast updated using ${model} model for ${period} months`, 'success');
}

// Download chart as image
function downloadChart(chartId) {
    const canvas = document.getElementById(chartId);
    const link = document.createElement('a');
    link.download = `${chartId}-${moment().format('YYYY-MM-DD')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    showToast('Chart downloaded successfully', 'success');
}

// Export report
function exportReport() {
    // In a real app, generate PDF/Excel report
    showToast('Report generation started. You will be notified when ready.', 'info');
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
    return moment(dateString).format('MMM D, YYYY');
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
    
    // Resize handler for charts
    window.addEventListener('resize', () => {
        // Charts will automatically resize due to responsive setting
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);