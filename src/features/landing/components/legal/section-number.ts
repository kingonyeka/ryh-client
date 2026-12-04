/** "01" … "10", as legal section titles and their table of contents number them. */
export const sectionNumber = (index: number) => String(index + 1).padStart(2, '0');
