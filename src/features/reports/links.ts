export const REPORTS_HREF = '/reports';
export const ASSESSMENT_REPORT_HREF = '/reports/assessment';

/** Set on the document view's address to open the print window straight away. */
export const PRINT_PARAM = 'print';

export const reportHref = (id: string) => `${REPORTS_HREF}/${encodeURIComponent(id)}`;
/** The document view of a report (or of the assessment). */
export const documentHref = (href: string) => `${href}/pdf`;

export const BOOK_FIT_HREF = '/book/time?type=fit';
