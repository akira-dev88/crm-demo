const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve static files from public directory

// Helper function to read data
async function readData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist, create it with default data
        const defaultData = {
            users: [
                {
                    id: 'admin123',
                    name: 'Admin User',
                    email: 'admin@crm.com',
                    password: 'YWRtaW4xMjM=',
                    role: 'admin',
                    createdAt: new Date().toISOString(),
                    status: 'active'
                }
            ],
            customers: [],
            sales: [],
            products: [],
            sessions: [],
            currentUser: null
        };
        await fs.writeFile(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

// Helper function to write data
async function writeData(data) {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// Helper to check authentication
async function checkAuth(req) {
    const sessionId = req.headers['x-session-id'];
    if (!sessionId) return null;
    
    const data = await readData();
    const session = data.sessions.find(s => s.sessionId === sessionId && !s.logoutTime);
    
    if (session) {
        const user = data.users.find(u => u.id === session.userId);
        if (user && user.status === 'active') {
            return { user, session };
        }
    }
    return null;
}

// ==================== AUTH ROUTES ====================

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await readData();
        
        const user = data.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            if (user.status !== 'active') {
                return res.status(403).json({ error: 'Account not active' });
            }
            
            // Create session
            const session = {
                userId: user.id,
                loginTime: new Date().toISOString(),
                sessionId: Date.now().toString(36) + Math.random().toString(36).substr(2)
            };
            
            data.sessions.push(session);
            data.currentUser = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                loginTime: session.loginTime
            };
            
            await writeData(data);
            
            // Don't send password
            const { password: _, ...userWithoutPassword } = user;
            
            res.json({ 
                success: true, 
                user: userWithoutPassword,
                sessionId: session.sessionId
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const data = await readData();
        
        // Check if user exists
        if (data.users.some(u => u.email === email)) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        // Create new user
        const newUser = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            name,
            email,
            password,
            role: 'user',
            createdAt: new Date().toISOString(),
            status: 'active'
        };
        
        data.users.push(newUser);
        await writeData(data);
        
        // Don't send password
        const { password: _, ...userWithoutPassword } = newUser;
        
        res.json({ success: true, user: userWithoutPassword });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Logout
app.post('/api/auth/logout', async (req, res) => {
    try {
        const sessionId = req.headers['x-session-id'];
        const data = await readData();
        
        const session = data.sessions.find(s => s.sessionId === sessionId);
        if (session) {
            session.logoutTime = new Date().toISOString();
        }
        
        data.currentUser = null;
        await writeData(data);
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Check session
app.get('/api/auth/session', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (auth) {
            const { password, ...userWithoutPassword } = auth.user;
            res.json({ 
                authenticated: true, 
                user: userWithoutPassword,
                session: auth.session 
            });
        } else {
            res.json({ authenticated: false });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// ==================== CUSTOMER ROUTES ====================

// Get all customers
app.get('/api/customers', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        res.json(data.customers || []);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// Get single customer
app.get('/api/customers/:id', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        const customer = data.customers.find(c => c.id === req.params.id);
        
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        res.json(customer);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch customer' });
    }
});

// Create customer
app.post('/api/customers', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        const { name, email, phone, company, address, type, notes } = req.body;
        
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }
        
        // Check if customer with same email exists
        if (data.customers.some(c => c.email === email)) {
            return res.status(400).json({ error: 'Customer with this email already exists' });
        }
        
        const newCustomer = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            name,
            email,
            phone: phone || '',
            company: company || '',
            address: address || '',
            status: 'active',
            type: type || 'regular',
            notes: notes || '',
            createdAt: new Date().toISOString(),
            createdBy: auth.user.id,
            lastContact: new Date().toISOString()
        };
        
        data.customers.push(newCustomer);
        await writeData(data);
        
        res.status(201).json(newCustomer);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create customer' });
    }
});

// Update customer
app.put('/api/customers/:id', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        const customerIndex = data.customers.findIndex(c => c.id === req.params.id);
        
        if (customerIndex === -1) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        data.customers[customerIndex] = {
            ...data.customers[customerIndex],
            ...req.body,
            id: req.params.id,
            updatedAt: new Date().toISOString(),
            updatedBy: auth.user.id
        };
        
        await writeData(data);
        res.json(data.customers[customerIndex]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update customer' });
    }
});

// Delete customer (soft delete)
app.delete('/api/customers/:id', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        const customerIndex = data.customers.findIndex(c => c.id === req.params.id);
        
        if (customerIndex === -1) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        data.customers[customerIndex].status = 'deleted';
        data.customers[customerIndex].deletedAt = new Date().toISOString();
        data.customers[customerIndex].deletedBy = auth.user.id;
        
        await writeData(data);
        res.json({ success: true, message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete customer' });
    }
});

// ==================== DASHBOARD ROUTES ====================

// Get dashboard stats
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        const data = await readData();
        
        const stats = {
            totalCustomers: data.customers.length,
            activeCustomers: data.customers.filter(c => c.status === 'active').length,
            vipCustomers: data.customers.filter(c => c.type === 'vip').length,
            totalUsers: data.users.length,
            activeSessions: data.sessions.filter(s => !s.logoutTime).length,
            recentCustomers: data.customers.slice(-5).reverse()
        };
        
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// ==================== ADMIN ROUTES ====================

// Get all users (admin only)
app.get('/api/admin/users', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth || auth.user.role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden' });
        }
        
        const data = await readData();
        const users = data.users.map(u => {
            const { password, ...userWithoutPassword } = u;
            return userWithoutPassword;
        });
        
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Update user (admin only)
app.put('/api/admin/users/:id', async (req, res) => {
    try {
        const auth = await checkAuth(req);
        if (!auth || auth.user.role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden' });
        }
        
        const data = await readData();
        const userIndex = data.users.findIndex(u => u.id === req.params.id);
        
        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        data.users[userIndex] = {
            ...data.users[userIndex],
            ...req.body,
            id: req.params.id,
            updatedAt: new Date().toISOString()
        };
        
        await writeData(data);
        
        const { password, ...userWithoutPassword } = data.users[userIndex];
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update user' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Data file: ${DATA_FILE}`);
});