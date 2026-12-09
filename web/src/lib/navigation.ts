const storeManagementLink = {
  name: 'Store management',
  href: '/manage',
} as const;

export const accountProfilePath = '/account/profile';

export const dashboardLinks = [
  { name: 'Analyses', href: '/admin/analysis' },
  { name: 'Analyses', href: '/manage/analysis' },
  { name: 'Profile', href: accountProfilePath },
  { name: 'Security', href: '/account/security' },
  { name: 'Saved addresses', href: '/account/addresses' },
  { name: 'Orders', href: '/account/orders' },
  { name: 'Checkouts', href: '/account/checkouts' },
  { name: 'Invitations', href: '/account/invitations' },
  { name: 'Notifications', href: '/account/notifications' },
  storeManagementLink,
  { name: 'Billing', href: '/manage/billing' },
  { name: 'Store orders', href: '/manage/orders' },
  { name: 'Products', href: '/manage/products' },
  { name: 'Categories', href: '/manage/categories' },
  { name: 'Coupons', href: '/manage/coupons' },
  { name: 'Team', href: '/manage/team' },
  { name: 'Store assistant', href: '/manage/assistant' },
  { name: 'Store settings', href: '/manage/settings/store' },
  { name: 'Checkout settings', href: '/manage/settings/checkout' },
  { name: 'Payments', href: '/manage/settings/payments' },
  { name: 'Platform users', href: '/admin/users' },
  { name: 'Platform stores', href: '/admin/stores' },
  { name: 'Audit log', href: '/admin/audit' },
  { name: 'Platform plans', href: '/admin/plans' },
  { name: 'Platform catalog', href: '/admin/catalog' },
  { name: 'Platform assistant', href: '/admin/assistant' },
] as const;

export type DashboardPath = (typeof dashboardLinks)[number]['href'];

export const storefrontWorkspaceLinks = [
  { name: 'Account', href: accountProfilePath },
  storeManagementLink,
] as const;
