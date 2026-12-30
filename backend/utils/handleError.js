export function handleError(res, error) {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid id or data" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "Email already registered" });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
}