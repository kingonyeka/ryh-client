import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';

import { PreviewSection } from './PreviewSection';

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'tertiary'];
const SIZES: readonly { size: ButtonSize; label: string }[] = [
  { size: 'sm', label: 'Small · 40' },
  { size: 'md', label: 'Medium · 48' },
  { size: 'lg', label: 'Large · 56' },
];
const STATES = ['Default', 'Hover', 'Pressed', 'Focus', 'Loading', 'Disabled'] as const;
type State = (typeof STATES)[number];

// CSS can't force :hover or :active, so those columns paint the state's colour directly.
function stateClasses(variant: ButtonVariant, state: State) {
  const isPrimary = variant === 'primary';
  if (state === 'Hover') return isPrimary ? 'bg-primary-hover' : 'bg-action-hover';
  if (state === 'Pressed') return isPrimary ? 'bg-primary-pressed' : 'bg-action-pressed';
  if (state === 'Focus') return 'outline-2 outline-offset-2 outline-focus';
  return undefined;
}

function capitalise(word: string) {
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

export function ButtonMatrix() {
  return (
    <PreviewSection
      id="buttons"
      title="Actions"
      description="Primary, Secondary, Tertiary × Small, Medium, Large. One primary action per task. Loading keeps the width and blocks repeat submissions; disabled explains why nearby."
    >
      <div
        role="region"
        aria-label="Button states"
        tabIndex={0}
        className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:outline-focus"
      >
        <table className="w-full min-w-240 border-separate border-spacing-x-4 border-spacing-y-3 text-left">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Variant and size</span>
              </th>
              {STATES.map((state) => (
                <th key={state} scope="col" className="text-caption font-bold text-heading">
                  {state}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VARIANTS.flatMap((variant) =>
              SIZES.map(({ size, label }) => (
                <tr key={`${variant}-${size}`}>
                  <th scope="row" className="text-caption font-normal text-muted">
                    <span className="block font-bold text-heading">{capitalise(variant)}</span>
                    {label}
                  </th>
                  {STATES.map((state) => (
                    <td key={state}>
                      <Button
                        variant={variant}
                        size={size}
                        isFullWidth
                        isLoading={state === 'Loading'}
                        disabled={state === 'Disabled'}
                        className={stateClasses(variant, state)}
                      >
                        Continue
                      </Button>
                    </td>
                  ))}
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </PreviewSection>
  );
}
