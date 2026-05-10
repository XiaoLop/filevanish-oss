const WORDS = [
  'correct', 'horse', 'battery', 'staple', 'apple', 'brave', 'cloud',
  'delta', 'eagle', 'focus', 'guitar', 'harbor', 'input', 'jungle',
  'kitchen', 'lemon', 'market', 'north', 'ocean', 'piano', 'queen',
  'river', 'storm', 'train', 'unity', 'voice', 'water', 'xenon', 'yield', 'zebra'
];

export const CRYPTO_WORDS = [
  'aes', 'gcm', 'pbkdf', 'sha', 'salt', 'iv', 'key', 'hash', 'encrypt', 'decrypt'
];

export function generatePassword(length: number = 16): string {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
  let retVal = "";
  const randomArray = new Uint32Array(length);
  crypto.getRandomValues(randomArray);
  for (let i = 0; i < length; ++i) {
    retVal += charset.charAt(randomArray[i] % charset.length);
  }
  return retVal;
}

export function generatePassphrase(wordCount: number = 4): string {
  const result: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    const wordList = i === 0 ? CRYPTO_WORDS : WORDS;
    const randomArray = new Uint32Array(1);
    crypto.getRandomValues(randomArray);
    const idx = randomArray[0] % wordList.length;
    result.push(wordList[idx]);
  }
  return result.join('-');
}

export function deriveKeyFromPassphrase(
  passphrase: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  ).then(keyMaterial => 
    crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' } as Pbkdf2Params,
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    )
  );
}