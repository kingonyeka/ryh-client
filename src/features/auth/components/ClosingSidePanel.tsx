import { AuthSidePanel } from '@/components/ui/AuthSidePanel';
import { NumberedList } from '@/components/ui/NumberedList';

import { LOGIN_PANEL_ITEMS } from '../constants';

const LIST_LABEL_ID = 'closing-panel-label';

/** DA·04: the log-in panel's list, for someone whose account is being deleted. */
export function ClosingSidePanel() {
  return (
    <AuthSidePanel
      tone="brand-deep"
      eyebrow="Welcome back"
      tagline={<span className="uppercase">See you again</span>}
      intro="Thanks for trusting us."
      // Where DA·04 draws the text; short windows keep the panel's own gaps.
      introClassName="mt-24 max-w-30 pb-7 short:pb-0"
      listLabelId={LIST_LABEL_ID}
      listLabel="Your account is closing. You can still log in for 30 days if you change your mind."
    >
      <NumberedList items={LOGIN_PANEL_ITEMS} labelledBy={LIST_LABEL_ID} />
    </AuthSidePanel>
  );
}
