import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import { prisma } from '@/lib/prisma';
import { getInvoiceFilePath } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    if (!invoice.filePath) {
      return NextResponse.json({ error: 'Invoice file not found' }, { status: 404 });
    }

    const absolutePath = getInvoiceFilePath(invoice.filePath);

    try {
      const fileBuffer = await fs.readFile(absolutePath);

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': invoice.fileType || 'image/jpeg',
          'Content-Length': String(fileBuffer.length),
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    } catch {
      return NextResponse.json({ error: 'File not found on disk' }, { status: 404 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
