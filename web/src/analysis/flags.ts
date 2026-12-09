import 'server-only';

export function analysisEnabled(scope: 'admin' | 'owner') {
  const flag =
    scope === 'admin'
      ? process.env.ANALYSIS_ADMIN_ENABLED
      : process.env.ANALYSIS_OWNER_ENABLED;
  return flag === undefined
    ? process.env.NODE_ENV !== 'production'
    : flag === 'true';
}

export function analysisAdminHomeEnabled() {
  const flag = process.env.ANALYSIS_ADMIN_HOME_ENABLED;
  return (
    analysisEnabled('admin') &&
    (flag === undefined
      ? process.env.NODE_ENV !== 'production'
      : flag === 'true')
  );
}

export function ownerAnalysisEnabled(storeId: string | undefined) {
  const pilot = process.env.ANALYSIS_OWNER_PILOT_STORE_IDS;
  return Boolean(
    storeId &&
    analysisEnabled('owner') &&
    (pilot === undefined ||
      pilot.split(',').some((id) => id.trim() === storeId)),
  );
}
