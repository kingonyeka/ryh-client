import type { ComponentType, ReactNode } from 'react';

import type { IconProps } from '@/components/ui/icons';

import { Card } from './parts';

/** Every tab: the list on the left, a 380px card on the right (one column below 1200px). */
export const TAB_GRID = 'grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23.75rem]';

type TabCardProps = {
  id: string;
  title: string;
  /** "One short task each week · Dr. Dieter reviews every submission within 48 hours" */
  lead: string;
  children: ReactNode;
};

/** The tab's main card: its title, a line about it, then its lists. */
export function TabCard({ id, title, lead, children }: TabCardProps) {
  return (
    <Card labelledBy={id}>
      <h2 id={id} className="text-h3 text-heading">
        {title}
      </h2>
      <p className="mt-2 text-caption text-muted">{lead}</p>
      {children}
    </Card>
  );
}

type SideCardProps = {
  id: string;
  icon: ComponentType<IconProps>;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
};

/** The right-hand card: an icon, a title and a few lines ("Your progress", MT·12). */
export function SideCard({ id, icon: Icon, title, lead, children }: SideCardProps) {
  return (
    <Card labelledBy={id}>
      <span
        aria-hidden="true"
        className="flex size-11 items-center justify-center rounded-md bg-surface text-heading"
      >
        <Icon className="size-5" />
      </span>
      <h2 id={id} className="mt-5 text-title text-heading">
        {title}
      </h2>
      {lead && <p className="mt-3 text-caption text-muted">{lead}</p>}
      {children}
    </Card>
  );
}
