// File size limits
export const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024; // 2GB
export const MAX_FILE_SIZE_DISPLAY = '2 GB';

// Rate limits
export const MAX_UPLOADS_PER_HOUR = 10;
export const MAX_UPLOADS_PER_DAY = 50;

// Blocked file extensions
export const BLOCKED_EXTENSIONS: string[] = [];

// Allowed file types message
export const ALLOWED_TYPES_MESSAGE = 'All file types except executable files (.exe, .bat, .cmd, .scr, .pif, .com)';

// Expiration options
export const EXPIRY_OPTIONS = [
  { label: '1 hour', value: 60 * 60 * 1000 },
  { label: '1 day', value: 24 * 60 * 60 * 1000 },
  { label: '7 days', value: 7 * 24 * 60 * 60 * 1000 },
];

export const EXPIRY_OPTIONS_PRO = [
  { label: '1 hour', value: 60 * 60 * 1000 },
  { label: '1 day', value: 24 * 60 * 60 * 1000 },
  { label: '7 days', value: 7 * 24 * 60 * 60 * 1000 },
  { label: '30 days', value: 30 * 24 * 60 * 60 * 1000 },
];

// Download limit options
export const DOWNLOAD_OPTIONS = [
  { label: '5 views', value: 5 },
  { label: '10 views', value: 10 },
  { label: '25 views', value: 25 },
  { label: 'Unlimited', value: 0, proOnly: true },
];

// Security mode descriptions
export const SECURITY_MODES = [
  { value: 'quick', label: 'Quick Share', desc: 'Key included in link, instant access' },
  { value: 'password', label: 'Password', desc: 'Set a password for extra security' },
  { value: 'generated', label: 'Passphrase', desc: 'Auto-generated secure phrase' },
];

// FAQ data
export const FAQ_DATA = [
  {
    question: 'Is this suitable for HIPAA or GDPR compliance?',
    answer: 'Absolutely. FileVanish operates on a Strict Zero Trust Architecture. Because encryption happens on your device (client-side), we never possess your decryption keys. This architecture supports strict compliance mandates like GDPR and HIPAA.',
    },
    {
    question: 'Is my data used for AI training?',
    answer: 'NEVER. Unlike other major file-sharing platforms that updated their Terms of Service to mine your data for AI, FileVanish is mathematically incapable of doing so. Your files are E2E encrypted; we cannot read them, let alone train AI on them.',
    },
    {
    question: 'Is this suitable for professional use?',
    answer: 'For secure document handovers, yes. Professionals use FileVanish to share sensitive M&A financials, legal contracts, and source code without the massive overhead of traditional VDRs.',
    },
    {
    question: 'How do I know the file hasn’t been tampered with?',
    answer: 'Every FileVanish link includes a "Digital Fingerprint" (SHA-256 hash). Professionals can use this Immutable Audit Trail to verify that the file the recipient receives is bit-for-bit identical to the one you uploaded.',
  },
  {
    question: 'Is there a file size limit?',
    answer: 'You can share professional documents and archives up to 2 GB for free. No enterprise contract required.',
  },
  {
    question: 'How long are my documents stored?',
    answer: 'You control the lifecycle. Set files to expire after 1 hour, or use "Burn after reading" to ensure a document is cryptographically destroyed immediately after the recipient views it.',
  },
  {
    question: 'What encryption do you use?',
    answer: 'AES-256-GCM for file encryption. PBKDF2 with 100,000 iterations for password-based key derivation. All encryption happens in your browser.',
  },
];

// Trust cards data
export const TRUST_CARDS = [
  {
    icon: 'ShieldCheck',
    title: 'Strict Zero Trust',
    description: 'Client-side AES-256 encryption ensures we never hold your keys. Built for GDPR and HIPAA compliance.',
  },
  {
    icon: 'Zap',
    title: 'Instant Linkage',
    description: 'Bypass wait times. Generate and share secure handover links while your documents are still encrypting.',
  },
  {
    icon: 'Database',
    title: 'Industrial Scaling',
    description: 'Multipart chunking technology allows for reliable 2GB handovers, bypassing standard cloud limits.',
  },
];

// Error messages
export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: (size: string) => `File is too large. Maximum size is ${size}.`,
  FILE_TOO_LARGE_FREE: 'Free plan allows files up to 100 MB. Upgrade to Pro for 2 GB transfers.',
  BLOCKED_FILE_TYPE: 'This file type is not allowed for security.',
  NETWORK_TIMEOUT: 'Connection lost. Please try again.',
  SERVER_ERROR: 'Something went wrong. Please try again.',
  RATE_LIMITED: 'You\'ve uploaded too many files. Please wait and try again.',
  ENCRYPTION_FAILED: 'Failed to encrypt file. Please try again.',
  UPLOAD_FAILED: 'Upload failed. Please try again.',
  PRO_REQUIRED: (feature: string) => `${feature} requires a Pro plan. Sign in to upgrade.`,
};