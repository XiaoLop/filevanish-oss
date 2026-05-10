export const TIERS = {
  free: {
    maxSizeBytes: 100 * 1024 * 1024,
    maxSizeDisplay: '100 MB',
    monthlyLimit: 10,
    maxDownloadsPerLink: 5,
    maxExpiryDays: 7,
    encryptionModes: ['quick'],
    burnAfterReading: false,
    fileRequests: false,
    passwordProtection: false,
    cloudVault: false,
  },
  pro: {
    maxSizeBytes: 2 * 1024 * 1024 * 1024,
    maxSizeDisplay: '2 GB',
    monthlyLimit: Infinity,
    maxDownloadsPerLink: Infinity,
    maxExpiryDays: 30,
    encryptionModes: ['quick', 'password', 'generated'],
    burnAfterReading: true,
    fileRequests: true,
    passwordProtection: true,
    cloudVault: true,
  },
} as const;

export type TierName = keyof typeof TIERS;