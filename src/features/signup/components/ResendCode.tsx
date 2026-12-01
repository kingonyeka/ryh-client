import { formatCountdown } from '../hooks/useCountdown';

type ResendCodeProps = {
  secondsLeft: number;
  isCoolingDown: boolean;
  isPending: boolean;
  onResend: () => void;
};

/** "Resend code" action, replaced by a countdown right after a new code is sent. */
export function ResendCode({ secondsLeft, isCoolingDown, isPending, onResend }: ResendCodeProps) {
  if (isCoolingDown) {
    return (
      <p className="text-body-sm text-slate-600">
        You can request another code in {formatCountdown(secondsLeft)}.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={onResend}
      disabled={isPending}
      aria-busy={isPending || undefined}
      className="self-start rounded-sm text-left text-label font-bold text-ink-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      Didn&apos;t get it? Resend code
    </button>
  );
}
