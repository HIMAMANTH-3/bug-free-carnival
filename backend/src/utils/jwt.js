export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === 'replace_this_with_a_long_random_secret') return null;
  return secret;
}
