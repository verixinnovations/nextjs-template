export function getInitials(name: string) {
  if (!name) return '';

  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return initials;
}
