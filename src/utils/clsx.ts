type ClassValue = string | number | boolean | null | undefined;

/** Minimal classnames joiner — filters falsy values and joins with a space. */
export default function clsx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
