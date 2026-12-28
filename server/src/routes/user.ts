import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { User } from "../models/User.js";
import { Action } from "../models/Action.js";
import { requireAuth } from "../middleware/requiredAuth.js";

// Create an Express router for user-related APIs
export const users = Router();

// Apply authentication middleware to all routes below
users.use(requireAuth);


// GET: Fetch the next user to show on the dating app
// GET: Fetch the next 10 users for the dating app
users.get("/next", async (_req, res) => {

  // Get the currently logged-in user's ID
  const me = res.locals.userId;

  // Find all users whom the current user has already connected with or ignored
  const seen = await Action.find({ from: me }).distinct("to");

  // Fetch 10 users who:
  // 1. Are not the logged-in user
  // 2. Have not already been seen
  // 3. Have a valid name
  // 4. Have at least one photo
  const list = await User.find({
    _id: { $nin: [...seen, me] },
    name: { $nin: [null, ""] },
    "photos.0": { $exists: true },
  }).limit(10); // Return maximum 10 users

  // Send the list of users and their profile details to the frontend
  res.json({
    people: list.map((u) => ({
      id: u.id,
      name: u.name,
      about: u.about,

      // Calculate the user's age from their date of birth
      age: Math.floor(
        (Date.now() - u.dateOfBirth.getTime()) / 31557600000
      ),

      // Extract photo URLs and captions
      photos: u.photos.map((p) => ({
        url: p.url,
        caption: p.caption
      })),
    }))
  });
});


// POST: Perform an action (connect or ignore) on another user
users.post("/:id/action", async (req, res) => {

  // Get the logged-in user's ID
  const me = res.locals.userId;

  // Get the target user's ID from the URL parameter
  const to = req.params.id;

  // Get the action type from the request body
  const type = req.body?.type;

  // Validate the target ID, prevent self-actions,
  // and allow only connect or ignore actions
  if (!isValidObjectId(to) || to === me || !["connect", "ignore"].includes(type))
    return res.status(400).json({ error: "Invalid request" });

  // Check whether the target user actually exists
  if (!(await User.exists({ _id: to })))
    return res.status(404).json({ error: "User not found" });

  // Save or update the user's action
  // upsert: true means create a new record if one doesn't exist
  // Otherwise, update the existing action
  await Action.updateOne(
    { from: me, to },
    { type },
    { upsert: true }
  );

  // Send success response to the frontend
  res.json({ ok: true });
});