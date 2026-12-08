export function hasRole(roles: string | null | undefined, required: string) {
  return roles?.split(',').some((role) => role.trim() === required) ?? false;
}
