const DEV_EMAIL =
  import.meta.env.DEV
    ? (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() ||
      'admin@kadencegear.com'
    : '';

const DEV_PASSWORD =
  import.meta.env.DEV
    ? (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined)?.trim() ||
      'kadence2026'
    : '';

export const ADMIN_CONFIG = {
  demoAccessEnabled: import.meta.env.DEV,
  email: DEV_EMAIL,
  password: DEV_PASSWORD,
  sessionStorageKey: 'kadence_admin_auth_v1',
  storeStorageKey: 'kadence_store_state_v1',
} as const;
