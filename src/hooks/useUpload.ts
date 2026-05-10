import { useState, useCallback, useRef } from 'react';
import { wrapFileKey, arrayBufferToBase64, base64ToArrayBuffer, EncryptionMode } from '../lib/encryption';

export interface UploadOptions {
  mode: EncryptionMode;
  password?: string;
  region: string;
  expiresAt?: number;
  maxDownloads?: number;
  burnAfterReading: boolean;
  retrievalStep: boolean;
  slug?: string;
  requestId?: string;
}

export interface UploadResult {
  ok: boolean;
  id?: string;
  share_url?: string;
  direct_url?: string;
  passphrase?: string;
  raw_key?: string;
  deleteToken?: string;
  error?: string;
}

export interface EncryptedFileInfo {
  iv: Uint8Array;
  rawKey: Uint8Array;
}

const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
const RESUME_KEY_PREFIX = 'filevanish_upload_resume:';

export function useUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  
  const workerRef = useRef<Worker | null>(null);
  const encryptionInfoRef = useRef<EncryptedFileInfo | null>(null);

  const cleanupWorker = () => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  };

  const getWorker = () => {
    if (!workerRef.current) {
      workerRef.current = new Worker(new URL('../lib/encryption.worker.ts', import.meta.url), {
        type: 'module'
      });
    }
    return workerRef.current;
  };

  const encrypt = useCallback(async (onProgress?: (stage: string, percent: number) => void): Promise<any> => {
    setUploading(true);
    setProgress(0);
    
    const worker = getWorker();
    const iv = crypto.getRandomValues(new Uint8Array(12));

    return new Promise((resolve, reject) => {
      const id = Math.random().toString(36).slice(2);
      
      const messageHandler = (e: MessageEvent) => {
        const { type, payload, id: messageId } = e.data;
        if (messageId !== id) return;

        if (type === 'READY') {
          const info = { iv, rawKey: payload.rawKey };
          encryptionInfoRef.current = info;
          worker.removeEventListener('message', messageHandler);
          setUploading(false);
          if (onProgress) onProgress('Encryption complete. Zero-Knowledge active.', 100);
          resolve({ ...info, encryptedBlob: new ArrayBuffer(0), blobHash: 'streaming' });
        } else if (type === 'error') {
          worker.removeEventListener('message', messageHandler);
          setUploading(false);
          reject(new Error(payload));
        }
      };

      worker.addEventListener('message', messageHandler);
      if (onProgress) onProgress('Isolating browser environment...', 10);
      worker.postMessage({ id, type: 'START_ENCRYPTION', payload: { iv } });
    });
  }, []);

  const upload = useCallback(async (file: File, encrypted: any, options: UploadOptions): Promise<UploadResult> => {
    setUploading(true);
    setProgress(0);
    setResult(null);

    const resumeKey = `${RESUME_KEY_PREFIX}${file.name}-${file.size}`;
    const savedResume = localStorage.getItem(resumeKey);
    let resumeData = savedResume ? JSON.parse(savedResume) : null;

    try {
      let uploadId: string;
      let key: string;
      let id: string;
      let completedParts: { partNumber: number; etag: string }[] = [];

      // We need the worker and encryption info
      const worker = getWorker();
      let info = encryptionInfoRef.current;

      // Prioritize passed-in encrypted info if ref is missing (prevents 'Encryption info missing')
      if (!info && encrypted && encrypted.iv && encrypted.rawKey) {
        info = { iv: encrypted.iv, rawKey: encrypted.rawKey };
        encryptionInfoRef.current = info;
      }

      if (resumeData && resumeData.uploadId) {
        // Simple resumption - trust filename and size for now
        uploadId = resumeData.uploadId;
        key = resumeData.key;
        id = resumeData.id;
        completedParts = resumeData.parts || [];

        // Restore encryption info for the hook state if missing from resume data
        if (!info && resumeData.iv && resumeData.rawKey) {
          info = {
            iv: new Uint8Array(base64ToArrayBuffer(resumeData.iv)),
            rawKey: new Uint8Array(base64ToArrayBuffer(resumeData.rawKey))
          };
          encryptionInfoRef.current = info;
        }

        console.log("Resuming upload...", uploadId);
      } else {
        // 1. Initialize Multipart Upload
        const initRes = await fetch('/api/upload/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            type: file.type || 'application/octet-stream',
            size_bytes: file.size,
            encryption_mode: options.mode,
            burn_after_reading: options.burnAfterReading,
          })
        });
        const initData = await initRes.json() as any;
        if (!initData.ok) throw new Error(initData.error || 'Failed to init upload');
        if (!initData.uploadId) throw new Error('Failed to init upload');
        
        uploadId = initData.uploadId;
        key = initData.key;
        id = initData.id;
        
        if (info) {
          resumeData = { 
            uploadId, key, id, 
            parts: [], 
            iv: arrayBufferToBase64(info.iv), 
            rawKey: arrayBufferToBase64(info.rawKey) 
          };
          localStorage.setItem(resumeKey, JSON.stringify(resumeData));
        }
      }

      if (!info) throw new Error('Encryption info missing');

      // 1.5 Ensure worker has the session (especially important for resumption or fresh worker)
      const restorePromise = new Promise<void>((resolve, reject) => {
        const msgId = Math.random().toString(36).slice(2);
        const handler = (e: MessageEvent) => {
          if (e.data.id === msgId) {
            worker.removeEventListener('message', handler);
            if (e.data.type === 'READY') resolve();
            else reject(new Error(e.data.payload || 'Failed to restore session'));
          }
        };
        worker.addEventListener('message', handler);
        worker.postMessage({ id: msgId, type: 'RESTORE_SESSION', payload: { iv: info.iv, rawKey: info.rawKey } });
      });
      await restorePromise;

      // 2. Upload Chunks
      const totalParts = Math.ceil(file.size / CHUNK_SIZE);
      const parts = [...completedParts];
      let finalHash = '';

      for (let i = 0; i < totalParts; i++) {
        const partNumber = i + 1;
        
        // Skip if already uploaded
        const existingPart = parts.find(p => p.partNumber === partNumber);
        if (existingPart) {
          setProgress(Math.round((partNumber / totalParts) * 100));
          continue;
        }

        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = await file.slice(start, end).arrayBuffer();

        // 2a. Encrypt Chunk
        const encryptPromise = new Promise<{encryptedChunk: ArrayBuffer, chunkHash: string}>((resolve, reject) => {
          const msgId = Math.random().toString(36).slice(2);
          const handler = (e: MessageEvent) => {
            if (e.data.id === msgId) {
              worker.removeEventListener('message', handler);
              if (e.data.type === 'CHUNK_READY') resolve(e.data.payload);
              else reject(new Error(e.data.payload || 'Encryption failed'));
            }
          };
          worker.addEventListener('message', handler);
          worker.postMessage({ id: msgId, type: 'ENCRYPT_CHUNK', payload: { chunk, chunkIndex: i } }, [chunk]);
        });

        const { encryptedChunk, chunkHash } = await encryptPromise;
        finalHash = chunkHash; // Use the last chunk's hash for the DB record for now

        // 2b. Upload Part
        const partRes = await fetch(`/api/upload/part?uploadId=${uploadId}&key=${encodeURIComponent(key)}&partNumber=${partNumber}`, {
          method: 'PUT',
          body: encryptedChunk
        });
        const { etag } = await partRes.json() as any;
        if (!etag) throw new Error('Failed to upload part');
        
        parts.push({ partNumber, etag });
        
        // Update resume data
        if (resumeData) {
          resumeData.parts = parts;
          localStorage.setItem(resumeKey, JSON.stringify(resumeData));
        }
        
        setProgress(Math.round((partNumber / totalParts) * 100));
      }

      // 3. Prepare Metadata for Completion
      let encrypted_key: string | null = null;
      let salt: string | null = null;
      let key_iv: string | null = null;
      let password_hash: string | null = null;

      if (options.mode !== 'quick') {
        const secret = options.password;
        if (!secret) throw new Error('Missing security secret');
        const wrapped = await wrapFileKey(info.rawKey, secret);
        encrypted_key = arrayBufferToBase64(wrapped.encryptedKey);
        salt = arrayBufferToBase64(wrapped.salt);
        key_iv = arrayBufferToBase64(wrapped.keyIv);
        password_hash = wrapped.passwordHash || null;
      }

      // 4. Complete Multipart Upload
      const completeRes = await fetch('/api/upload/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploadId,
          key,
          parts,
          id,
          slug: options.slug,
          filename: file.name,
          content_type: file.type || 'application/octet-stream',
          encryption_mode: options.mode,
          iv: arrayBufferToBase64(info.iv),
          salt,
          key_iv,
          encrypted_key,
          password_hash,
          encrypted_blob_hash: finalHash,
          size_bytes: file.size,
          expires_at: options.expiresAt,
          max_downloads: options.maxDownloads,
          burn_after_reading: options.burnAfterReading,
          retrieval_step: options.retrievalStep,
          request_id: options.requestId
        })
      });

      const finalData = await completeRes.json() as any;
      if (!finalData.ok) throw new Error(finalData.error || 'Failed to complete upload');
      
      // Clear resume data and worker on success
      localStorage.removeItem(resumeKey);
      cleanupWorker();

      const rawKeyBase64 = arrayBufferToBase64(info.rawKey);
      
      const uploadResult = { 
        ...finalData,
        ok: true,
        share_url: `${window.location.origin}/s/${options.slug || id}`,
        passphrase: options.mode === 'generated' ? options.password : undefined,
        raw_key: options.mode === 'quick' ? rawKeyBase64 : undefined,
        deleteToken: finalData.deleteToken
      };

      setResult(uploadResult);
      return uploadResult;
    } catch (error) {
      console.error('Upload Error:', error);
      const errorResult = { ok: false, error: error instanceof Error ? error.message : 'Upload failed' };
      setResult(errorResult);
      return errorResult;
    } finally {
      setUploading(false);
    }
  }, []);

  return { encrypt, upload, uploading, progress, result };
}
