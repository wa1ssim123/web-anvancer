// Declarations of media.ts: what this file exports, their arguments and what they return.
// export type MediaLike = string | null | undefined | {
//     image?: unknown;
//     url?: string | null;
//     id?: string | null;
// };
// export declare function imgSrc(value: unknown, width?: number, height?: number): string;
// export declare function imgSrcSet(value: unknown, widths?: number[], ratio?: number): string;
// export declare function imgAttrs(value: unknown, sizes: string, ratio?: number): Record<string, string>;
// export declare function imgRatio(value: unknown): number | null;
// export declare function mediaKey(value: unknown): string;
// HN media → browser-loadable URLs — the twin of app/hn/media.ts, without the SDK.
//
// A media value arrives as an absolute https://static.wixstatic.com/... URL, a raw
// `wix:image://v1/<file>/<name>#originWidth=W&originHeight=H` identifier a browser cannot load
// (ERR_UNKNOWN_URL_SCHEME), or, over REST, an object whose `url` (and `id`) is the BARE file id
// `e6a89e_…~mv2.png` (Services V2 media, verified live) which a browser resolves as a relative path
// and 404s. Both raw forms are scaled through this ONE URL shape; any other hand-built form 403s:
//   https://static.wixstatic.com/media/<file>/v1/fill/w_<W>,h_<H>,al_c,q_90/<file>
const STATIC = "https://static.wixstatic.com/media";

// Media files repatriated onto the site itself (2026-12-24): a value whose file id is
// listed here resolves to the local copy, never to the remote media host.
const LOCAL_MEDIA = {
    "d0158d_15046d228f1e47f583745d092ef2c695~mv2.png": "/assets/horenova-logo-wide.png",
    "d0158d_89c656dc5f6d487b8ec7c265133ddc1f~mv2.png": "/assets/horenova-touch-icon.png",
    "d0158d_93b5716ed6c849d28888a69876201330f002.jpg": "/assets/hero-home-4k.jpg",
    "d0158d_b3ca52a3745141a5b0077058fb958717~mv2.png": "/assets/explore-marrakech.png",
    "d0158d_e028ac33b57c4a6cacdb05dee5c3a7b0~mv2.png": "/assets/explore-chefchaouen.png",
    "d0158d_9abfe05e7f6e474c965efa2c24d29416~mv2.png": "/assets/explore-casablanca.png",
    "d0158d_96a560c3a5df4bcaac77c8fba73ecdfe~mv2.png": "/assets/explore-rabat.png",
    "d0158d_de8eb637badc4deb8636150f07ecaa6f~mv2.png": "/assets/explore-fes.png",
    "d0158d_df7769e2cf6143a197f1a830a9b942cd~mv2.png": "/assets/explore-tanger.png",
    "d0158d_f0864322704142ed8da360f47d6de34c~mv2.png": "/assets/explore-essaouira.png",
    "d0158d_b3d3655960cb4a55a566d773b02f1198~mv2.png": "/assets/showroom-visual.webp",
    "d0158d_0567d574c9cf463e92d49454e4be181c~mv2.jpg": "/assets/promo-share-1.jpg",
    "d0158d_e63bc288c1dc4c77a2ed6f6101941268~mv2.jpg": "/assets/promo-share-2.jpg",
    "d0158d_84ce4d96fe64462784b4b8a6de956f87~mv2.jpg": "/assets/promo-share-3.jpg",
    "d0158d_8708b67c54f84b4ea126b7ba2aa59569~mv2.jpg": "/assets/promo-share-4.jpg",
    "d0158d_94f90047e5014b61913ad975b913e88f~mv2.jpg": "/assets/promo-share-5.jpg",
    "d0158d_f0de10ebdb1b4f9db01bdcb5b3562dda~mv2.png": "/assets/shop-atelier-service-apron.webp",
    "d0158d_d7684c61777049bca3320eb6588c452c~mv2.png": "/assets/shop-atelier-barista-apron.webp",
    "d0158d_a57fd1bc0b42499580dcf9669520c65d~mv2.png": "/assets/shop-atelier-chef-jacket.webp",
    "d0158d_078d4431c60a4ce89aeca764edcb176e~mv2.png": "/assets/shop-atelier-service-vest.webp",
    "d0158d_705b282295e84c89bf7c530bf67a4bc1~mv2.png": "/assets/shop-atelier-housekeeping-tunic.webp",
    "d0158d_00a5e380f3c240ebbb411a0585e262bc~mv2.png": "/assets/shop-atelier-reception-blazer.webp",
    "d0158d_7d8857fd321548cdb069c428da8feb24~mv2.png": "/assets/shop-atelier-hotel-polo.webp",
    "d0158d_e888c13a6f594cc3a178074107517dcf~mv2.webp": "/assets/shop-atelier-housekeeping-jacket.webp",
    "d0158d_70ce8fe6b2844f1e8e887314d4f80ab5~mv2.webp": "/assets/shop-atelier-housekeeping-duo.webp",
    "d0158d_dea4cf35e09f4ccdbbdb8ebb06b87da0~mv2.png": "/assets/shop-clean-service-apron.png",
    "d0158d_296c71016efb4cbea20495cca9d5c462~mv2.png": "/assets/shop-clean-barista-apron.png",
    "d0158d_e0d976b6f83e4add80193e1dd016e4dc~mv2.png": "/assets/shop-clean-chef-jacket.png",
    "d0158d_83d3300a13884e669df9f7d3e1c120c7~mv2.png": "/assets/shop-clean-service-vest.png",
    "d0158d_b0e141af133c4822b9faceea8a5aef87~mv2.png": "/assets/shop-clean-housekeeping-tunic.png",
    "d0158d_d1fb570993f94b0ca64fa29dd1062a7e~mv2.png": "/assets/shop-clean-reception-blazer.png",
    "d0158d_c46b5d85e39740a29140efeaa03d7357~mv2.png": "/assets/shop-clean-hotel-polo.png"
};
const FILL = /\/v1\/fill\/w_\d+,h_\d+/;
/** A bare HN media file id: no scheme, no path, an extension — `e6a89e_06cf…~mv2.png`, `11062b_27ca…~mv2.jpg`. */
const BARE_FILE_ID = /^[\w-]+~mv2\.[a-z0-9]+$/i;
function rawOf(value) {
    if (!value)
        return "";
    if (typeof value === "string")
        return value;
    const o = value;
    if (o.image != null && typeof o.image === "object")
        return rawOf(o.image); // { image: { id, url } }
    return (typeof o.image === "string" ? o.image : null) ?? o.url ?? o.id ?? "";
}
/** The file id behind any raw form (a wix:image id, a bare file id, a static.wixstatic.com URL); "" otherwise. */
function fileOf(v) {
    if (v.startsWith("wix:image://"))
        return v.slice("wix:image://v1/".length).split("/")[0].split("#")[0];
    if (BARE_FILE_ID.test(v))
        return v;
    const m = v.match(/^https:\/\/static\.wixstatic\.com\/media\/([^/?#]+)/);
    return m ? m[1] : "";
}
/** Resolve any HN media value to a URL sized w×h ("" when absent). */
export function imgSrc(value, width = 600, height = 600) {
    const v = rawOf(value);
    if (!v)
        return "";
    // A wix:image id, a bare file id, or an absolute HN media URL (bare, or already scaled to some
    // other size): every one re-issued through the scaler at the requested size, one shape.
    const file = fileOf(v);
    if (file && LOCAL_MEDIA[file])
        return LOCAL_MEDIA[file];
    if (file)
        return `${STATIC}/${file}/v1/fill/w_${width},h_${height},al_c,q_90/${file}`;
    return v;
}
/** srcset candidates at several widths; `ratio` is height/width. "" only when there is no image. */
export function imgSrcSet(value, widths = [320, 480, 640, 960], ratio = 1) {
    const v = rawOf(value);
    if (!v)
        return "";
    const localFile = fileOf(v);
    if (localFile && LOCAL_MEDIA[localFile])
        return LOCAL_MEDIA[localFile];
    if (v.startsWith("wix:image://") || BARE_FILE_ID.test(v))
        return widths.map((w) => `${imgSrc(value, w, Math.round(w * ratio))} ${w}w`).join(", ");
    if (v.includes("static.wixstatic.com/") && FILL.test(v)) {
        return widths.map((w) => `${v.replace(FILL, `/v1/fill/w_${w},h_${Math.round(w * ratio)}`)} ${w}w`).join(", ");
    }
    return v;
}
/**
 * Everything an <img> needs for one HN image, so a tile can never ship `srcset` without `src`.
 * Attribute names as HTML spells them — spread into a template or apply with setAttribute:
 *   `<img ${attrs(imgAttrs(p.imageUrl, "(min-width: 1024px) 25vw, 50vw"))} alt="…">`
 * `sizes` is the width the image renders at; `ratio` is height/width. {} when there is no image.
 */
export function imgAttrs(value, sizes, ratio = 1) {
    const src = imgSrc(value, 640, Math.round(640 * ratio));
    if (!src)
        return {};
    return { src, srcset: imgSrcSet(value, undefined, ratio), sizes, loading: "lazy", decoding: "async" };
}
/**
 * Height/width of a HN image when the value carries its size: a raw
 * `wix:image://…#originWidth=W&originHeight=H` id (the natural size) or a resolved `/v1/fill/w_W,h_H/`
 * URL (the size it was scaled to). null when neither is present. Pass it as `ratio` to keep a
 * srcset at the image's own aspect instead of the square default:
 *   imgAttrs(item.photo, "33vw", imgRatio(item.photo) ?? 1)
 */
export function imgRatio(value) {
    const v = rawOf(value);
    if (!v)
        return null;
    const size = v.startsWith("wix:image://")
        ? [v.match(/[#&]originWidth=(\d+)/)?.[1], v.match(/[#&]originHeight=(\d+)/)?.[1]]
        : (v.match(/\/v1\/fill\/w_(\d+),h_(\d+)/)?.slice(1) ?? []);
    const w = Number(size[0]);
    const h = Number(size[1]);
    return w > 0 && h > 0 ? h / w : null;
}
/** The media identity before scaling — de-duplicate galleries on this, never on a resolved URL. */
export function mediaKey(value) {
    const v = rawOf(value);
    if (!v)
        return "";
    // The file id, whichever form the value takes — a raw id and a resolved URL of one photo share it.
    if (v.startsWith("wix:image://"))
        return v.slice("wix:image://v1/".length).split("/")[0].split("#")[0];
    const m = v.match(/^https:\/\/static\.wixstatic\.com\/media\/([^/?#]+)/);
    return m ? m[1] : v;
}
