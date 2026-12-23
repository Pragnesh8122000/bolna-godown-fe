import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { roleName } from '../auth/permissions';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { useTheme } from '../theme/theme';
import { Icon } from '../ui/Icon';
import { navFor } from './nav';

export function AppShell() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const items = navFor(user);
  const godown = user?.warehouse_name || 'Godown';
  const themeLabel = theme === 'dark' ? en('lightTheme') : en('darkTheme');

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="shell">
        <nav className="side" aria-label="Main">
          <div className="brand"><b>{godown}</b><span>BolStock</span></div>
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end} className="navlink">
              <Icon name={it.icon} /><span><L k={it.label} place="nav" stack /></span>
            </NavLink>
          ))}
          <div className="who">
            <div><b>{user?.name}</b>{roleName(user?.role)}</div>
            {/* Reserved for "Talk to the agent" (Calls phase); kept empty so nothing moves when it arrives. */}
            <div className="agent-slot" aria-hidden="true" />
            <button type="button" className="sidebtn" onClick={toggle} aria-pressed={theme === 'dark'}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />{themeLabel}
            </button>
            <button type="button" className="sidebtn" onClick={signOut}><Icon name="logout" /><span><L k="signOut" place="action" /></span></button>
          </div>
        </nav>

        <div className="min-w-0">
          <header className="topbar">
            <div className="min-w-0"><b>BolStock</b><span className="sub">{godown}</span></div>
            <span className="flex">
              <button type="button" className="iconbtn" onClick={toggle} aria-pressed={theme === 'dark'} aria-label={themeLabel} title={themeLabel}>
                <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
              </button>
              <button type="button" className="iconbtn" onClick={signOut} aria-label={en('signOut')} title={en('signOut')}><Icon name="logout" /></button>
            </span>
          </header>
          <main className="page" id="main" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
      <nav className="tabbar" aria-label="Main">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end}><L k={it.short} place="nav" stack /></NavLink>
        ))}
      </nav>
    </>
  );
}
