import app from './app'; // Import the app instance
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import http from 'http';
import { initSocket } from './utils/socket';
import { initElasticsearch } from './utils/elasticsearch';
import logger from './utils/logger';

dotenv.config();

const server = http.createServer(app);
export const PORT = process.env.PORT || 8000;

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI as string)
  .then(() => logger.info('MongoDB connected'))
  .catch(err => logger.error('MongoDB connection error:', err));

// Initialize Elasticsearch index
initElasticsearch();

// Initialize WebSocket server
initSocket(server);

server.listen(PORT, (err?: Error) => {
  if (err) {
    logger.error('Error starting server:', err);
  } else {
    logger.info(`Server running on port ${PORT}`);
  }
});