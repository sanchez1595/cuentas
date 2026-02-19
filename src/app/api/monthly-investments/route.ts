import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

async function recalculateAncestors(parentId: string): Promise<void> {
  let currentId: string | null = parentId

  while (currentId) {
    const children = await prisma.monthlyInvestment.findMany({
      where: { parentId: currentId },
      select: { budget: true },
    })

    const totalBudget = children.reduce((sum, child) => sum + child.budget, 0)

    const updated: { parentId: string | null } = await prisma.monthlyInvestment.update({
      where: { id: currentId },
      data: { budget: totalBudget },
      select: { parentId: true },
    })

    currentId = updated.parentId
  }
}

async function collectDescendantIds(parentId: string): Promise<string[]> {
  const children = await prisma.monthlyInvestment.findMany({
    where: { parentId },
    select: { id: true },
  })
  const ids: string[] = []
  for (const child of children) {
    const grandchildIds = await collectDescendantIds(child.id)
    ids.push(...grandchildIds, child.id)
  }
  return ids
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const year = parseInt(searchParams.get('year') || '')
    const month = parseInt(searchParams.get('month') || '')
    if (isNaN(year) || isNaN(month)) {
      return NextResponse.json({ error: 'year and month are required' }, { status: 400 })
    }
    const data = await prisma.monthlyInvestment.findMany({
      where: { year, month },
      orderBy: { order: 'asc' },
    })
    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    if (body.parentId) {
      let depth = 0
      let currentId: string | null = body.parentId
      while (currentId) {
        depth++
        if (depth > 5) {
          return NextResponse.json({ error: 'Profundidad maxima excedida (5 niveles)' }, { status: 400 })
        }
        const parent = await prisma.monthlyInvestment.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        })
        currentId = parent?.parentId ?? null
      }
    }

    const data = await prisma.monthlyInvestment.create({ data: body })

    if (data.parentId) {
      await recalculateAncestors(data.parentId)
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, ...fields } = await req.json()
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    if (fields.budget !== undefined) {
      const childCount = await prisma.monthlyInvestment.count({ where: { parentId: id } })
      if (childCount > 0) {
        return NextResponse.json(
          { error: 'No se puede editar el monto de una inversion padre. Se calcula desde sus hijos.' },
          { status: 400 }
        )
      }
    }

    if (fields.parentId !== undefined) {
      if (fields.parentId === id) {
        return NextResponse.json({ error: 'Una inversion no puede ser su propio padre' }, { status: 400 })
      }
      if (fields.parentId) {
        let currentAncestor: string | null = fields.parentId
        while (currentAncestor) {
          if (currentAncestor === id) {
            return NextResponse.json({ error: 'Referencia circular detectada' }, { status: 400 })
          }
          const ancestor = await prisma.monthlyInvestment.findUnique({
            where: { id: currentAncestor },
            select: { parentId: true },
          })
          currentAncestor = ancestor?.parentId ?? null
        }
      }
    }

    const oldItem = await prisma.monthlyInvestment.findUnique({ where: { id }, select: { parentId: true } })
    const data = await prisma.monthlyInvestment.update({ where: { id }, data: fields })

    if (fields.budget !== undefined || fields.parentId !== undefined) {
      if (fields.parentId !== undefined && oldItem?.parentId && oldItem.parentId !== fields.parentId) {
        await recalculateAncestors(oldItem.parentId)
      }
      if (data.parentId) {
        await recalculateAncestors(data.parentId)
      }
    }

    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    const item = await prisma.monthlyInvestment.findUnique({ where: { id }, select: { parentId: true } })
    if (!item) {
      return NextResponse.json({ error: 'Inversion no encontrada' }, { status: 404 })
    }

    const descendantIds = await collectDescendantIds(id)
    const allIds = [...descendantIds, id]

    await prisma.incomeAllocation.deleteMany({
      where: { expenseType: 'investment', expenseId: { in: allIds } },
    })
    await prisma.monthlyInvestment.deleteMany({ where: { id: { in: allIds } } })

    if (item.parentId) {
      await recalculateAncestors(item.parentId)
    }

    return NextResponse.json({ data: { deleted: true } })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
