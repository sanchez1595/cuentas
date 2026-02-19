import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deleteInvoiceFile } from '@/lib/storage';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const year = parseInt(searchParams.get('year') || '');
    const month = parseInt(searchParams.get('month') || '');

    if (isNaN(year) || isNaN(month)) {
      return NextResponse.json({ error: 'year and month are required' }, { status: 400 });
    }

    const data = await prisma.invoice.findMany({
      where: { year, month },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

    // Fetch the invoice to get the file path
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Delete the file from storage
    if (invoice.filePath) {
      await deleteInvoiceFile(invoice.filePath);
    }

    // Delete the DB record
    await prisma.invoice.delete({ where: { id } });

    return NextResponse.json({ data: { deleted: true } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
