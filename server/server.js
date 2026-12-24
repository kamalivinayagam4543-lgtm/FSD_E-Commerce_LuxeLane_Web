
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to LuxeLane Backend!');
});

// Health check API
app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'LuxeLane API is running!'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
