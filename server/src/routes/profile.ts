
import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/requiredAuth.js";

// Configure Cloudinary using credentials stored in .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// Configure Multer to receive images in memory (not save them locally)
// Maximum allowed image size: 8 MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }
});

// Create profile router
export const profile = Router();

// Protect all profile routes (only logged-in users can access them)
profile.use(requireAuth);

// GET: Fetch the logged-in user's profile
profile.get("/", async (_req, res) => {
  res.json(await User.findById(res.locals.userId));
});

// PATCH: Update user's name and about information
profile.patch("/", async (req, res) => {
  const { name, about } = req.body ?? {};

  const user = await User.findByIdAndUpdate(
    res.locals.userId,
    { name, about },
    { new: true, runValidators: true }
  );

  res.json(user);
});

// POST: Upload a profile photo to Cloudinary
profile.post("/photos", upload.single("photo"), async (req, res) => {

  // Check whether an image was uploaded
  if (!req.file?.mimetype.startsWith("image/"))
    return res.status(400).json({ error: "Image required" });

  // Get caption from request body (maximum 150 characters)
  const caption = String(req.body.caption ?? "").slice(0, 150);

  // Find the logged-in user in MongoDB
  const user = await User.findById(res.locals.userId);

  // Allow a maximum of 6 profile photos per user
  if (!user || user.photos.length >= 6)
    return res.status(400).json({ error: "Maximum 6 photos" });

  // Convert image buffer into Base64 data URL
  const data = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

  // Upload image to Cloudinary inside the profiles folder
  const result = await cloudinary.uploader.upload(data, {
    folder: "profiles",
    format: "jpg"
  });

  // Save Cloudinary image URL, public ID and caption in MongoDB
  user.photos.push({
    url: result.secure_url,
    publicId: result.public_id,
    caption
  });

  await user.save();

  // Return updated photos to frontend
  res.status(201).json(user.photos);
});

// DELETE: Remove a profile photo
profile.delete("/photos/:photoId", async (req, res) => {

  // Find the logged-in user
  const user = await User.findById(res.locals.userId);

  // Find the specific photo using its MongoDB subdocument ID
  const photo = user?.photos.id(req.params.photoId);

  // Return 404 if user or photo does not exist
  if (!user || !photo)
    return res.status(404).json({ error: "Photo not found" });

  // Delete the image from Cloudinary using its public ID
  await cloudinary.uploader.destroy(photo.publicId!);

  // Remove the photo from MongoDB
  photo.deleteOne();
  await user.save();

  // Return remaining photos
  res.json(user.photos);
});
