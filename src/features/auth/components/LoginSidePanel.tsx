import { AuthSidePanel } from '@/components/ui/AuthSidePanel';
import { NumberedList } from '@/components/ui/NumberedList';

import { LOGIN_PANEL_ITEMS } from '../constants';

const LIST_LABEL_ID = 'login-panel-label';

export function LoginSidePanel() {
  return (
    <AuthSidePanel
      tone="brand-deep"
      eyebrow="Welcome back"
      tagline="Good to see you again."
      intro="Log in to see your consultations, reports, courses and messages from Dr. Dieter's team."
      // Two lines here vs three on sign-up; the extra space keeps the list where both designs put it.
      introClassName="max-w-96 pb-7"
      listLabelId={LIST_LABEL_ID}
      listLabel="Waiting for you inside"
    >
      <NumberedList items={LOGIN_PANEL_ITEMS} labelledBy={LIST_LABEL_ID} />
    </AuthSidePanel>
  );
}
