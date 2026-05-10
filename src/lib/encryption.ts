export type EncryptionMode = 'quick' | 'password' | 'generated';

export interface EncryptedFile {
  encryptedBlob: ArrayBuffer;
  iv: Uint8Array;
  rawKey: Uint8Array;
  blobHash: string;
}

export interface WrappedKey {
  encryptedKey: ArrayBuffer;
  salt: Uint8Array;
  keyIv: Uint8Array;
  passwordHash?: string;
}

/**
 * Encrypts file content in a Web Worker with real-time progress feedback.
 */
export async function encryptFileContent(
  file: File, 
  onProgress?: (stage: string, percent: number) => void
): Promise<EncryptedFile> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./encryption.worker.ts', import.meta.url), {
      type: 'module'
    });

    const id = Math.random().toString(36).slice(2);
    const iv = crypto.getRandomValues(new Uint8Array(12));

    worker.onmessage = (e) => {
      const { type, payload, id: messageId } = e.data;
      if (messageId !== id) return;

      if (type === 'success') {
        worker.terminate();
        resolve({ ...payload, iv });
      } else if (type === 'progress') {
        if (onProgress) onProgress(payload.stage, payload.percent);
      } else if (type === 'error') {
        worker.terminate();
        reject(new Error(payload));
      }
    };

    worker.postMessage({
      id,
      type: 'encrypt-content',
      payload: { file, iv }
    });
  });
}

/**
 * Wraps the file key with a user secret (Password/Passphrase).
 */
export async function wrapFileKey(rawKey: Uint8Array, secret: string): Promise<WrappedKey> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyIv = crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  const wrappingKey = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' } as Pbkdf2Params, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const encryptedKey = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: keyIv },
    wrappingKey,
    rawKey.buffer as ArrayBuffer
  );
  const pwHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  const passwordHash = btoa(String.fromCharCode(...new Uint8Array(pwHashBuffer)));
  return { encryptedKey, salt, keyIv, passwordHash };
}

export async function decryptFile(encryptedBlob: ArrayBuffer, key: CryptoKey, iv: Uint8Array): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv } as AesGcmParams, key, encryptedBlob);
}

export async function deriveKeyFromPassword(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' } as Pbkdf2Params, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export function arrayBufferToBase64(buffer: ArrayBuffer | ArrayBufferView): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer instanceof ArrayBuffer ? buffer : (buffer as ArrayBufferView).buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
