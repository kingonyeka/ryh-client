'use client';

import { useState } from 'react';

import { OtpInput } from '@/components/ui/OtpInput';

const CODE_LENGTH = 6;

type OtpDemoProps = {
  id: string;
  label: string;
  /** Digits to start with, e.g. '274136'. */
  initialCode?: string;
  hasError?: boolean;
  isDisabled?: boolean;
};

/** A working code input for the preview (OtpInput needs state to type into). */
export function OtpDemo({ id, label, initialCode = '', hasError, isDisabled }: OtpDemoProps) {
  const [code, setCode] = useState(() =>
    Array.from({ length: CODE_LENGTH }, (_, index) => initialCode[index] ?? ''),
  );
  const labelId = `${id}-label`;

  return (
    <div className="flex flex-col gap-2">
      <p id={labelId} className="text-body font-bold text-heading">
        {label}
      </p>
      <OtpInput
        id={id}
        value={code}
        onChange={setCode}
        labelledBy={labelId}
        hasError={hasError}
        isDisabled={isDisabled}
      />
    </div>
  );
}
