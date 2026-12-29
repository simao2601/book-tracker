import Book from "../models/Book.js";

export async function createBook(req, res) {
  try {
    const { title, author, status, notes } = req.body ?? {};
    const book = await Book.create({ title, author, status, notes });
    res.status(201).json(book);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Server error" });
  }
}

export async function getBooks(req, res) {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
}