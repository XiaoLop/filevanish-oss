/**
 * FileVanish Encryption Worker V4.1 (Sequential Chunk Edition)
 * Memory-efficient sequential chunk processing.
 */

let fileKey: CryptoKey | null = null;
let baseIv: Uint8Array | null = null;

self.onmessage = async (e: MessageEvent) => {
  const { id, type, payload } = e.data;

  try {
    if (type === 'START_ENCRYPTION') {
      const { iv } = payload as { iv: Uint8Array };
      baseIv = iv;

      // 1. Generate new AES-GCM key for this file session
      fileKey = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt']
      );

      // 2. Export raw key for transmission to the host (needed for wrapKey later)
      const rawFileKey = await crypto.subtle.exportKey('raw', fileKey);

      self.postMessage({
        id,
        type: 'READY',
        payload: {
          rawKey: new Uint8Array(rawFileKey)
        }
      });
    } else if (type === 'RESTORE_SESSION') {
      const { iv, rawKey } = payload as { iv: Uint8Array, rawKey: Uint8Array };
      baseIv = iv;
      
      // Import the existing key
      fileKey = await crypto.subtle.importKey(
        'raw',
        rawKey.buffer as ArrayBuffer,
        { name: 'AES-GCM' },
        true,
        ['encrypt']
      );

      self.postMessage({ id, type: 'READY' });
    } else if (type === 'ENCRYPT_CHUNK') {
      const { chunk, chunkIndex } = payload as { chunk: ArrayBuffer, chunkIndex: number };

      if (!fileKey || !baseIv) {
        throw new Error('Encryption not initialized. Send START_ENCRYPTION first.');
      }

      // Unique IV per chunk: baseIv (12 bytes) with last 4 bytes replaced by chunk index
      const chunkIv = new Uint8Array(baseIv);
      const view = new DataView(chunkIv.buffer);
      view.setUint32(8, chunkIndex);

      // Encrypt the chunk
      const encryptedChunk = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: chunkIv },
        fileKey,
        chunk
      );

      // Calculate hash of this specific chunk
      const chunkHashBuffer = await crypto.subtle.digest('SHA-256', encryptedChunk);
      const chunkHash = Array.from(new Uint8Array(chunkHashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      (self as any).postMessage({
        id,
        type: 'CHUNK_READY',
        payload: {
          encryptedChunk,
          chunkIv,
          chunkHash,
          chunkIndex
        }
      }, [encryptedChunk]);
    }
  } catch (error) {
    self.postMessage({
      id,
      type: 'error',
      payload: error instanceof Error ? error.message : 'Worker encryption failed'
    });
  }
};
