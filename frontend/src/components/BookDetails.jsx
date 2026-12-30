import { useState } from "react";
import BookForm from "./BookForm.jsx";

function BookDetails({ book, onUpdate, onDelete }) {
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
      <BookForm
        book={book}
        onSubmit={handleUpdate}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <section className="details">
      <div>
        <h2>{book.title}</h2>
        <p>{book.author}</p>
        <p className="notes">{book.notes || "No notes yet."}</p>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="actions">
        <button type="button" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button type="button" className="danger" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </section>
  );
}

export default BookDetails;