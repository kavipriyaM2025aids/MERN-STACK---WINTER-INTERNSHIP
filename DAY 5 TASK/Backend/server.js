
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'dotenv/config';

import studentRoutes from './studentRoutes.js';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Main route
app.get('/', (req, res) => {
    res.send('Server is running');
});

// Student routes
app.use('/students', studentRoutes);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
