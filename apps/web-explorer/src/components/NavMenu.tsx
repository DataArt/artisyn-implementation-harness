'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { ChevronDown } from 'lucide-react';

export type NavEntry = {
  href: string;
  label: string;
  description: string;
  /** Current only on this exact path, not on the pages below it (a hub above its own steps). */
  exact?: boolean;
};

/** A run of links in the panel; a titled group gets a heading that names its list. */
export type NavGroup = { title?: string; entries: NavEntry[] };

function Group({ group, item }: { group: NavGroup; item: (entry: NavEntry) => ReactNode }) {
  const id = useId();
  if (!group.title) return <ul className="nav-menu-list">{group.entries.map(item)}</ul>;
  return (
    <>
      <p className="nav-menu-group" id={id}>
        {group.title}
      </p>
      <ul className="nav-menu-list" aria-labelledby={id}>
        {group.entries.map(item)}
      </ul>
    </>
  );
}

/** A main-navigation entry that opens a panel of links: a disclosure button, not a menu role. */
export default function NavMenu({ label, groups }: { label: string; groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const panelId = useId();
  const current = (entry: NavEntry) =>
    pathname === entry.href || (!entry.exact && pathname.startsWith(entry.href));

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      trigger.current?.focus();
    }
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!root.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
  };

  const item = (entry: NavEntry) => (
    <li key={entry.href}>
      <Link
        href={entry.href}
        className="nav-menu-item"
        aria-current={current(entry) ? 'page' : undefined}
      >
        <span className="nav-menu-label">{entry.label}</span>
        <span className="nav-menu-desc">{entry.description}</span>
      </Link>
    </li>
  );

  const inSection = groups.some((g) => g.entries.some((e) => pathname.startsWith(e.href)));

  return (
    <div className="nav-menu" ref={root} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={trigger}
        type="button"
        className={inSection ? 'nav-menu-trigger is-current' : 'nav-menu-trigger'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div id={panelId} className="nav-menu-panel" hidden={!open}>
        {groups.map((group, i) => (
          <Group key={group.title ?? i} group={group} item={item} />
        ))}
      </div>
    </div>
  );
}
