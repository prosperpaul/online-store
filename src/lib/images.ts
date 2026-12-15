/**
 * Product images can be files in /public (e.g. /images/products/sofa.webp) or
 * https links added in the admin area. Links from other sites are shown as-is
 * rather than through Next's image optimizer, which only allows known hosts.
 */
export const isRemoteImage = (src: string) => /^https?:\/\//i.test(src);
