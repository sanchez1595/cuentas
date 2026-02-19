import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const incomeId = searchParams.get('incomeId')
    const expenseId = searchParams.get('expenseId')
    const expenseType = searchParams.get('expenseType')

    const where: Record<string, string> = {}
    if (incomeId) where.incomeId = incomeId
    if (expenseId && expenseType) {
      where.expenseId = expenseId
      where.expenseType = expenseType
    }

    if (Object.keys(where).length === 0) {
      return NextResponse.json({ error: 'incomeId or expenseId+expenseType required' }, { status: 400 })
    }

    const data = await prisma.incomeAllocation.findMany({
      where,
      include: { income: true },
    })
    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Validar que el ingreso tiene fondos disponibles
    const income = await prisma.income.findUnique({ where: { id: body.incomeId } })
    if (!income) {
      return NextResponse.json({ error: 'Ingreso no encontrado' }, { status: 404 })
    }
    const existingAllocations = await prisma.incomeAllocation.aggregate({
      where: { incomeId: body.incomeId },
      _sum: { amount: true },
    })
    const totalAllocated = existingAllocations._sum.amount ?? 0
    const available = income.amount - totalAllocated

    if (body.amount > available) {
      return NextResponse.json(
        { error: `Fondos insuficientes en "${income.name}". Disponible: ${available}` },
        { status: 400 }
      )
    }

    const data = await prisma.incomeAllocation.create({ data: body })
    return NextResponse.json({ data }, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, ...fields } = await req.json()
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    // Validar que no se exceda el disponible del ingreso al cambiar amount
    if (fields.amount !== undefined) {
      const current = await prisma.incomeAllocation.findUnique({ where: { id } })
      if (!current) {
        return NextResponse.json({ error: 'Asignacion no encontrada' }, { status: 404 })
      }
      const incomeId = fields.incomeId ?? current.incomeId
      const income = await prisma.income.findUnique({ where: { id: incomeId } })
      if (!income) {
        return NextResponse.json({ error: 'Ingreso no encontrado' }, { status: 404 })
      }
      const existingAllocations = await prisma.incomeAllocation.aggregate({
        where: { incomeId, id: { not: id } },
        _sum: { amount: true },
      })
      const otherAllocated = existingAllocations._sum.amount ?? 0
      const available = income.amount - otherAllocated

      if (fields.amount > available) {
        return NextResponse.json(
          { error: `Fondos insuficientes en "${income.name}". Maximo: ${available}` },
          { status: 400 }
        )
      }
    }

    const updateData: Record<string, unknown> = {}
    if (fields.amount !== undefined) updateData.amount = fields.amount
    if (fields.incomeId !== undefined) updateData.incomeId = fields.incomeId
    const data = await prisma.incomeAllocation.update({ where: { id }, data: updateData })
    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
    await prisma.incomeAllocation.delete({ where: { id } })
    return NextResponse.json({ data: { deleted: true } })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
