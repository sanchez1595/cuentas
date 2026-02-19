import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { saveInvoiceFile } from '@/lib/storage';
import { extractInvoiceData } from '@/lib/ai/invoice-processor';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const year = parseInt(formData.get('year') as string);
    const month = parseInt(formData.get('month') as string);

    if (!file) {
      return NextResponse.json({ error: 'file is required' }, { status: 400 });
    }
    if (isNaN(year) || isNaN(month)) {
      return NextResponse.json({ error: 'year and month are required' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. Create invoice record with status "processing"
    const invoice = await prisma.invoice.create({
      data: {
        year,
        month,
        fileName: file.name,
        filePath: '',
        fileType: file.type || 'image/jpeg',
        fileSize: buffer.length,
        merchantName: '',
        invoiceDate: new Date(),
        totalAmount: 0,
        extractedData: '{}',
        processingStatus: 'processing',
      },
    });

    // 2. Save file to disk
    const { filePath } = await saveInvoiceFile(buffer, file.name, year, month, invoice.id);
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { filePath },
    });

    // 3. OCR + LLM extraction
    try {
      const extracted = await extractInvoiceData(buffer, file.type);

      const updated = await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          merchantName: extracted.merchantName,
          invoiceDate: new Date(extracted.invoiceDate),
          totalAmount: extracted.total,
          extractedData: JSON.stringify(extracted),
          processingStatus: 'completed',
        },
      });

      return NextResponse.json({ data: updated }, { status: 201 });
    } catch (aiError) {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { processingStatus: 'failed' },
      });

      return NextResponse.json(
        { error: `Fallo el procesamiento: ${(aiError as Error).message}` },
        { status: 422 }
      );
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
