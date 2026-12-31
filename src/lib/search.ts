import type { Contact } from "./types";

/** Matches name, $username, email or phone digits. */
export function searchContacts(contacts: Contact[], query: string) {
  const q = query.trim().toLowerCase().replace(/^\$/, "");
  if (!q) return contacts;
  const digits = q.replace(/\D/g, "");
  const phoneLike = digits.length >= 3 && /^[\d\s()+-]+$/.test(q);
  return contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.username.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (phoneLike && c.phone.replace(/\D/g, "").includes(digits)),
  );
}
