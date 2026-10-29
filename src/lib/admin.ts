/**
 * Whitelist of designated marketplace administrators
 */
export const DESIGNATED_ADMIN_EMAILS: readonly string[] = [
  "hemanth17r@gmail.com",
  "admin@oneuk.co.uk",
  "oneukteam@gmail.com",
  "ramasudheerviswasi@gmail.com",
];

/**
 * Validates whether an email is authorized to access the Admin Panel
 */
export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  const envAdmins = process.env.ADMIN_EMAILS
    ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase())
    : [];
  return DESIGNATED_ADMIN_EMAILS.includes(clean) || envAdmins.includes(clean);
}
