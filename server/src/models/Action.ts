import { Schema, model } from "mongoose";

const actionSchema = new Schema({
  from: { type: Schema.Types.ObjectId, ref: "User", required: true },
  to: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["connect", "ignore"], required: true },
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
}, { timestamps: true });

actionSchema.index({ from: 1, to: 1 }, { unique: true });

export const Action = model("Action", actionSchema);

