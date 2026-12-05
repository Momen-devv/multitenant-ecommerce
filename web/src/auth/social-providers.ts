export const socialProviders = [
  ['google', 'Google'],
  ['github', 'GitHub'],
] as const;

export type SocialProvider = (typeof socialProviders)[number][0];
export type SocialAvailability = Record<SocialProvider, boolean> | null;
