import { NavLink } from 'react-router';
import { cx } from '../ui.jsx';

const TABS = [['/app/carriers', 'All carriers'], ['/app/lead-generator', 'Find leads'], ['/app/import', 'Import CSV']];

/** The three ways carriers get into the CRM, as tabs on top of Find leads and Import CSV. */
export default function LeadTabs() {
  return (
    <nav aria-label="Carrier sources" className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
      {TABS.map(([to, text]) => (
        <NavLink key={to} to={to} end
          className={({ isActive }) => cx('-mb-px flex h-10 items-center whitespace-nowrap border-b-2 px-3 text-sm transition-ui',
            isActive ? 'border-fg font-medium text-fg' : 'border-transparent text-fg-2 hover:text-fg')}>
          {text}
        </NavLink>
      ))}
    </nav>
  );
}
