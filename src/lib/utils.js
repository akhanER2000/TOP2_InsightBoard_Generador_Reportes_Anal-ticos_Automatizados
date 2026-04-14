// src/lib/utils.js — Utility from 21st.dev / shadcn pattern
// Source: https://21st.dev/r/shadcn (cn utility)

/**
 * Merge CSS class names, filtering out falsy values.
 * Simplified version of the shadcn cn() utility for vanilla CSS projects.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
