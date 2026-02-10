import { NextRequest, NextResponse } from 'next/server';
import { readFilePreview } from '@/lib/files';
import path from 'path';
import type { FilePreviewResponse, ErrorResponse } from '@/types';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const filePath = searchParams.get('path');
  const maxLines = parseInt(searchParams.get('maxLines') || '200', 10);

  if (!filePath) {
    return NextResponse.json<ErrorResponse>(
      { error: 'Missing path parameter' },
      { status: 400 }
    );
  }

  const resolvedPath = path.resolve(filePath);

  // Ensure the resolved path is absolute (prevents relative path tricks)
  if (!path.isAbsolute(resolvedPath)) {
    return NextResponse.json<ErrorResponse>(
      { error: 'Invalid file path' },
      { status: 403 }
    );
  }

  try {
    const preview = readFilePreview(resolvedPath, Math.min(maxLines, 1000));
    return NextResponse.json<FilePreviewResponse>({ preview });
  } catch (error) {
    return NextResponse.json<ErrorResponse>(
      { error: error instanceof Error ? error.message : 'Failed to read file' },
      { status: 500 }
    );
  }
}
