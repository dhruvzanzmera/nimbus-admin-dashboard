const USERS_KEY = "nimbus-users";
const SESSION_KEY = "nimbus-session";
const PASSWORD_OVERRIDES_KEY = "nimbus-password-overrides";
export const DEMO_PASSWORD = "nimbus123";

export const DEMO_ACCOUNTS = [
  { name: "Alex Morgan", email: "superadmin@nimbus.com", role: "Super Admin" },
  { name: "Jordan Lee", email: "admin@nimbus.com", role: "Admin" },
  { name: "Riya Jain", email: "manager@nimbus.com", role: "Manager" },
  { name: "Sam Taylor", email: "staff@nimbus.com", role: "Staff" },
];

export const ROLE_ACCESS = {
  "Super Admin": ["/", "/users", "/orders", "/products", "/inventory", "/revenue", "/reports", "/settings", "/team", "/profile"],
  Admin: ["/", "/users", "/orders", "/products", "/inventory", "/revenue", "/reports", "/profile"],
  Manager: ["/", "/users", "/orders", "/products", "/inventory", "/reports", "/profile"],
  Staff: ["/", "/orders", "/inventory", "/profile"],
};

export const ACCESS_PAGES = [
  { path: "/", label: "Overview" },
  { path: "/users", label: "Customers" },
  { path: "/orders", label: "Orders" },
  { path: "/products", label: "Products" },
  { path: "/inventory", label: "Inventory" },
  { path: "/revenue", label: "Revenue" },
  { path: "/reports", label: "Reports" },
  { path: "/settings", label: "Settings" },
  { path: "/team", label: "Team & Access" },
  { path: "/profile", label: "Profile Settings" },
];

function readStoredUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function readPasswordOverrides() {
  return JSON.parse(localStorage.getItem(PASSWORD_OVERRIDES_KEY) || "{}");
}

function getPublicUser(user) {
  return { name: user.name, email: user.email, role: user.role };
}

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password hashing is unavailable in this browser.");
  }
  const bytes = new TextEncoder().encode(password);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function getSession() {
  const session = localStorage.getItem(SESSION_KEY);
  return session ? JSON.parse(session) : null;
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(getPublicUser(user)));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function authenticate(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readStoredUsers();
  const storedUser = users.find((user) => user.email === normalizedEmail);

  if (storedUser) {
    if ((await hashPassword(password)) !== storedUser.passwordHash) {
      throw new Error("That email and password combination isn’t correct.");
    }
    return getPublicUser(storedUser);
  }

  const demoUser = DEMO_ACCOUNTS.find((user) => user.email === normalizedEmail);
  if (!demoUser) throw new Error("No account found for that email address.");
  const overrides = readPasswordOverrides();
  const overrideHash = overrides[normalizedEmail];
  if (overrideHash) {
    if ((await hashPassword(password)) !== overrideHash) {
      throw new Error("That email and password combination isn’t correct.");
    }
  } else if (password !== DEMO_PASSWORD) {
    throw new Error("Use the demo password shown below the sign-in form.");
  }
  return getPublicUser(demoUser);
}

export async function registerUser(name, email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingEmails = [
    ...DEMO_ACCOUNTS.map((user) => user.email),
    ...readStoredUsers().map((user) => user.email),
  ];
  if (existingEmails.includes(normalizedEmail)) {
    throw new Error("An account already exists for that email address.");
  }

  const user = {
    name: name.trim(),
    email: normalizedEmail,
    role: "Staff",
    passwordHash: await hashPassword(password),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([...readStoredUsers(), user]));
  return getPublicUser(user);
}

export async function resetUserPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const demoUser = DEMO_ACCOUNTS.find((user) => user.email === normalizedEmail);
  const storedUsers = readStoredUsers();
  const storedUser = storedUsers.find((user) => user.email === normalizedEmail);
  if (!demoUser && !storedUser) throw new Error("No account found for that email address.");

  const passwordHash = await hashPassword(password);
  if (storedUser) {
    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(storedUsers.map((user) => user.email === normalizedEmail ? { ...user, passwordHash } : user))
    );
  } else {
    localStorage.setItem(PASSWORD_OVERRIDES_KEY, JSON.stringify({
      ...readPasswordOverrides(),
      [normalizedEmail]: passwordHash,
    }));
  }
}

export async function changeUserPassword(user, currentPassword, nextPassword) {
  await authenticate(user.email, currentPassword);
  await resetUserPassword(user.email, nextPassword);
}
