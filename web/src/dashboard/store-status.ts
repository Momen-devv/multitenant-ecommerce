const storeStatusLabels: Record<string, string> = {
  active: 'Active',
  owner_closed: 'Closed by owner',
  platform_suspended: 'Suspended by platform',
};

export function storeStatusLabel(status: string) {
  return storeStatusLabels[status] ?? status;
}
