import shadow from "@/assets/sample-shadow.webp";
import lifePaths from "@/assets/sample-life-paths.webp";
import months from "@/assets/sample-months.webp";
import { PREMIUM_PAGE_COUNT } from "@/lib/editions";

/**
 * Three real pages of the paid PDF, made by the same generator for an
 * invented person (Jane Sample, born 21 June 1990). Make them again when the
 * layout of pages 21, 26 or 50 changes, so the sample stays what a buyer gets.
 */
const PAGES = [
  { src: shadow, page: 21, label: "Shadow patterns" },
  { src: lifePaths, page: 26, label: "All 12 Life Paths" },
  { src: months, page: 50, label: "Month by month" },
];

const LookInside = ({ className = "" }: { className?: string }) => (
  <figure className={className}>
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {PAGES.map((p) => (
        <a key={p.page} href={p.src} target="_blank" rel="noopener" className="group block text-center">
          <img
            src={p.src}
            width={900}
            height={1273}
            loading="lazy"
            decoding="async"
            alt={`Page ${p.page} of the example Complete Mystical Blueprint: ${p.label.toLowerCase()}`}
            className="h-auto w-full rounded-md border border-border/60 transition-colors group-hover:border-primary/60"
          />
          <span className="mt-1.5 block font-ui text-xs leading-snug text-foreground/80">{p.label}</span>
        </a>
      ))}
    </div>
    <figcaption className="mt-3 text-center font-ui text-xs leading-relaxed text-muted-foreground">
      Real pages from a {PREMIUM_PAGE_COUNT}-page Complete Mystical Blueprint made for an example name and birth date. Tap a
      page to read it.
    </figcaption>
  </figure>
);

export default LookInside;
