import { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { translate } from "../i18n";
import type { TranslationKey } from "../i18n";
import type { Locale } from "../routing";
import { trapDialogTab } from "./Primitives";

type LightboxImage = {
  thumbnail: string;
  full: string;
  alt: TranslationKey;
  open: TranslationKey;
  caption: TranslationKey;
  width: number;
  height: number;
  className: string;
};

const images = {
  vela: { thumbnail: "projects/vela-desktop", full: "projects/VELA-AI-Screenshot-Desktop-Original.png", alt: "vela.screenshotAlt", open: "lightbox.openVela", caption: "lightbox.captionVela", width: 1200, height: 1454, className: "image-vela" },
  certificate: { thumbnail: "certifications/istqb-ctfl", full: "certifications/ISTQB-CTFL-Certificate-Original.png", alt: "cert.imageAlt", open: "lightbox.openCert", caption: "lightbox.captionCert", width: 840, height: 1187, className: "image-certificate" },
} as const satisfies Record<string, LightboxImage>;

const galleryImages = [
  { ...images.vela, alt: "cs.screens.desktop.alt", caption: "cs.screens.desktop.caption", className: "image-gallery-desktop" },
  ...(["hero", "features", "engineering", "roadmap"] as const).map((id) => ({
    thumbnail: `projects/vela-mobile/${id}`,
    full: `projects/vela-mobile/${id}-original.png`,
    alt: `cs.screens.mobile.${id}.caption` as const,
    caption: `cs.screens.mobile.${id}.caption` as const,
    open: "lightbox.open" as const,
    width: 600, height: 1301, className: "image-gallery-mobile",
  })),
] as const satisfies readonly [LightboxImage, ...LightboxImage[]];

function Lightbox({ locale, base, items, eager = false }: { locale: Locale; base: string; eager?: boolean; items: readonly [LightboxImage, ...LightboxImage[]] }) {
  const captionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef("");
  const [index, setIndex] = useState<number | null>(null);
  const gallery = items.length > 1;
  const current = items[index ?? 0] ?? items[0];
  const move = (offset: number) => { setIndex((previous) => ((previous ?? 0) + offset + items.length) % items.length); };

  return <>
    {items.map((image, position) => {
      const button = <button type="button" className={`image-trigger ${image.className}`} aria-label={gallery ? `${translate(locale, "lightbox.open")}: ${translate(locale, image.caption)}` : translate(locale, image.open)} aria-haspopup="dialog" onClick={(event) => {
        trigger.current = event.currentTarget;
        previousOverflow.current = document.body.style.overflow;
        dialog.current?.showModal();
        document.body.style.overflow = "hidden";
        setIndex(position);
        close.current?.focus();
      }}>
        <picture>
          <source srcSet={`${base}${image.thumbnail}.webp`} type="image/webp" />
          <img src={`${base}${image.thumbnail}.jpg`} width={image.width} height={image.height} loading={eager ? "eager" : "lazy"} {...(eager ? {fetchpriority: "high"} : {})} alt={translate(locale, image.alt)} />
        </picture>
        <span className="image-enlarge" aria-hidden="true"><Maximize2 size={20} /></span>
      </button>;
      return gallery ? <figure className="case-gallery-item" key={image.full}>{button}<figcaption>{translate(locale, image.caption)}</figcaption></figure> : <div className="single-image" key={image.full}>{button}</div>;
    })}
    <dialog ref={dialog} className="image-dialog" data-gallery={gallery || undefined} aria-modal="true" aria-labelledby={captionId}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={(event) => {
        trapDialogTab(event);
        if (!gallery) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onClose={() => {
        document.body.style.overflow = previousOverflow.current;
        setIndex(null);
        trigger.current?.focus({ preventScroll: true });
      }}>
      <div className="image-dialog-content">
        <button ref={close} type="button" className="button icon-button image-close" aria-label={translate(locale, "lightbox.close")} onClick={() => dialog.current?.close()}><X size={24} aria-hidden="true" /></button>
        <figure>
          {index !== null && <img src={`${base}${current.full}`} alt={translate(locale, current.alt)} />}
          <figcaption id={captionId}>{translate(locale, current.caption)}</figcaption>
        </figure>
        {gallery && <div className="gallery-controls">
          <button type="button" className="button icon-button" aria-label={translate(locale, "lightbox.prev")} onClick={() => { move(-1); }}><ChevronLeft aria-hidden="true" size={24} /></button>
          <p aria-live="polite" aria-atomic="true">{translate(locale, "lightbox.counter").replace("{i}", String((index ?? 0) + 1)).replace("{n}", String(items.length))}</p>
          <button type="button" className="button icon-button" aria-label={translate(locale, "lightbox.next")} onClick={() => { move(1); }}><ChevronRight aria-hidden="true" size={24} /></button>
        </div>}
      </div>
    </dialog>
  </>;
}

export function ImageLightbox({ locale, base, kind, eager = false }: { locale: Locale; base: string; kind: keyof typeof images; eager?: boolean }) {
  return <Lightbox locale={locale} base={base} items={[images[kind]]} eager={eager} />;
}

export function CaseScreenshotGallery({ locale, base }: { locale: Locale; base: string }) {
  return <div className="case-gallery"><Lightbox locale={locale} base={base} items={galleryImages} /></div>;
}
