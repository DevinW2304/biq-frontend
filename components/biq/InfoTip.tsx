'use client';

// InfoTip: a short explanation that opens on tap, click or Enter, and closes
// on Escape or a tap elsewhere. Adapted from the shadcn/ui popover (registry
// item @shadcn/popover) onto Radix Popover, which handles focus, collisions
// and dismissal; styled with the COURT PAPER tokens in biq-theme.css instead
// of shadcn's theme. Use it in place of a title attribute, which never shows
// on a touch screen or to keyboard users.

import * as Popover from '@radix-ui/react-popover';
import type { ReactNode } from 'react';

export function InfoTip({
  label,
  children,
  trigger,
  triggerClassName = 'biq-infotip-trigger',
}: {
  /** What the trigger does, for screen readers: "About this stat". */
  label: string;
  /** The explanation. */
  children: ReactNode;
  /** The visible trigger; a small "i" by default. */
  trigger?: ReactNode;
  triggerClassName?: string;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger type="button" className={triggerClassName} aria-label={trigger ? undefined : label}>
        {trigger ?? <span aria-hidden="true">i</span>}
        {trigger ? <span className="biq-sr-only">, {label}</span> : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="biq-infotip" side="top" align="start" sideOffset={6} collisionPadding={16}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
