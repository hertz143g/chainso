"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LoveAppearanceFrame } from "@/components/pair/AppFrame";
import { RelationshipTimer } from "@/components/pair/TimeDisplay";
import WidgetVisual, { relationshipWidgetToVisualData } from "@/components/pair/WidgetVisual";
import useClock from "@/hooks/useClock";
import { calcDiff, formatDateLong, formatTogether, getGoalProgress, ruPlural } from "@/lib/relationship";
import { childDemo, demoAsset, demoCouples, loveDemoImage, type DemoCouple } from "./demoData";

function Portrait({ name, src }: { name: string; src: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <div className="theme-avatar-ring theme-avatar-surface aspect-square w-full max-w-[148px] overflow-hidden rounded-full ring-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} width={148} height={148} className="h-full w-full object-cover" />
      </div>
      <span className="theme-header-pill max-w-full px-3 text-[15px] font-bold">{name}</span>
    </div>
  );
}

function DemoHeader({ active }: { active: string }) {
  return (
    <header className="border-b border-[var(--theme-card-border)] pb-4 min-[850px]:flex min-[850px]:items-center min-[850px]:justify-between min-[850px]:gap-10 min-[850px]:pb-5">
      <div className="flex min-h-[40px] items-center justify-between gap-3">
        <Link href="/demo" className="theme-wordmark text-[23px] font-black tracking-[-0.05em]">CHAINSO</Link>
        <span className="theme-subtle-text text-[12px] font-semibold">Демо</span>
      </div>
      <nav aria-label="Демонстрационные профили" className="mt-2 grid grid-cols-3 gap-1.5 min-[850px]:mt-0 min-[850px]:flex">
        {demoCouples.map(({ slug, title }) => (
          <Link key={slug} href={`/demo/${slug}`} aria-current={active === slug ? "page" : undefined}
            className={`theme-header-pill min-h-11 whitespace-normal px-1.5 text-center text-[11px] leading-tight font-bold sm:px-3 sm:text-[12px] ${active === slug ? "theme-header-pill-active" : ""}`}>
            {title}
          </Link>
        ))}
        <Link href="/demo/kids" aria-current={active === "kids" ? "page" : undefined}
          className={`theme-header-pill min-h-11 whitespace-normal px-1.5 text-center text-[11px] leading-tight font-bold sm:px-3 sm:text-[12px] ${active === "kids" ? "theme-header-pill-active" : ""}`}>
          Детский профиль
        </Link>
      </nav>
    </header>
  );
}

const subscribeToHydration = () => () => {};

export function LoveDemo({ couple }: { couple: DemoCouple }) {
  const { settings } = couple;
  const now = useClock(60_000);
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const elapsed = calcDiff(settings.startDateISO, now);
  const progress = getGoalProgress(elapsed.days);

  return (
    <LoveAppearanceFrame savedSettings={settings} layout="demo">
      <DemoHeader active={couple.slug} />
      <div className="mt-6 grid items-start gap-8 min-[850px]:mt-9 min-[850px]:grid-cols-[minmax(0,346px)_minmax(0,1fr)] min-[850px]:gap-10">
        <section aria-labelledby="couple-name" className="mx-auto w-full max-w-[370px] text-center">
          <h1 id="couple-name" className="text-[clamp(25px,6vw,34px)] leading-tight font-extrabold tracking-tight">{couple.title}</h1>
          <p className="theme-day-counter theme-subtle-text mt-2 min-h-[20px] text-[14px] font-bold uppercase">
            {hydrated && `${elapsed.days} ${ruPlural(elapsed.days, "день", "дня", "дней")}`}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={demoAsset("/icons/heart.png")} alt="" width={28} height={28} className="mx-auto mt-3 size-7 object-contain" />
          <div className="mx-auto mt-3 grid max-w-[322px] grid-cols-2 gap-3">
            <Portrait name={settings.name1} src={settings.photo1DataUrl!} />
            <Portrait name={settings.name2} src={settings.photo2DataUrl!} />
          </div>
          <div className="mt-5">
            <div className="theme-progress-track h-2.5 overflow-hidden rounded-full" aria-hidden="true">
              <div className="theme-primary-button theme-progress-value h-full rounded-full" style={{ width: hydrated ? progress.bar + "%" : "0%" }} />
            </div>
            <div className="theme-subtle-text mt-2 flex min-h-4 flex-wrap justify-between gap-x-2 gap-y-1 text-[12px]">
              {hydrated && <><span>Следующая отметка: {progress.goal} дней</span>
                <span>{progress.leftDays} {ruPlural(progress.leftDays, "день", "дня", "дней")} осталось</span></>}
            </div>
          </div>
          <p className="theme-subtle-text mt-5 text-[14px]">Вместе с {formatDateLong(settings.startDateISO)}</p>
          <p className="mt-1 min-h-8 text-[clamp(20px,5vw,25px)] leading-tight font-bold tracking-tight">{hydrated && formatTogether(elapsed.years, elapsed.months, elapsed.day)}</p>
          <div className="mt-4 min-h-[118px]">{hydrated && <RelationshipTimer startDateISO={settings.startDateISO} style={settings.timeDisplayStyle} />}</div>
          {couple.hasChildProfile && <Link href="/demo/kids" className="theme-header-pill mt-4 min-h-11 w-full px-3 text-[13px] font-bold">Детский профиль · {childDemo.name}</Link>}
        </section>

        <div className="min-w-0">
          <section aria-labelledby="demo-widgets">
            <h2 id="demo-widgets" className="mb-3 text-[24px] font-extrabold">Виджеты</h2>
            <div className="grid grid-cols-2 gap-3">
              {settings.widgets.map(widget => (
                <WidgetVisual key={widget.id} widget={relationshipWidgetToVisualData(widget)}
                  className={widget.type === "event" ? "min-[550px]:max-[849px]:col-span-1 min-[950px]:col-span-1" : undefined} />
              ))}
            </div>
          </section>
          <DemoAlbum photos={couple.photos} />
        </div>
      </div>
      <p className="theme-subtle-text mt-7 text-center text-[12px]">Люди, фото и события в демо вымышлены.</p>
    </LoveAppearanceFrame>
  );
}

function DemoAlbum({ photos }: { photos: DemoCouple["photos"] }) {
  const [opened, setOpened] = useState<number | null>(null);
  const selection = opened === null ? undefined : photos[opened];
  return (
    <section className="mt-7" aria-labelledby="demo-album">
      <h2 id="demo-album" className="mb-4 text-[24px] font-extrabold">Альбом</h2>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {photos.map(({ photo, caption }, index) => (
          <button type="button" className="theme-photo-frame overflow-hidden rounded-[16px] border p-1"
            key={photo} aria-label={caption} aria-pressed={opened === index} onClick={() => setOpened(opened === index ? null : index)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={loveDemoImage(photo)} alt="" className="aspect-square w-full rounded-[12px] object-cover sm:aspect-[4/3]" loading="lazy" />
          </button>
        ))}
      </div>
      {selection && (
        <figure className="theme-panel-section mt-3 rounded-[22px] p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={loveDemoImage(selection.photo)} alt="" className="max-h-80 w-full rounded-[15px] object-contain" />
          <figcaption className="px-1 pt-2 text-[13px] font-semibold">{selection.caption}</figcaption>
        </figure>
      )}
    </section>
  );
}

export function KidsDemo() {
  const parent = demoCouples.find(pair => pair.hasChildProfile)!;
  return (
    <LoveAppearanceFrame savedSettings={parent.settings} layout="demo">
      <DemoHeader active="kids" />
      <div className="mt-7 grid items-start gap-8 min-[850px]:mt-10 min-[850px]:grid-cols-[minmax(0,295px)_minmax(0,1fr)] min-[850px]:gap-12">
        <section className="text-center" aria-labelledby="child-name">
          <div className="mx-auto w-[112px] min-[850px]:w-[145px]"><Portrait name={childDemo.name} src={loveDemoImage(childDemo.photo)} /></div>
          <h1 id="child-name" className="mt-4 text-[28px] font-extrabold tracking-tight">Детство Веры</h1>
          <p className="theme-subtle-text mt-1.5 text-[13px]">{formatDateLong(childDemo.birth)}</p>
          <Link href={`/demo/${parent.slug}`} className="theme-header-pill mt-3 px-3 text-[12px] font-semibold">Родители · {childDemo.parents}</Link>
        </section>
        <section className="min-w-0" aria-labelledby="child-timeline">
          <h2 id="child-timeline" className="mb-4 text-[23px] font-extrabold">Как Вера растёт</h2>
          <ol className="space-y-2.5">
            {childDemo.memories.map(memory => (
              <li key={memory.date} className="theme-panel-section flex items-center gap-3 rounded-[22px] px-3 py-3 sm:min-h-[108px] sm:gap-4 sm:px-4">
                {memory.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={loveDemoImage(memory.photo)} alt="" className="size-[64px] shrink-0 rounded-[14px] object-cover sm:size-[78px]" loading="lazy" />
                )}
                <div className="min-w-0">
                  <time dateTime={memory.date} className="theme-subtle-text text-[11px]">{formatDateLong(memory.date)}</time>
                  <h3 className="mt-0.5 text-[16px] leading-snug font-extrabold">{memory.title}</h3>
                  <p className="theme-subtle-text mt-1 text-[12px] leading-snug">{memory.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <p className="theme-subtle-text mt-7 text-center text-[12px]">Вымышленный детский профиль.</p>
    </LoveAppearanceFrame>
  );
}
