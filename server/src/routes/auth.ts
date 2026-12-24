import { requireAuth } from "../middleware/requiredAuth.js";
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const auth = Router();

// Generate JWT token for the user with 7 days expiry
const sign = (id: string) =>
  jwt.sign({ sub: id }, process.env.JWT_SECRET!, { expiresIn: "7d" });

auth.post("/register", async (req, res) => {
  const { email, password, dateOfBirth } = req.body ?? {};

  // Convert date of birth into a Date object
  const dob = new Date(dateOfBirth);

  // Calculate the date 18 years ago
  const adultLimit = new Date();
  adultLimit.setFullYear(adultLimit.getFullYear() - 18);

  // Validate email, password length and date of birth
  if (
    typeof email !== "string" || !email.includes("@") ||
    typeof password !== "string" || password.length < 8 ||
    !dateOfBirth || isNaN(dob.getTime())
  )
    return res.status(400).json({
      error: "Valid email, 8+ character password and date of birth required"
    });

  // Check whether the user is at least 18 years old
  if (dob > adultLimit)
    return res.status(403).json({ error: "You must be 18 or older" });

  try {
    // Hash the password before saving it to the database
    const passwordHash = await bcrypt.hash(password, 12);

    // Create a new user in MongoDB
    const user = await User.create({ email, passwordHash, dateOfBirth: dob });

    // Return JWT token after successful registration
    res.status(201).json({ token: sign(user.id) });

  } catch (e: any) {

    // Check if email already exists (MongoDB duplicate key error)
    if (e.code === 11000)
      return res.status(409).json({ error: "Email already registered" });

    throw e;
  }
});

auth.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  // Validate that email and password are strings
  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ error: "Email and password required" });

  // Find user by email and include passwordHash for comparison
  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select("+passwordHash");

  // Check whether user exists and password matches the stored hash
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: "Wrong email or password" });

  // Return JWT token after successful login
  res.json({ token: sign(user.id) });
});

