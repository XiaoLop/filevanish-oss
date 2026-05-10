export type TierName = 'free' | 'pro';

export const TIERS = {
  free: {
    maxSizeBytes: 100 * 1024 * 1024,
    maxSizeDisplay: '100 MB',
    monthlyLimit: 10,
    maxDownloadsPerLink: 5,
    maxExpiryDays: 7,
    minExpiryHours: 1,
    encryptionModes: ['quick'] as const,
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
    minExpiryHours: 1,
    encryptionModes: ['quick', 'password', 'generated'] as const,
    burnAfterReading: true,
    fileRequests: true,
    passwordProtection: true,
    cloudVault: true,
  },
} as const;

export function getTierConfig(tier: TierName) {
  return TIERS[tier];
}

export function isFeatureAllowed(tier: TierName, feature: 'burnAfterReading' | 'fileRequests' | 'passwordProtection' | 'cloudVault'): boolean {
  return TIERS[tier][feature];
}