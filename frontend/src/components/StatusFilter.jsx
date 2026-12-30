import { STATUS_LABELS } from "../constants.js";

function StatusFilter({ books, selected, onSelect }) {
  const options = [
    { value: "all", label: "All", count: books.length },
    ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
      value,
      label,
      count: books.filter((book) => book.status === value).length,
    })),
  ];

  return (
    <div className="filter" role="group" aria-label="Filter by status">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={selected === option.value}
          onClick={() => onSelect(option.value)}
        >
          {option.label} ({option.count})
        </button>
      ))}
    </div>
  );
}

export default StatusFilter;