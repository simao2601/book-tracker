import { STATUS_LABELS } from "../constants.js";
import { getSpineStyle } from "../utils/spines.js";

function Bookcase({ books, filter, selectedId, onSelect }) {
  const statuses = Object.keys(STATUS_LABELS).filter(
    (status) => filter === "all" || filter === status
  );

  return (
    <div className="bookcase">
      {statuses.map((status) => (
        <section key={status} className="shelf">
          <ul>
            {books
              .filter((book) => book.status === status)
              .map((book) => (
                <li key={book._id}>
                  <button
                    type="button"
                    className="spine"
                    style={getSpineStyle(book.title)}
                    aria-pressed={book._id === selectedId}
                    onClick={() => onSelect(book._id)}
                  >
                    <span>{book.title}</span>
                  </button>
                </li>
              ))}
          </ul>
          <h2>{STATUS_LABELS[status]}</h2>
        </section>
      ))}
    </div>
  );
}

export default Bookcase;