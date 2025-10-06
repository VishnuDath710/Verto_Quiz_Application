import app from './app.js';
import pool from './config/database.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test the database connection
    const client = await pool.connect();
    console.log('Database connected successfully.');
    client.release(); // Release the client back to the pool

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server or connect to the database.', error);
    process.exit(1);
  }
};

startServer();