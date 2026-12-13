/**
 * Runtime configuration, read from Vite env vars at build time.
 *
 * These were hardcoded in components, so changing a phone number or moving the
 * image account meant editing JSX. Defaults keep local dev working with no
 * .env file present.
 */

const env = import.meta.env;

export const SHOP_WHATSAPP_NUMBER: string =
  env.VITE_WHATSAPP_NUMBER ?? '923141945900';

export const CLOUDINARY_CLOUD_NAME: string =
  env.VITE_CLOUDINARY_CLOUD_NAME ?? 'nvyfjfhb';

/** Build a transformed Cloudinary URL for an asset in the shop's folder. */
export const cloudinaryUrl = (
  publicId: string,
  transform = 'f_auto,q_auto',
): string =>
  `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${transform}/al-noor-perfumes/${publicId}`;

export const whatsappLink = (message?: string): string => {
  const base = `https://wa.me/${SHOP_WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};
