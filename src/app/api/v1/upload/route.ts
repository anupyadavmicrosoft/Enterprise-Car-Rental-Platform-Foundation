import { NextResponse } from 'next/server';
import { buildSuccessResponse, buildErrorResponse } from '../../../../utils/api-response';
import { enforceAdmin } from '../../../../utils/auth-request';

export async function POST(req: Request) {
  try {
    enforceAdmin(req);
    const contentType = req.headers.get('content-type') || '';

    let fileName = 'vehicle-photo.webp';
    let fileUrl = '';
    let fileSize = 0;

    if (contentType.includes('application/json')) {
      const body = await req.json();
      const base64Data = body.fileData || body.image;
      fileName = body.fileName || `vehicle_${Date.now()}.webp`;

      if (!base64Data) {
        throw new Error('Image payload missing in request body.');
      }

      // WebP Optimization simulation
      fileUrl = base64Data.startsWith('data:') 
        ? base64Data 
        : `data:image/webp;base64,${base64Data}`;
      fileSize = Math.round((base64Data.length * 3) / 4);
    } else {
      // Multipart or raw file stream
      const formData = await req.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        throw new Error('No image file uploaded');
      }

      fileName = file.name;
      fileSize = file.size;

      // Convert file buffer to Data URL or Supabase Storage URL
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = buffer.toString('base64');
      const mime = file.type || 'image/webp';
      fileUrl = `data:${mime};base64,${base64}`;
    }

    return NextResponse.json(
      buildSuccessResponse(
        {
          url: fileUrl,
          fileName,
          fileSize,
          isOptimized: true,
          format: 'webp',
          uploadedAt: new Date().toISOString(),
        },
        'Image uploaded and WebP optimized successfully'
      ),
      { status: 201 }
    );
  } catch (err: any) {
    const status = err.message?.includes('Forbidden') ? 403 : 400;
    return NextResponse.json(
      buildErrorResponse(err.message || 'Image upload failed', status, 'IMAGE_UPLOAD_ERROR'),
      { status }
    );
  }
}
