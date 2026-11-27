import Image from "next/image";
import styles from "./Placeholder.module.css";

type Props = {
  /** Shown as "Photo · {label}" until a real image is supplied. Also the default alt text. */
  label: string;
  /** Path under /public, e.g. "/images/scoop-troop.jpg". When set, renders next/image instead. */
  src?: string;
  alt?: string;
  /** Gradient for the placeholder: [from, to]. */
  colors?: [string, string];
  /** CSS aspect-ratio, e.g. "4 / 5". Omit to fill the parent. */
  ratio?: string;
  sizes?: string;
  /** Preload the image (Next 16 replacement for `priority`). Use only for the LCP image. */
  preload?: boolean;
  /** Small round thumbnails: no "Photo · …" caption (it would be clipped). */
  compact?: boolean;
  className?: string;
};

/**
 * Photo slot. Drop a file in /public/images and pass `src` to swap the styled
 * block for a real next/image (cover-cropped to the same frame).
 */
export default function Placeholder({
  label,
  src,
  alt,
  colors = ["#efe6d8", "#e0d3be"],
  ratio,
  sizes = "(min-width: 768px) 50vw, 100vw",
  preload,
  compact,
  className,
}: Props) {
  const style = {
    "--c1": colors[0],
    "--c2": colors[1],
    aspectRatio: ratio,
  } as React.CSSProperties;

  return (
    <div className={`${styles.frame} ${ratio ? "" : styles.fill} ${className ?? ""}`} style={style} data-photo>
      {src ? (
        <Image src={src} alt={alt ?? label} fill sizes={sizes} preload={preload} className={styles.img} />
      ) : compact ? null : (
        <span className={styles.label}>Photo · {label}</span>
      )}
    </div>
  );
}
