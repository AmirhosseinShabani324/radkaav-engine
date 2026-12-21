import type { SearchNote } from "../schemas/caseSchema";

export function clean(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15))
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function findNotes(query: string, notes: SearchNote[]): SearchNote[] {
  const cleanedQuery = clean(query);
  const compactQuery = cleanedQuery.replace(/\s+/g, "");
  if (compactQuery.length < 2) return [];

  const words = cleanedQuery.split(" ").filter((w) => w.length > 1 || /\d/.test(w));
  if (!words.length) return [];

  const indexed = notes.map((note) => {
    const text = clean([note.title, note.body, note.timestamp, ...note.keywords].join(" "));
    const compactText = text.replace(/\s+/g, "");
    const hitCount = words.filter((w) => text.includes(w) || compactText.includes(w)).length;
    const exactCompact = compactText.includes(compactQuery);
    return { note, hitCount, exactCompact };
  });

  // اولویت اول: تطابق همه کلمات یا تطابق بدون فاصله (مثل تگ۰۲)
  const strict = indexed.filter((item) => item.exactCompact || item.hitCount === words.length);
  if (strict.length > 0) return strict.map((item) => item.note);

  // پشتیبان هوشمند: اگر بازیکن کلمه اضافه نوشت، نزدیک‌ترین یادداشت‌ها را به ترتیب بیشترین شباهت برگردان
  return indexed
    .filter((item) => item.hitCount > 0)
    .sort((a, b) => b.hitCount - a.hitCount)
    .map((item) => item.note);
}