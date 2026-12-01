const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fleure.example';

export const SITE_URL = configuredSiteUrl.replace(/\/+$/, '');
export const SITE_NAME = 'Fleuré — цветочная мастерская';

export function absoluteUrl(path = '/') {
  return new URL(path, `${SITE_URL}/`).toString();
}
