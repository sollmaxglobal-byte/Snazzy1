/** Accounts that always hold the admin role. */
export const ALWAYS_ADMIN_EMAILS = [
  "mokiawajovette237@gmail.com",
  "sollmaxglobal@gmail.com",
  "mokiawajovert@gmail.com",
];

export function isAlwaysAdminEmail(email: string | null | undefined): boolean {
  return !!email && ALWAYS_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
