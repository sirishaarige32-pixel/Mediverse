import { app } from './app.js';
import { config } from './config/index.js';
import { pool } from './database/pool.js';

async function bootstrap() {
  try {
    // Verify database connection if postgres service is available
    pool.query('SELECT NOW();').then(() => {
      console.log('✓ PostgreSQL Database connection pool initialized successfully.');
    }).catch((err) => {
      console.warn('! Notice: Local PostgreSQL service offline or unreachable. Backend running in detached mode.');
    });

    app.listen(config.port, () => {
      console.log(`====================================================`);
      console.log(` MediVerse AI — Healthcare Monolith Backend Server `);
      console.log(` Listening on port: ${config.port} (${config.nodeEnv}) `);
      console.log(` Health check: http://localhost:${config.port}/api/v1/health `);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
