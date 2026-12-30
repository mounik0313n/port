// Shared class names for Student Kit tools, matching the site's glass look in both themes.

export const field =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-ink outline-none transition placeholder:text-muted/70 hover:border-[color-mix(in_oklab,var(--ink)_22%,transparent)] focus:border-accent focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)]";

/** A label wrapping its input: <label className={labelCls}>Name<input className={field} /></label> */
export const labelCls = "grid gap-1.5 text-xs font-medium text-ink/80";

/** Panel for a group of inputs or a result. */
export const panel = "glass p-4 sm:p-5";

/** Big number in a result card. */
export const bigNumber = "text-4xl font-semibold tracking-tight tabular-nums";

/** Small icon/text buttons (pair with the site's .btn .btn-ghost / .btn-accent / .btn-dark). */
export const smallBtn = "btn btn-ghost !px-3 !py-1.5 text-xs";
