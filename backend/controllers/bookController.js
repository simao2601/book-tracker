import Book, { BOOK_STATUSES } from "../models/Book.js";
import { handleError } from "../utils/handleError.js";

export async function createBook(req, res) {
  try {
    const { title, author, status, notes } = req.body ?? {};
    const book = await Book.create({
      owner: req.userId,
      title,
      author,
      status,
      notes,
    });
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
    const filter = { owner: req.userId };
    if (status) {
      filter.status = status;
    }
    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    handleError(res, error);
  }
}

export async function getBookById(req, res) {
  try {
    const book = await Book.findOne({ _id: req.params.id, owner: req.userId });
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
    const book = await Book.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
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
    const book = await Book.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId,
    });
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json({ message: "Book deleted" });
  } catch (error) {
    handleError(res, error);
  }
}