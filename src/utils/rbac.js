export const isStaffRole = (user) => {
  if (!user) return false;
  // If the user's role is not one of the standard public roles, they are staff.
  // This allows custom roles (like 'accountant', 'moderator') to access the admin panel.
  const publicRoles = ['buyer', 'owner', 'agent', 'builder', 'vendor'];
  return !publicRoles.includes(user.role);
};

export const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.role === 'admin') return true; // Admin has all permissions
  if (user.permissions && user.permissions.includes('*')) return true; // Wildcard
  if (!user.permissions) return false;
  return user.permissions.includes(permission);
};
