import mongoose from "mongoose";

const searchLogSchema = new mongoose.Schema(
  {
    query: { type: String, required: true },
    matchedProductIds: [{ type: Number }],
    resultCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const SearchLog = mongoose.model("SearchLog", searchLogSchema);

