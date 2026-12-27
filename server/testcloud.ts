import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
console.log("Cloud:", cloud, "| Key:", key);

const timestamp = Math.floor(Date.now() / 1000);
const form = new FormData();
form.append("file", "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==");
form.append("api_key", key);
form.append("timestamp", String(timestamp));
form.append("signature", cloudinary.utils.api_sign_request({ timestamp }, secret));

const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
console.log("Status:", res.status);
console.log("Reason:", res.headers.get("x-cld-error"));
console.log((await res.text()).slice(0, 500));