import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * Recalcula el amount de un padre y todos sus ancestros.
 * Sube por el arbol recalculando amount = sum(children.amount).
 */
async function recalculateAncestors(parentId: string): Promise<void> {
  let currentId: string | null = parentId

  while (currentId) {
    const children = await prisma.income.findMany({
      where: { parentId: currentId },
      select: { amount: true },
    })

    const totalAmount = children.reduce((sum, child) => sum + child.amount, 0)

    const updated: { parentId: string | null } = await prisma.income.update({
      where: { id: currentId },
      data: { amount: totalAmount },
      select: { parentId: true },
    })

    currentId = updated.parentId
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const year = parseInt(searchParams.get('year') || '')
    const month = parseInt(searchParams.get('month') || '')
    if (isNaN(year) || isNaN(month)) {
      return NextResponse.json({ error: 'year and month are required' }, { status: 400 })
    }
    const data = await prisma.income.findMany({
      where: { year, month },
      orderBy: { order: 'asc' },
      include: { allocations: true },
    })
    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Validar profundidad maxima (5 niveles)
    if (body.parentId) {
      let depth = 0
      let currentId: string | null = body.parentId
      while (currentId) {
        depth++
        if (depth > 5) {
          return NextResponse.json({ error: 'Profundidad maxima de anidamiento excedida (5 niveles)' }, { status: 400 })
        }
        const parent = await prisma.income.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        })
        currentId = parent?.parentId ?? null
      }
    }

    const data = await prisma.income.create({ data: body })

    // Recalcular ancestros si tiene padre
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

    // No permitir editar amount directamente en padres
    if (fields.amount !== undefined) {
      const childCount = await prisma.income.count({ where: { parentId: id } })
      if (childCount > 0) {
        return NextResponse.json(
          { error: 'No se puede editar el monto de un ingreso padre. Se calcula desde sus hijos.' },
          { status: 400 }
        )
      }
    }

    // Validar referencia circular si se cambia parentId
    if (fields.parentId !== undefined) {
      if (fields.parentId === id) {
        return NextResponse.json({ error: 'Un ingreso no puede ser su propio padre' }, { status: 400 })
      }
      if (fields.parentId) {
        let currentAncestor: string | null = fields.parentId
        while (currentAncestor) {
          if (currentAncestor === id) {
            return NextResponse.json({ error: 'Referencia circular detectada' }, { status: 400 })
          }
          const ancestor = await prisma.income.findUnique({
            where: { id: currentAncestor },
            select: { parentId: true },
          })
          currentAncestor = ancestor?.parentId ?? null
        }
      }
    }

    const oldIncome = await prisma.income.findUnique({ where: { id }, select: { parentId: true } })
    const data = await prisma.income.update({ where: { id }, data: fields })

    // Recalcular ancestros si cambio amount o parentId
    if (fields.amount !== undefined || fields.parentId !== undefined) {
      // Recalcular ancestros del padre anterior (si cambio de padre)
      if (fields.parentId !== undefined && oldIncome?.parentId && oldIncome.parentId !== fields.parentId) {
        await recalculateAncestors(oldIncome.parentId)
      }
      // Recalcular ancestros del padre actual
      if (data.parentId) {
        await recalculateAncestors(data.parentId)
      }
    }

    return NextResponse.json({ data })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

/**
 * Recolecta todos los IDs de descendientes (hijos, nietos, etc.) de forma recursiva.
 */
async function collectDescendantIds(parentId: string): Promise<string[]> {
  const children = await prisma.income.findMany({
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

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    const income = await prisma.income.findUnique({ where: { id }, select: { parentId: true } })
    if (!income) {
      return NextResponse.json({ error: 'Ingreso no encontrado' }, { status: 404 })
    }

    // Recolectar todos los descendientes y borrar de abajo hacia arriba
    const descendantIds = await collectDescendantIds(id)
    const allIds = [...descendantIds, id]

    // Borrar allocations de todos, luego los ingresos
    await prisma.incomeAllocation.deleteMany({ where: { incomeId: { in: allIds } } })
    await prisma.income.deleteMany({ where: { id: { in: allIds } } })

    // Recalcular ancestros del padre
    if (income.parentId) {
      await recalculateAncestors(income.parentId)
    }

    return NextResponse.json({ data: { deleted: true } })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
