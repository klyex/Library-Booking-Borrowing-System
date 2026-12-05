export const PREDEFINED_CATEGORIES = [
  "Arts",
  "Business and Management",
  "Computer Science",
  "Education",
  "Engineering",
  "Fiction",
  "General Reference",
  "History",
  "Information Technology",
  "Language",
  "Literature",
  "Mathematics",
  "Non-fiction",
  "Science",
  "Social Sciences",
] as const;

export function mergeCategories(existing: (string | null | undefined)[]) {
  const categories = new Map<string, string>();
  for (const category of [...PREDEFINED_CATEGORIES, ...existing]) {
    const trimmed = category?.trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase();
    if (!categories.has(key)) categories.set(key, trimmed);
  }
  return [...categories.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}
