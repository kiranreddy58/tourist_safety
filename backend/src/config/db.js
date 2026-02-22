import { Sequelize } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create SQLite database connection
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database/tourist_safety.db'),
  logging: (msg) => logger.debug(msg),
  define: {
    timestamps: true,
    underscored: false,
  },
});

const connectDB = async () => {
  try {
    // Test the connection
    await sequelize.authenticate();
    logger.info('SQLite database connected successfully');

    // Sync all models
    const force = process.env.DB_SYNC_FORCE === 'true';
    await sequelize.sync({ force });
    logger.info(`Database synchronized (force: ${force})`);

  } catch (error) {
    logger.error(`Error connecting to SQLite database: ${error.message}`);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  try {
    await sequelize.close();
    logger.info('SQLite database connection closed due to app termination');
    process.exit(0);
  } catch (error) {
    logger.error('Error closing database connection:', error);
    process.exit(1);
  }
});

export { connectDB, sequelize };
