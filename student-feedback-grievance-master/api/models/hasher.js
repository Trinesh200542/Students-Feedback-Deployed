import bcrypt from "bcrypt";

const password = "Joshua@123";   // your chosen password
const hashed = await bcrypt.hash(password, 10);
console.log(hashed);
