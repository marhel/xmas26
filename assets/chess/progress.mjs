// Vilket pussel som är nästa olösta. solved är en Set med id:n.

export function firstUnsolved(puzzles, solved, category) {
  return puzzles.find(p => p.category === category && !solved.has(p.id));
}

// Nästa olösta i samma kategori (runt till kategorins början), annars nästa olösta i listan.
export function nextUnsolved(puzzles, solved, currentId) {
  const index = puzzles.findIndex(p => p.id === currentId);
  const { category } = puzzles[index];
  const after = [...puzzles.slice(index + 1), ...puzzles.slice(0, index + 1)];
  return after.find(p => p.category === category && !solved.has(p.id)) ?? after.find(p => !solved.has(p.id));
}
