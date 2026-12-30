import Book, { BOOK_STATUSES } from "../models/Book.js";

function handleError(res, error) {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid id or data" });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
}

export async function createBook(req, res) {
  try {
    const { title, author, status, notes } = req.body ?? {};
    const book = await Book.create({ title, author, status, notes });
    res.status(201).json(book);
  } catch (error) {
    handleError(res, error);
  }
}

export async function getBooks(req, res) {
  try {
    const { status } = req.query;
    if (status && !BOOK_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status filter" });
    }
    const filter = status ? { status } : {};
    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    handleError(res, error);
  }
}

export async function getBookById(req, res) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json(book);
  } catch (error) {
    handleError(res, error);
  }
}

export async function updateBook(req, res) {
  try {
    const { title, author, status, notes } = req.body ?? {};
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { title, author, status, notes },
      { returnDocument: "after", runValidators: true }
    );
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json(book);
  } catch (error) {
    handleError(res, error);
  }
}

export async function deleteBook(req, res) {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json({ message: "Book deleted" });
  } catch (error) {
    handleError(res, error);
  }
}