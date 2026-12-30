import mongoose from "mongoose";
export const BOOK_STATUSES = ["to-read", "reading", "read"];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: BOOK_STATUSES,
        message: "Status must be to-read, reading or read",
      },
      default: "to-read",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Book", bookSchema);