import { pageWindow, fill } from "@codecaros/joinery-core/behaviors/pages.js";
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";
import { IconText } from "./IconText.jsx";

export const PAGINATION_TEXTS = { label: "Pages", previous: "Previous", next: "Next", page: "Page {page}", gap: "more pages" };

/**
 * Numbered pages. With href (a template like "?page={page}") pages are links; without it they are
 * buttons and onChange gets the page number. The current page has aria-current="page".
 */
export function Pagination({ page = 1, count = 1, href, around = 1, texts, iconStart, iconEnd, onChange, className, ...rest }) {
  const t = { ...PAGINATION_TEXTS, ...texts };
  const item = (n, content, extra = {}) => {
    const off = n < 1 || n > count;
    const common = { className: "jn-pagination__link", ...extra };
    if (off) return <span {...common} role="link" aria-disabled="true">{content}</span>;
    return href
      ? <a {...common} href={safeHref(fill(href, { page: n }))}>{content}</a>
      : <button {...common} type="button" data-page={n} onClick={() => onChange?.(n)}>{content}</button>;
  };
  return (
    <nav {...rest} className={cx("jn-pagination", className)} aria-label={t.label}>
      <ul className="jn-pagination__list">
        <li>{item(page - 1, <IconText icons={{ iconStart }}>{t.previous}</IconText>, page > 1 && href ? { rel: "prev" } : {})}</li>
        {pageWindow(page, count, around).map((n, i) => (
          <li key={n === "gap" ? `gap${i}` : n}>
            {n === "gap"
              ? <span className="jn-pagination__gap"><span aria-hidden="true">…</span><span className="jn-sr">{t.gap}</span></span>
              : item(n, String(n), { "aria-label": fill(t.page, { page: n }), "aria-current": n === page ? "page" : undefined })}
          </li>
        ))}
        <li>{item(page + 1, <IconText icons={{ iconEnd }}>{t.next}</IconText>, page < count && href ? { rel: "next" } : {})}</li>
      </ul>
    </nav>
  );
}
