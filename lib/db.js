// import mysql from "mysql2/promise";

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT || 3306),
//   user: process.env.DB_USER,
//   password:  "123qwe!@#",
//   database: process.env.DB_NAME,
//   ssl: { rejectUnauthorized: false },   // pehle yeh
//   connectTimeout: 10000,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export default pool;


// import mysql from "mysql2/promise";

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT || 3306),
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   allowPublicKeyRetrieval: true,   // ssl wali line hata do
//   connectTimeout: 10000,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export default pool;




// import mysql from "mysql2/promise";

// const pool = mysql.createPool({
//   host: process.env.APOLLO_DB_HOST || process.env.DB_HOST,
//   port: Number(process.env.APOLLO_DB_PORT || process.env.DB_PORT || 3306),
//   user: process.env.APOLLO_DB_USER || process.env.DB_USER,
//   password: process.env.APOLLO_DB_PASSWORD || process.env.DB_PASSWORD,
//   database: process.env.APOLLO_DB_NAME || process.env.DB_NAME,
//   allowPublicKeyRetrieval: true,
//   connectTimeout: 10000,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export default pool;


import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "139.167.173.43",
  port: 3306,
  user: process.env.APOLLO_DB_USER || process.env.DB_USER,
  password: "123qwe!@#",
  database: "apollo_web",
  allowPublicKeyRetrieval: true,
  connectTimeout: 10000,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;
