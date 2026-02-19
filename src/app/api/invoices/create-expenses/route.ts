import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { CreateExpensesFromInvoiceInput } from '@/types/finance';

interface ExpenseData {
  year: number;
  month: number;
  name: string;
  budget: number;
  actual: number;
  type: string;
  category: string;
  isPaid: boolean;
  order: number;
  parentId?: string | null;
  invoiceId?: string | null;
}

/**
 * Helper: create, query, update expenses for the "fixed" model.
 */
async function handleFixedExpenses(
  invoiceId: string,
  invoice: { year: number; month: number; merchantName: string },
  type: string,
  category: string,
  parentId: string | undefined,
  lineItems: { name: string; amount: number }[]
) {
  if (parentId) {
    const existingParent = await prisma.fixedExpense.findUnique({
      where: { id: parentId },
      include: { children: true },
    });
    if (!existingParent) return null;

    const startOrder = existingParent.children.length;
    const children = await Promise.all(
      lineItems.map((item, index) =>
        prisma.fixedExpense.create({
          data: {
            year: existingParent.year,
            month: existingParent.month,
            name: item.name,
            budget: 0,
            actual: item.amount,
            type: existingParent.type,
            category: existingParent.category,
            isPaid: false,
            order: startOrder + index,
            parentId,
            invoiceId,
          },
        })
      )
    );

    const allChildren = await prisma.fixedExpense.findMany({ where: { parentId } });
    const totalActual = allChildren.reduce((sum: number, child) => sum + child.actual, 0);

    const updatedParent = await prisma.fixedExpense.update({
      where: { id: parentId },
      data: { actual: totalActual },
      include: { children: { orderBy: { order: 'asc' } } },
    });

    return { parent: updatedParent, children };
  } else {
    const totalAmount = lineItems.reduce((sum, item) => sum + item.amount, 0);
    const lastExpense = await prisma.fixedExpense.findFirst({
      where: { year: invoice.year, month: invoice.month, parentId: null },
      orderBy: { order: 'desc' },
    });
    const parentOrder = lastExpense ? lastExpense.order + 1 : 0;

    const parent = await prisma.fixedExpense.create({
      data: {
        year: invoice.year,
        month: invoice.month,
        name: invoice.merchantName || 'Factura sin nombre',
        budget: 0,
        actual: totalAmount,
        type,
        category,
        isPaid: false,
        order: parentOrder,
        invoiceId,
      } satisfies ExpenseData,
    });

    const children = await Promise.all(
      lineItems.map((item, index) =>
        prisma.fixedExpense.create({
          data: {
            year: invoice.year,
            month: invoice.month,
            name: item.name,
            budget: 0,
            actual: item.amount,
            type,
            category,
            isPaid: false,
            order: index,
            parentId: parent.id,
            invoiceId,
          },
        })
      )
    );

    const parentWithChildren = await prisma.fixedExpense.findUnique({
      where: { id: parent.id },
      include: { children: { orderBy: { order: 'asc' } } },
    });

    return { parent: parentWithChildren, children };
  }
}

/**
 * Helper: create, query, update expenses for the "variable" model.
 */
async function handleVariableExpenses(
  invoiceId: string,
  invoice: { year: number; month: number; merchantName: string },
  type: string,
  category: string,
  parentId: string | undefined,
  lineItems: { name: string; amount: number }[]
) {
  if (parentId) {
    const existingParent = await prisma.variableExpense.findUnique({
      where: { id: parentId },
      include: { children: true },
    });
    if (!existingParent) return null;

    const startOrder = existingParent.children.length;
    const children = await Promise.all(
      lineItems.map((item, index) =>
        prisma.variableExpense.create({
          data: {
            year: existingParent.year,
            month: existingParent.month,
            name: item.name,
            budget: 0,
            actual: item.amount,
            type: existingParent.type,
            category: existingParent.category,
            isPaid: false,
            order: startOrder + index,
            parentId,
            invoiceId,
          },
        })
      )
    );

    const allChildren = await prisma.variableExpense.findMany({ where: { parentId } });
    const totalActual = allChildren.reduce((sum: number, child) => sum + child.actual, 0);

    const updatedParent = await prisma.variableExpense.update({
      where: { id: parentId },
      data: { actual: totalActual },
      include: { children: { orderBy: { order: 'asc' } } },
    });

    return { parent: updatedParent, children };
  } else {
    const totalAmount = lineItems.reduce((sum, item) => sum + item.amount, 0);
    const lastExpense = await prisma.variableExpense.findFirst({
      where: { year: invoice.year, month: invoice.month, parentId: null },
      orderBy: { order: 'desc' },
    });
    const parentOrder = lastExpense ? lastExpense.order + 1 : 0;

    const parent = await prisma.variableExpense.create({
      data: {
        year: invoice.year,
        month: invoice.month,
        name: invoice.merchantName || 'Factura sin nombre',
        budget: 0,
        actual: totalAmount,
        type,
        category,
        isPaid: false,
        order: parentOrder,
        invoiceId,
      } satisfies ExpenseData,
    });

    const children = await Promise.all(
      lineItems.map((item, index) =>
        prisma.variableExpense.create({
          data: {
            year: invoice.year,
            month: invoice.month,
            name: item.name,
            budget: 0,
            actual: item.amount,
            type,
            category,
            isPaid: false,
            order: index,
            parentId: parent.id,
            invoiceId,
          },
        })
      )
    );

    const parentWithChildren = await prisma.variableExpense.findUnique({
      where: { id: parent.id },
      include: { children: { orderBy: { order: 'asc' } } },
    });

    return { parent: parentWithChildren, children };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: CreateExpensesFromInvoiceInput = await req.json();
    const { invoiceId, expenseType, type, category, parentId, lineItems } = body;

    if (!invoiceId || !expenseType || !type || !category || !lineItems?.length) {
      return NextResponse.json(
        { error: 'invoiceId, expenseType, type, category, and lineItems are required' },
        { status: 400 }
      );
    }

    // Fetch invoice for merchant name and metadata
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const result =
      expenseType === 'fixed'
        ? await handleFixedExpenses(invoiceId, invoice, type, category, parentId, lineItems)
        : await handleVariableExpenses(invoiceId, invoice, type, category, parentId, lineItems);

    if (!result) {
      return NextResponse.json({ error: 'Parent expense not found' }, { status: 404 });
    }

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
