import { Pool } from "pg";

const pool = new Pool({
  user: "postgres",
  password: "Pranshu47#",
  host: "localhost",
  port: 5432,
  database: "github_ai",
});

const dbConnection = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("Database Connected!!");
  } catch (err) {
    console.log(err.message);
  }
};

export { pool };
export default dbConnection;