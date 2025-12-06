import app from './app';
import pool from './config/db';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // database connection check
    await pool.connect(); 
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to connect to database:', error);
  }
};

startServer();