// Upload langsung dari browser ke Vercel Blob. Admin: video / PDF / gambar / zip. Anggota: gambar sampul karya (lewatin batas 4.5 MB function).
import { verifyToken, getMember, admins, readBody, send, fail, env } from './_lib.mjs';
export default async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
  if (!env('BLOB_READ_WRITE_TOKEN')) return fail(res, 500, 'no_blob', 'Vercel Blob belum disambungin ke project.');
  try {
    const body = await readBody(req);
    const { handleUpload } = await import('@vercel/blob/client');
    const request = new Request('https://kuri.local/api/upload', { method: 'POST', headers: req.headers, body: JSON.stringify(body) });
    const result = await handleUpload({
      request, body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const p = verifyToken(clientPayload); const m = p && (await getMember(p.e));
        if (!m) throw new Error('unauthorized');
        if (m.role === 'admin' || admins().includes(m.email)) return { allowedContentTypes: ['video/*', 'application/pdf', 'image/*', 'application/zip', 'application/octet-stream'], maximumSizeInBytes: 2 * 1024 * 1024 * 1024, addRandomSuffix: true };
        // Anggota biasa cuma boleh upload gambar (sampul karya), maks 8 MB.
        return { allowedContentTypes: ['image/*'], maximumSizeInBytes: 8 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return send(res, 200, result);
  } catch (e) { return fail(res, 400, 'upload_failed', String(e?.message || e)); }
}
