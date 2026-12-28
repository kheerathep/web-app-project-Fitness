import { NextResponse } from 'next/server';
import { handleApiError, requireRole } from '@/lib/auth/rbac';
import { uploadImage, UploadError } from '@/lib/services/upload';

export async function POST(req: Request) {
  try {
    await requireRole(['GYM_OWNER', 'ADMIN']);

    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing image file in multipart field "file"',
          code: 'MISSING_FILE',
        },
        { status: 400 }
      );
    }

    const result = await uploadImage(file);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.status }
      );
    }
    return handleApiError(error);
  }
}
