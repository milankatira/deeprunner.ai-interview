import express from 'express';
import swaggerUi from 'swagger-ui-express';
import specs from './swagger';
import authRoutes from './routes/authRoutes';
// import rfpRoutes from './routes/rfpRoutes'; // Temporarily commented out for testing
import uploadRoutes from './routes/uploadRoutes';
// import responseRoutes from './routes/responseRoutes'; // Temporarily commented out for testing
import path from 'path';
import cors from 'cors';
import rfpRoutes from './routes/rfpRoutes';
import responseRoutes from './routes/responseRoutes';
import errorHandler from './middleware/errorHandler';

const app = express();

// Middleware
app.use(express.json({ limit: '5mb' }));
app.use(cors());

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rfps', rfpRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/responses', responseRoutes);

// Swagger UI route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.get('/', (req, res) => {
  res.send('RFP Contract Management System Backend is running!');
});

app.use(errorHandler);

export default app;