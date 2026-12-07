// What the /design-system preview lists. Class names are written out in full so Tailwind
// generates them; hex values are only labels (the colour itself comes from the class).

export type Swatch = { name: string; className: string; hex?: string; usage?: string };

export const PALETTE: readonly { group: string; swatches: readonly Swatch[] }[] = [
  {
    group: 'Navy',
    swatches: [
      { name: 'navy-950', className: 'bg-navy-950', hex: '#17182F' },
      { name: 'navy-975', className: 'bg-navy-975', hex: '#151630' },
      { name: 'navy-900', className: 'bg-navy-900', hex: '#231F40' },
      { name: 'navy-800', className: 'bg-navy-800', hex: '#2B2D5C' },
      { name: 'navy-700', className: 'bg-navy-700', hex: '#3D3F6D' },
      { name: 'navy-500', className: 'bg-navy-500', hex: '#65678F' },
      { name: 'navy-300', className: 'bg-navy-300', hex: '#A5A6C4' },
      { name: 'navy-200', className: 'bg-navy-200', hex: '#D4D4E9' },
      { name: 'navy-100', className: 'bg-navy-100', hex: '#E9E9F3' },
      { name: 'navy-50', className: 'bg-navy-50', hex: '#F4F3F9' },
    ],
  },
  {
    group: 'Orange',
    swatches: [
      { name: 'orange-900', className: 'bg-orange-900', hex: '#86300C' },
      { name: 'orange-800', className: 'bg-orange-800', hex: '#A6380E' },
      { name: 'orange-700', className: 'bg-orange-700', hex: '#B93D10' },
      { name: 'orange-600', className: 'bg-orange-600', hex: '#E34A16' },
      { name: 'orange-800', className: 'bg-orange-800', hex: '#A23909' },
      { name: 'orange-500', className: 'bg-orange-500', hex: '#FF5C28' },
      { name: 'orange-100', className: 'bg-orange-100', hex: '#FFE5D9' },
      { name: 'orange-50', className: 'bg-orange-50', hex: '#FFF3ED' },
    ],
  },
  {
    group: 'Slate',
    swatches: [
      { name: 'white', className: 'bg-white', hex: '#FFFFFF' },
      { name: 'slate-900', className: 'bg-slate-900', hex: '#192534' },
      { name: 'slate-700', className: 'bg-slate-700', hex: '#526176' },
      { name: 'slate-500', className: 'bg-slate-500', hex: '#798397' },
      { name: 'slate-300', className: 'bg-slate-300', hex: '#BDC5D1' },
      { name: 'slate-200', className: 'bg-slate-200', hex: '#D9DCED' },
      { name: 'slate-100', className: 'bg-slate-100', hex: '#EDF0F5' },
      { name: 'gray-50', className: 'bg-gray-50', hex: '#FAFAFA' },
      { name: 'sand-50', className: 'bg-sand-50', hex: '#FBF5F0' },
      { name: 'sage-50', className: 'bg-sage-50', hex: '#F1F5F1' },
      { name: 'stone-200', className: 'bg-stone-200', hex: '#DDDAD5' },
      { name: 'umber-900', className: 'bg-umber-900', hex: '#1A1C1B' },
      { name: 'umber-600', className: 'bg-umber-600', hex: '#58423A' },
    ],
  },
  {
    group: 'Status',
    swatches: [
      { name: 'info-50', className: 'bg-info-50', hex: '#EBF2FF' },
      { name: 'info-700', className: 'bg-info-700', hex: '#235CAB' },
      { name: 'success-25', className: 'bg-success-25', hex: '#EDF8F1' },
      { name: 'success-800', className: 'bg-success-800', hex: '#176246' },
      { name: 'warning-50', className: 'bg-warning-50', hex: '#FFF3D6' },
      { name: 'warning-800', className: 'bg-warning-800', hex: '#7F5100' },
      { name: 'error-50', className: 'bg-error-50', hex: '#FFF0F2' },
      { name: 'error-700', className: 'bg-error-700', hex: '#A92D2D' },
      { name: 'error-800', className: 'bg-error-800', hex: '#A92636' },
    ],
  },
];

export const ALIASES: readonly Swatch[] = [
  { name: 'surface', className: 'bg-surface', usage: 'Page background' },
  { name: 'background', className: 'bg-background', usage: 'Cards and inputs' },
  { name: 'brand', className: 'bg-brand', usage: 'Side panel, header bar' },
  { name: 'brand-raised', className: 'bg-brand-raised', usage: 'Active step row' },
  { name: 'inverse', className: 'bg-inverse', usage: 'Toast' },
  { name: 'foreground', className: 'bg-foreground', usage: 'Body text' },
  { name: 'heading', className: 'bg-heading', usage: 'Headings, labels, links' },
  { name: 'muted', className: 'bg-muted', usage: 'Helper and eyebrow text' },
  { name: 'subtle', className: 'bg-subtle', usage: 'Empty code dash' },
  { name: 'border', className: 'bg-border', usage: 'Cards, dividers' },
  { name: 'border-field', className: 'bg-border-field', usage: 'Inputs, secondary buttons' },
  { name: 'border-focus', className: 'bg-border-focus', usage: 'Focused input' },
  { name: 'focus', className: 'bg-focus', usage: 'Focus outline' },
  { name: 'primary', className: 'bg-primary', usage: 'Primary action' },
  { name: 'primary-hover', className: 'bg-primary-hover', usage: 'Primary hover' },
  { name: 'primary-pressed', className: 'bg-primary-pressed', usage: 'Primary pressed' },
  { name: 'action-hover', className: 'bg-action-hover', usage: 'Secondary/tertiary hover' },
  { name: 'action-pressed', className: 'bg-action-pressed', usage: 'Secondary/tertiary pressed' },
  { name: 'disabled', className: 'bg-disabled', usage: 'Disabled controls' },
  { name: 'info-subtle', className: 'bg-info-subtle', usage: 'Information' },
  { name: 'success-subtle', className: 'bg-success-subtle', usage: 'Success' },
  { name: 'warning-subtle', className: 'bg-warning-subtle', usage: 'Warning' },
  { name: 'error-subtle', className: 'bg-error-subtle', usage: 'Error' },
  { name: 'error-field', className: 'bg-error-field', usage: 'Invalid field' },
];

export const TYPE_SCALE: readonly { name: string; className: string; spec: string }[] = [
  { name: 'Display XL', className: 'text-display-xl', spec: '84 / 88 · Bold · −4%' },
  { name: 'Display L', className: 'text-display-lg', spec: '72 / 80 · Bold · −2%' },
  { name: 'Display D-3', className: 'text-display-d3', spec: '70 / 76 · Bold · −3.5%' },
  { name: 'Display D-4', className: 'text-display-d4', spec: '58 / 64 · Bold · −3%' },
  { name: 'Display D-7', className: 'text-display-d7', spec: '34 / 42 · Bold' },
  { name: 'Display', className: 'text-display', spec: '48 / 56 · Bold · −3%' },
  { name: 'Heading 1', className: 'text-h1', spec: '36 / 44 · Bold' },
  { name: 'Heading 2', className: 'text-h2', spec: '28 / 36 · Bold' },
  { name: 'Heading 3', className: 'text-h3', spec: '22 / 30 · Bold' },
  { name: 'Title', className: 'text-title', spec: '18 / 26 · Bold' },
  { name: 'Body large', className: 'text-body-lg', spec: '17 / 26 · Regular' },
  { name: 'Body medium', className: 'text-body-md', spec: '16 / 24 · Regular' },
  { name: 'Body', className: 'text-body', spec: '15 / 24 · Regular' },
  { name: 'Body compact', className: 'text-body-compact', spec: '14 / 21 · Regular' },
  { name: 'Body small', className: 'text-body-sm', spec: '13 / 20 · Regular' },
  { name: 'Label', className: 'text-label', spec: '14 / 20 · Bold' },
  { name: 'Caption', className: 'text-caption', spec: '12 / 18 · Regular' },
  { name: 'Eyebrow', className: 'text-eyebrow uppercase', spec: '11 / 16 · Bold' },
  { name: 'Overline', className: 'text-overline uppercase', spec: '12 / 18 · Bold · +8%' },
];

export const SPACING: readonly { px: number; className: string }[] = [
  { px: 4, className: 'w-1' },
  { px: 8, className: 'w-2' },
  { px: 12, className: 'w-3' },
  { px: 16, className: 'w-4' },
  { px: 24, className: 'w-6' },
  { px: 32, className: 'w-8' },
  { px: 48, className: 'w-12' },
  { px: 64, className: 'w-16' },
];

export const RADII: readonly { name: string; className: string }[] = [
  { name: '4px · rounded', className: 'rounded' },
  { name: '6px · rounded-md', className: 'rounded-md' },
  { name: '8px · rounded-lg', className: 'rounded-lg' },
  { name: '12px · rounded-xl', className: 'rounded-xl' },
  { name: '16px · rounded-2xl', className: 'rounded-2xl' },
];

export const SHADOWS: readonly { name: string; className: string }[] = [
  { name: 'Low', className: 'shadow-low' },
  { name: 'Raised', className: 'shadow-raised' },
  { name: 'Overlay', className: 'shadow-overlay' },
];
