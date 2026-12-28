import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

type QuestionPromptProps = { doctorName: string; onAnswer: () => void; className?: string };

/** Dr. Dieter is waiting for an answer. */
export function QuestionPrompt({ doctorName, onAnswer, className }: QuestionPromptProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-md bg-background p-3 text-body-sm font-semibold text-heading shadow-raised',
        className,
      )}
    >
      {doctorName} asked you a question
      <Button size="sm" onClick={onAnswer}>
        Answer
      </Button>
    </div>
  );
}
