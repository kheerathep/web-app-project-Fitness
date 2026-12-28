import { NextResponse } from 'next/server';
import { getOpenApiSpec } from '@/lib/openapi/spec';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const spec = getOpenApiSpec(url.origin);

  return NextResponse.json(spec, {
    headers: {
      'Cache-Control': 'public, max-age=300',
    },
  });
}
