/**
 * Generic tree builder for hierarchical data.
 * Works with any type that has id, parentId, and order fields.
 */

export interface TreeNode<T> {
  children: TreeNode<T>[]
  depth: number
}

type HasHierarchy = {
  id: string
  parentId?: string | null
  order: number
}

export function buildTree<T extends HasHierarchy>(items: T[]): (T & TreeNode<T>)[] {
  const nodeMap = new Map<string, T & TreeNode<T>>()

  for (const item of items) {
    nodeMap.set(item.id, { ...item, children: [], depth: 0 })
  }

  const roots: (T & TreeNode<T>)[] = []
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  function process(nodes: (T & TreeNode<T>)[], depth: number) {
    nodes.sort((a, b) => a.order - b.order)
    for (const node of nodes) {
      node.depth = depth
      process(node.children as (T & TreeNode<T>)[], depth + 1)
    }
  }
  process(roots, 0)

  return roots
}

export function flattenTree<T extends HasHierarchy>(
  roots: (T & TreeNode<T>)[],
  expandedIds: Set<string>
): (T & TreeNode<T>)[] {
  const result: (T & TreeNode<T>)[] = []
  function walk(nodes: (T & TreeNode<T>)[]) {
    for (const node of nodes) {
      result.push(node)
      if (node.children.length > 0 && expandedIds.has(node.id)) {
        walk(node.children as (T & TreeNode<T>)[])
      }
    }
  }
  walk(roots)
  return result
}
