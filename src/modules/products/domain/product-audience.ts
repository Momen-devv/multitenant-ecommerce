export const productAudienceOptions = {
  genderValueId: 'marketplace-gender',
  ageGroupValueId: 'marketplace-age-group',
} as const;

export type ProductAudience = Partial<
  Record<keyof typeof productAudienceOptions, string | null>
>;
