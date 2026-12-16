/**
 * Moves `item` to just before or after `target`. Returns the list unchanged
 * when either is missing or they are the same.
 */
export function moveNextTo<T>(
  list: readonly T[],
  item: T,
  target: T,
  position: "before" | "after",
): T[] {
  if (item === target || !list.includes(item) || !list.includes(target))
    return [...list];
  const rest = list.filter((entry) => entry !== item);
  const at = rest.indexOf(target) + (position === "after" ? 1 : 0);
  return [...rest.slice(0, at), item, ...rest.slice(at)];
}
