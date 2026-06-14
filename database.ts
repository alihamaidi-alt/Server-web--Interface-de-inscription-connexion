import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

/* connection*/
const db = mysql.createPool({
    host: "localhost",
    user: "utilisateur",
    password: "motsdepasse",
    database: "nomtable"
});

export { db, /*dbtest*/ };