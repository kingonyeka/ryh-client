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
      {/* The first item stands out like sign-up's current step (user); it isn't a step. */}
      <NumberedList
        items={LOGIN_PANEL_ITEMS}
        activeIndex={0}
        isStepList={false}
        labelledBy={LIST_LABEL_ID}
      />
    </AuthSidePanel>
  );
}
