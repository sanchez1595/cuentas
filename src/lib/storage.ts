/**
 * File Storage Utilities
 * Handles saving, reading, and deleting invoice files on disk.
 */

import fs from 'fs/promises';
import path from 'path';

const BASE_PATH = path.join(process.cwd(), 'data', 'invoices');

/**
 * Save an invoice file to disk.
 * Files are stored at: data/invoices/YYYY/MM/invoice-{id}.{ext}
 */
export async function saveInvoiceFile(
  file: Buffer,
  originalName: string,
  year: number,
  month: number,
  invoiceId: string
): Promise<{ filePath: string; fileName: string }> {
  const ext = path.extname(originalName).toLowerCase() || '.jpg';
  const fileName = `invoice-${invoiceId}${ext}`;
  const monthStr = String(month).padStart(2, '0');
  const dir = path.join(BASE_PATH, String(year), monthStr);

  await fs.mkdir(dir, { recursive: true });

  const fullPath = path.join(dir, fileName);
  await fs.writeFile(fullPath, file);

  // Return relative path from project root for storage in DB
  const filePath = path.join('data', 'invoices', String(year), monthStr, fileName);

  return { filePath, fileName };
}

/**
 * Get the absolute path for a stored invoice file.
 */
export function getInvoiceFilePath(filePath: string): string {
  return path.join(process.cwd(), filePath);
}

/**
 * Delete an invoice file from disk.
 */
export async function deleteInvoiceFile(filePath: string): Promise<void> {
  const absolutePath = getInvoiceFilePath(filePath);
  try {
    await fs.unlink(absolutePath);
  } catch (error) {
    // Ignore ENOENT (file already deleted), re-throw others
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}
