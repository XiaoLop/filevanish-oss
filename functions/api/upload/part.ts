type Env = {
  BUCKET_APAC_SG: R2Bucket;
};

export const onRequestPut: PagesFunction<Env> = async (ctx) => {
  const { env, request } = ctx;
  const url = new URL(request.url);
  const uploadId = url.searchParams.get('uploadId');
  const key = url.searchParams.get('key');
  const partNumberStr = url.searchParams.get('partNumber');

  if (!uploadId || !key || !partNumberStr) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing parameters' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  try {
    const partNumber = parseInt(partNumberStr);
    const bucket = env.BUCKET_APAC_SG;
    const upload = bucket.resumeMultipartUpload(key, uploadId);
    
    if (!request.body) {
      return new Response(JSON.stringify({ ok: false, error: 'Empty body' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      });
    }

    const part = await upload.uploadPart(partNumber, request.body);
    
    return new Response(JSON.stringify({ etag: part.etag }), {
      headers: { 'content-type': 'application/json' },
    });
  } catch (error) {
    console.error('Multipart upload part error:', error);
    return new Response(JSON.stringify({ ok: false, error: 'Failed to upload part' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
};
