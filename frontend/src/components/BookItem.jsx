import { useState } from "react";
import { STATUS_LABELS } from "../constants.js";
import BookForm from "./BookForm.jsx";

function BookItem({ book, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  async function handleUpdate(changes) {
    await onUpdate(book._id, changes);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${book.title}"?`)) {
      return;
    }
    try {
      await onDelete(book._id);
    } catch (err) {
      setError(err.message);
    }
  }

  if (editing) {
    return (
      <li>
        <BookForm
          book={book}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li>
      <h3>{book.title}</h3>
      <p>{book.author}</p>
      <p>{STATUS_LABELS[book.status]}</p>
      {book.notes && <p>{book.notes}</p>}
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => setEditing(true)}>
        Edit
      </button>
      <button type="button" onClick={handleDelete}>
        Delete
      </button>
    </li>
  );
}

export default BookItem;