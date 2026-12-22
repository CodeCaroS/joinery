import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { cx } from "./cx.js";

/**
 * Card: one item of a collection. title links to href; the link covers the card, actions and children
 * stay usable above it. image: { src, alt? } (alt "" by default: the title names it); without one the card
 * shows emptyText. duration is shown on the picture ("1:25"). ratio: "landscape" | "portrait" | "square".
 * price is shown large; comparePrice is crossed out beside it, with compareLabel read before it.
 * Without href the title is plain text: an item with no page of its own.
 * Put cards in <ul className="jn-card-grid"> with one <li> each.
 */
export function Card({ id, title, href, image, duration, durationLabel = "Duration", meta, price, comparePrice, compareLabel = "Before", level = 3,
  ratio = "landscape", emptyText = "No preview", actions, className, children, ...rest }) {
  const Heading = `h${level}`;
  return (
    <article {...rest} className={cx("jn-card", ratio !== "landscape" && `jn-card--${ratio}`, className)} aria-labelledby={`${id}-title`}>
      <div className="jn-card__media">
        {image ? <img className="jn-card__image" src={image.src} alt={image.alt ?? ""} loading="lazy" decoding="async" />
          : <span className="jn-card__empty">{emptyText}</span>}
        {duration && <span className="jn-card__duration"><span className="jn-sr">{`${durationLabel} `}</span>{duration}</span>}
      </div>
      <Heading className="jn-card__title" id={`${id}-title`}>{href ? <a className="jn-card__link" href={safeHref(href)}>{title}</a> : title}</Heading>
      {meta && <p className="jn-card__meta">{meta}</p>}
      {price && <p className="jn-card__price"><strong className="jn-card__amount">{price}</strong>{comparePrice && <s className="jn-card__compare"><span className="jn-sr">{`${compareLabel} `}</span>{comparePrice}</s>}</p>}
      {children && <div className="jn-card__body">{children}</div>}
      {actions && <div className="jn-card__actions">{actions}</div>}
    </article>
  );
}
