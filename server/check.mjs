import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const users = await db.collection("users").find().toArray();
const actions = await db.collection("actions").find().toArray();
const email = (id) => users.find((u) => String(u._id) === String(id))?.email;

console.table(users.map((u) => ({ email: u.email, name: u.name ?? "", photos: u.photos?.length ?? 0 })));
console.table(actions.map((a) => ({ from: email(a.from), to: email(a.to), type: a.type })));
await mongoose.disconnect();