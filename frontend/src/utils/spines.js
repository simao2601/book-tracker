const COLORS = [
  { background: "#c23f2b", color: "#ffffff", band: "#f0b7ab" },
  { background: "#1d3a5f", color: "#ffffff", band: "#8fb0d6" },
  { background: "#e3a92f", color: "#16202a", band: "#16202a" },
  { background: "#2c6349", color: "#ffffff", band: "#a5cfb9" },
  { background: "#f6f7f5", color: "#16202a", band: "#c23f2b" },
  { background: "#5d2c47", color: "#ffffff", band: "#d9a9c3" },
];

function titleToNumber(title) {
  let number = 0;
  for (const letter of title) {
    number = (number * 31 + letter.charCodeAt(0)) % 9973;
  }
  return number;
}

export function getSpineStyle(title) {
  const number = titleToNumber(title);
  const isLong = title.length > 10;
  const { background, color, band } =
    COLORS[Math.floor(number / 4) % COLORS.length];

  return {
    width: isLong ? 72 : 50 + (number % 4) * 7,
    height: isLong ? 272 : 220 + (number % 5) * 13,
    fontSize: isLong ? 18 : 22,
    background,
    color,
    "--band": band,
  };
}