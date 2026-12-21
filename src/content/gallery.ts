import type { Photo } from "@/content/site";
import {
  ZIP_GALLERY_ITEMS,
  type ZipGalleryCategory,
  type ZipGalleryItem,
} from "@/content/zip-gallery";
import type { Locale } from "@/lib/i18n";

export type GalleryCategory = ZipGalleryCategory;
export type GalleryEntry = {
  id: string;
  photo: Photo;
  thumbnailSrc: string;
  category: GalleryCategory;
  caption: string;
};

function orderGalleryItems(items: ZipGalleryItem[]): ZipGalleryItem[] {
  const byCategory: Record<GalleryCategory, ZipGalleryItem[]> = {
    "Food distribution": items.filter((x) => x.category === "Food distribution"),
    "Women empowerment": items.filter((x) => x.category === "Women empowerment"),
    "Gau Seva": items.filter((x) => x.category === "Gau Seva"),
    Environment: items.filter((x) => x.category === "Environment"),
  };
  // Put landscape/sharp shots near the front of each category while preserving every single item
  for (const cat of Object.keys(byCategory) as GalleryCategory[]) {
    byCategory[cat].sort((a, b) => Number(b.width >= b.height) - Number(a.width >= a.height));
  }
  const out: ZipGalleryItem[] = [];
  const cats: GalleryCategory[] = [
    "Food distribution",
    "Women empowerment",
    "Gau Seva",
    "Environment",
  ];
  let idx = 0;
  while (out.length < items.length) {
    // 2 food + 1 women + 1 cow + 1 env pattern so all causes appear evenly when viewing All
    const batchPattern: GalleryCategory[] = [
      "Food distribution",
      "Food distribution",
      "Women empowerment",
      "Gau Seva",
      "Environment",
    ];
    let pushedAny = false;
    for (const c of batchPattern) {
      const next = byCategory[c].shift();
      if (next) {
        out.push(next);
        pushedAny = true;
      }
    }
    if (!pushedAny) {
      for (const c of cats) {
        const next = byCategory[c].shift();
        if (next) out.push(next);
      }
    }
    idx++;
    if (idx > 500) break;
  }
  return out;
}

const ORDERED_GALLERY_ITEMS = orderGalleryItems(ZIP_GALLERY_ITEMS);
const thumbnails = import.meta.glob<string>("../assets/gallery-thumbs/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

function buildGallery(locale: Locale): GalleryEntry[] {
  return ORDERED_GALLERY_ITEMS.map((item) => ({
    id: item.id,
    category: item.category,
    caption: locale === "hi" ? item.captionHi : item.captionEn,
    thumbnailSrc: thumbnails[`../assets/gallery-thumbs/${item.id}.webp`] ?? item.src,
    photo: {
      src: item.src,
      alt: locale === "hi" ? item.altHi : item.altEn,
      width: item.width,
      height: item.height,
    },
  }));
}

export const gallery: GalleryEntry[] = buildGallery("en");
const galleryHi: GalleryEntry[] = buildGallery("hi");

export const GALLERY_CATEGORY_LABELS: Record<Locale, Record<"All" | GalleryCategory, string>> = {
  en: {
    All: "All",
    "Food distribution": "Food distribution",
    "Women empowerment": "Women empowerment",
    "Gau Seva": "Gau Seva",
    Environment: "Environment",
  },
  hi: {
    All: "सभी",
    "Food distribution": "भोजन वितरण",
    "Women empowerment": "महिला सशक्तिकरण",
    "Gau Seva": "गौ सेवा",
    Environment: "पर्यावरण",
  },
};

export function getGallery(locale: Locale): GalleryEntry[] {
  return locale === "hi" ? galleryHi : gallery;
}
