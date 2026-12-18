import type { ReactNode } from "react";
import AtmosphericBackdrop from "@/components/pair/AtmosphericBackdrop";
import type {
  RelationshipWidget,
  WidgetColorMode,
  WidgetType,
} from "@/lib/relationship";
import { eventDayLabel } from "@/lib/widgetDates";
import MusicWidget from "@/components/pair/MusicWidget";

export type WidgetVisualData = {
  type: WidgetType;
  title: string;
  dateISO?: string;
  subtitle?: string;
  note?: string;
  artist?: string;
  trackUrl?: string;
  platform?: string;
  imageDataUrl?: string;
  accentColor: string;
  colorMode: WidgetColorMode;
  accentPalette?: string[];
};

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatWidgetDate(dateISO: string, variant: "short" | "long") {
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
  if (Number.isNaN(date.getTime())) return "Без даты";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: variant === "short" ? "short" : "long",
    year: variant === "long" ? "numeric" : undefined,
  }).format(date);
}

function fallbackTitle(type: WidgetType) {
  if (type === "memory") return "Название момента";
  if (type === "track") return "Название трека";
  return "Название события";
}

export function relationshipWidgetToVisualData(widget: RelationshipWidget): WidgetVisualData {
  if (widget.type === "track") {
    return {
      type: "track",
      title: widget.title,
      artist: widget.artist,
      note: widget.note,
      trackUrl: widget.trackUrl,
      platform: widget.platform,
      imageDataUrl: widget.coverDataUrl,
      accentColor: widget.accentColor,
      colorMode: widget.colorMode,
      accentPalette: widget.accentPalette,
    };
  }

  if (widget.type === "memory") {
    return {
      type: "memory",
      title: widget.title,
      dateISO: widget.dateISO,
      note: widget.note,
      imageDataUrl: widget.imageDataUrl,
      accentColor: widget.accentColor,
      colorMode: widget.colorMode,
      accentPalette: widget.accentPalette,
    };
  }

  return {
    type: "event",
    title: widget.title,
    dateISO: widget.dateISO,
    subtitle: widget.subtitle,
    imageDataUrl: widget.imageDataUrl,
    accentColor: widget.accentColor,
    colorMode: widget.colorMode,
    accentPalette: widget.accentPalette,
  };
}

export default function WidgetVisual({
  widget,
  actions,
  className,
}: {
  widget: WidgetVisualData;
  actions?: ReactNode;
  className?: string;
}) {
  if (widget.type === "track") {
    return <MusicWidget widget={widget} actions={actions} className={className} />;
  }

  const title = widget.title.trim() || fallbackTitle(widget.type);
  const memory = widget.type === "memory";
  const caption = (memory ? widget.note : widget.subtitle)?.trim();
  const date = widget.dateISO;
  const dayLabel = !memory && date ? eventDayLabel(date) : null;
  const image = widget.imageDataUrl && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={widget.imageDataUrl} alt="" draggable={false} loading="lazy"
      decoding="async" className="absolute inset-0 h-full w-full object-cover" />
  );

  return (
    <article className={cx(
      "theme-widget-card theme-surface-lift story-widget col-span-2 min-w-0 rounded-[26px] border",
      memory ? "story-memory" : "story-event",
      className,
    )}>
      {(!image || memory) && <AtmosphericBackdrop accentColor={widget.accentColor}
        colorMode={widget.colorMode} accentPalette={widget.accentPalette} />}
      {actions}
      {memory ? (
        <div className={cx("story-memory-layout", image && "story-with-photo")}>
          {image && <div className="story-print">{image}</div>}
          <div className={cx("relative min-w-0", Boolean(actions) && "pt-9")}>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z" />
              </svg>
              Момент
            </div>
            <h3 className="widget-fit-text mt-3">{title}</h3>
            {caption && <p className="widget-fit-text mt-2">{caption}</p>}
            {date && <time dateTime={date} className="mt-4 block text-[12px] font-semibold opacity-80">{formatWidgetDate(date, "long")}</time>}
          </div>
        </div>
      ) : (
        <>
          {image}
          <div className="story-event-content">
            {date ? (
              <time dateTime={date} className="story-calendar" aria-label={formatWidgetDate(date, "long")}>
                <strong>{Number(date.slice(-2))}</strong>
                {formatWidgetDate(date, "short").split(" ")[1]?.replace(".", "")} {date.slice(0, 4)}
              </time>
            ) : <span className="text-sm font-bold">Событие</span>}
            <div>
              {dayLabel && <div className="mb-1.5 text-[12px] font-semibold opacity-90">{dayLabel}</div>}
              <h3 className="widget-fit-text">{title}</h3>
              {caption && <p className="widget-fit-text mt-1.5">{caption}</p>}
            </div>
          </div>
        </>
      )}
    </article>
  );
}
