const app = require('./app');
const pool = require('./config/db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.getConnection();
    console.log('Kết nối database thành công!');

    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Kết nối database thất bại:', error.message);
    process.exit(1);
  }
}

startServer();