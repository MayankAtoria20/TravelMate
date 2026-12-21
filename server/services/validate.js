export function validateRegistration({ name, email, password } = {}) {
  const errors = [];
  if (typeof name !== "string" || name.trim().length < 2) errors.push("Name must be at least 2 characters");
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.push("Enter a valid email address");
  if (typeof password !== "string" || password.length < 8) errors.push("Password must be at least 8 characters");
  else if (password.length > 72) errors.push("Password must be at most 72 characters"); // bcrypt's limit
  return errors;
}
