export function isPatternOption({ id, name }: { id: string; name: string }) {
  return id === 'shopify-option-3' || name.trim().toLowerCase() === 'pattern';
}

export function withoutPatternValues(
  values: string[],
  options: { id: string; name: string; values: { id: string }[] }[],
) {
  const excluded = new Set(
    options
      .filter(isPatternOption)
      .flatMap((option) => option.values.map(({ id }) => id)),
  );
  return values.filter((id) => !excluded.has(id));
}
