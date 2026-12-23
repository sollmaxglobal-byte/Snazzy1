-- Grant the admin role to the allowlisted operator accounts.
-- Idempotent: re-running is a no-op for accounts that already hold the role,
-- and it inserts nothing for emails that do not exist yet.
INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'::public.app_role
FROM auth.users u
WHERE lower(u.email) IN (
  'mokiawajovette237@gmail.com',
  'sollmaxglobal@gmail.com',
  'mokiawajovert@gmail.com'
)
ON CONFLICT (user_id, role) DO NOTHING;
