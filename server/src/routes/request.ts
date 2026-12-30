import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { Action } from "../models/Action.js";
import { requireAuth } from "../middleware/requiredAuth.js";

// Create an Express router for handling connection requests
export const requests = Router();

// Apply authentication middleware to all routes
requests.use(requireAuth);


// GET: Fetch all pending connection requests received by the logged-in user
requests.get("/", async (_req, res) => {

  // Find connection requests where:
  // 1. The logged-in user is the receiver
  // 2. The action type is connect
  // 3. The request is not already accepted or rejected
  const list = await Action.find({
    to: res.locals.userId,
    type: "connect",
    status: { $nin: ["accepted", "rejected"] },
  })

  // Populate sender details from the User collection
  // Fetch only name, about and photos fields
  .populate<{ from: any }>("from", "name about photos");

  // Filter out deleted users and return their profile information
  res.json(
    list.filter((r) => r.from).map((r) => ({
      id: r.from.id,
      name: r.from.name,
      about: r.from.about,

      // Get the URL of the sender's first photo
      photo: r.from.photos[0]?.url,
    }))
  );
});


// POST: Accept or reject a received connection request
requests.post("/:fromId", async (req, res) => {

  // Get the logged-in user's ID
  const me = res.locals.userId;

  // Get the sender's ID from the URL parameter
  const from = req.params.fromId;

  // Get the requested status from the request body
  const { status } = req.body ?? {};

  // Validate sender ID and allow only accepted or rejected status
  if (!isValidObjectId(from) || !["accepted", "rejected"].includes(status))
    return res.status(400).json({ error: "Invalid request" });


  // Find the connection request and update its status
  // The request must belong to the logged-in user
  // and must not already be accepted or rejected
  const found = await Action.findOneAndUpdate(
    {
      from,
      to: me,
      type: "connect",
      status: { $nin: ["accepted", "rejected"] }
    },
    { status }
  );

  // If no matching request exists, return a 404 error
  if (!found)
    return res.status(404).json({ error: "Request not found" });


  // Update the sender's action so they don't appear again
  // in the logged-in user's Discover section
  await Action.updateOne(
    { from: me, to: from },

    // If accepted, save connect; otherwise, save ignore
    // Also update the request status
    {
      type: status === "accepted" ? "connect" : "ignore",
      status
    },

    // Create a new document if no matching action exists
    { upsert: true }
  );


  // Send success response to the frontend
  res.json({ ok: true });
});