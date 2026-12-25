/**
 * Whether a nav link is the page being shown: its own address, or a page under it (a blog post
 * keeps "Blog" current). Home only matches itself.
 */
export function isCurrentPage(href: string, pathname: string) {
  if (href === pathname) return true;
  return href !== '/' && pathname.startsWith(`${href}/`);
}
