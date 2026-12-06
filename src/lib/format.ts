export function kindLabel(kind: string): string {
  if (kind === 'sight') return 'Sight'
  if (kind === 'food') return 'Food'
  if (kind === 'stay') return 'Stay'
  if (kind === 'transit') return 'Transit'
  return kind
}
