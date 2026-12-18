import { useId, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { translate } from "../i18n";
import type { Locale } from "../routing";

type ImageLightboxProps = {
  locale: Locale;
  base: string;
  kind: "vela" | "certificate";
};

const images = {
  vela: { thumbnail: "projects/vela-desktop", full: "projects/VELA-AI-Screenshot-Desktop-Original.png", alt: "vela.screenshotAlt", open: "lightbox.openVela", caption: "lightbox.captionVela", width: 1200, height: 1454 },
  certificate: { thumbnail: "certifications/istqb-ctfl", full: "certifications/ISTQB-CTFL-Certificate-Original.png", alt: "cert.imageAlt", open: "lightbox.openCert", caption: "lightbox.captionCert", width: 840, height: 1187 },
} as const;

export function ImageLightbox({ locale, base, kind }: ImageLightboxProps) {
  const image = images[kind];
  const captionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef("");
  const [open, setOpen] = useState(false);

  return <>
    <button ref={trigger} type="button" className={`image-trigger image-${kind}`} aria-label={translate(locale, image.open)} aria-haspopup="dialog" onClick={() => {
      previousOverflow.current = document.body.style.overflow;
      dialog.current?.showModal();
      document.body.style.overflow = "hidden";
      setOpen(true);
      close.current?.focus();
    }}>
      <picture>
        <source srcSet={`${base}${image.thumbnail}.webp`} type="image/webp" />
        <img src={`${base}${image.thumbnail}.jpg`} width={image.width} height={image.height} loading="lazy" alt={translate(locale, image.alt)} />
      </picture>
      <span className="image-enlarge" aria-hidden="true"><Maximize2 size={20} /></span>
    </button>
    <dialog ref={dialog} className="image-dialog" aria-modal="true" aria-labelledby={captionId}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onClose={() => {
        document.body.style.overflow = previousOverflow.current;
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }}>
      <div className="image-dialog-content">
        <button ref={close} type="button" className="button icon-button image-close" aria-label={translate(locale, "lightbox.close")} onClick={() => dialog.current?.close()}><X size={24} aria-hidden="true" /></button>
        <figure>
          {open && <img src={`${base}${image.full}`} alt={translate(locale, image.alt)} />}
          <figcaption id={captionId}>{translate(locale, image.caption)}</figcaption>
        </figure>
      </div>
    </dialog>
  </>;
}
