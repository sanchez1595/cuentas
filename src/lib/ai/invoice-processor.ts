/**
 * Invoice Processor: Tesseract OCR + Ollama text LLM
 * 1. Tesseract.js extracts text from the image (fast, local)
 * 2. A small Ollama text model structures the OCR text into JSON
 */

import Tesseract from 'tesseract.js';
import sharp from 'sharp';
import { Ollama } from 'ollama';
import type { InvoiceExtractionResult } from '@/types/finance';

const OLLAMA_HOST = 'http://localhost:11434';
const TEXT_MODEL = 'llama3.2:3b';
const AI_TIMEOUT_MS = 60_000; // 1 minute for text model

export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const response = await fetch(OLLAMA_HOST, { signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

export async function checkVisionModel(): Promise<string | null> {
  try {
    const ollama = new Ollama({ host: OLLAMA_HOST });
    const { models } = await ollama.list();
    const modelNames = models.map((m) => m.name);

    const found = modelNames.find((n) => n.startsWith(TEXT_MODEL));
    return found ?? null;
  } catch {
    return null;
  }
}

/**
 * Step 1: Extract text from image using Tesseract OCR.
 */
async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  // Optimize image for OCR: grayscale, sharpen, reasonable size
  const optimized = await sharp(imageBuffer)
    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
    .grayscale()
    .sharpen()
    .png()
    .toBuffer();

  const { data: { text } } = await Tesseract.recognize(optimized, 'spa');
  return text;
}

/**
 * Step 2: Use LLM to parse OCR text into structured JSON.
 */
async function structureWithLLM(ocrText: string): Promise<Record<string, unknown>> {
  const ollama = new Ollama({ host: OLLAMA_HOST });

  const model = await checkVisionModel();
  if (!model) {
    throw new Error(`Modelo no disponible. Instala con: ollama pull ${TEXT_MODEL}`);
  }

  // Truncate to keep prompt short and fast
  const trimmedText = ocrText.substring(0, 1500);
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Extrae datos de esta factura colombiana. Precios en COP (el punto separa miles, ej: 29.900 = veintinueve mil novecientos).

REGLAS:
- merchantName: nombre del comercio (ej: "Alkosto", "Exito", "D1")
- invoiceDate: fecha formato YYYY-MM-DD. Si no es clara usa "${today}"
- lineItems: productos. quantity siempre es 1 a menos que sea claro. unitPrice y total son el mismo numero en COP enteros (ej: 29900 no 29.900)
- total: suma de todos los items
- IGNORA los numeros de linea (1, 2, 3...) y codigos de barras largos

Texto OCR:
${trimmedText}

Responde UNICAMENTE con JSON valido:`;

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('TIMEOUT')), AI_TIMEOUT_MS)
  );

  const response = await Promise.race([
    ollama.chat({
      model,
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.1 },
    }),
    timeoutPromise,
  ]);

  return parseJsonFromResponse(response.message.content);
}

/**
 * Main entry point: OCR + LLM pipeline.
 */
export async function extractInvoiceData(
  imageBuffer: Buffer,
  _mimeType: string
): Promise<InvoiceExtractionResult> {
  try {
    // Step 1: OCR
    const ocrText = await extractTextFromImage(imageBuffer);

    if (ocrText.trim().length < 20) {
      throw new Error('No se pudo extraer texto de la imagen. Asegurate de que la foto sea clara.');
    }

    // Step 2: LLM structuring
    const parsed = await structureWithLLM(ocrText);

    const fallbackDate = new Date().toISOString().slice(0, 10);

    // Normalize lineItems: LLM may use "product" instead of "name"
    const rawItems = Array.isArray(parsed.lineItems) ? parsed.lineItems : [];
    const lineItems = rawItems.map((item: Record<string, unknown>) => ({
      name: (item.name as string) || (item.product as string) || 'Item',
      quantity: typeof item.quantity === 'number' ? item.quantity : 1,
      unitPrice: typeof item.unitPrice === 'number' ? item.unitPrice : 0,
      total: typeof item.total === 'number' ? item.total : (typeof item.unitPrice === 'number' ? item.unitPrice : 0),
    }));

    const total = typeof parsed.total === 'number' ? parsed.total
      : lineItems.reduce((sum: number, i: { total: number }) => sum + i.total, 0);

    return {
      merchantName: (parsed.merchantName as string) || 'Desconocido',
      invoiceDate: (parsed.invoiceDate as string) || fallbackDate,
      lineItems,
      total,
      currency: (parsed.currency as string) || 'COP',
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'TIMEOUT') {
      throw new Error('Timeout: el modelo tardo demasiado. Verifica que Ollama este corriendo.');
    }
    const message = error instanceof Error ? error.message : 'Error desconocido';
    throw new Error(`Error al procesar factura: ${message}`);
  }
}

function parseJsonFromResponse(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text);
  } catch {
    // Continue
  }

  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (codeBlockMatch?.[1]) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch {
      // Continue
    }
  }

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      // Fall through
    }
  }

  throw new Error('No se pudo extraer JSON valido de la respuesta del modelo');
}
