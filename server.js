const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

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
            currentUser: null,
            sessions: []
        };
        await fs.writeFile(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

// Helper function to write data
async function writeData(data) {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API Routes
app.get('/api/data', async (req, res) => {
    try {
        const data = await readData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read data' });
    }
});

app.post('/api/data', async (req, res) => {
    try {
        await writeData(req.body);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to write data' });
    }
});

app.post('/api/login', async (req, res) => {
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
            
            res.json({ 
                success: true, 
                user: data.currentUser,
                sessionId: session.sessionId
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/register', async (req, res) => {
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
            password, // In production, hash this!
            role: 'user',
            createdAt: new Date().toISOString(),
            status: 'active'
        };
        
        data.users.push(newUser);
        await writeData(data);
        
        res.json({ success: true, user: newUser });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/logout', async (req, res) => {
    try {
        const data = await readData();
        
        if (data.currentUser) {
            // Update session
            const session = data.sessions.find(s => s.userId === data.currentUser.id);
            if (session) {
                session.logoutTime = new Date().toISOString();
            }
            
            data.currentUser = null;
            await writeData(data);
        }
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Data file: ${DATA_FILE}`);
});