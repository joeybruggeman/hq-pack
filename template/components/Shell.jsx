"use client";
// The HQ frame in the Stilo HQ look: sidebar with grouped sections and tinted icon circles (desktop),
// a menu drawer (phone), and the tabs of the current section.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";

function hit(s, path) {
  if (s.external) return false;
  if (s.exact ? path === s.href : path === s.href || path.startsWith(s.href + "/")) return true;
  return (s.match || []).some((m) => path === m || path.startsWith(m + "/"));
}

function activeTab(section, path) {
  let best = null;
  for (const t of section.tabs) {
    const on = t.exact ? path === t.href : path === t.href || path.startsWith(t.href + "/");
    if (on && (!best || t.href.length > best.href.length)) best = t;
  }
  return best;
}

function Item({ s, on, onClick }) {
  const inner = (
    <>
      <span className={`nav-ico t-${s.tint}`}><Icon name={s.icon} size={17} /></span>
      <span className="nav-label">{s.label}</span>
      {s.external ? <Icon name="external" size={14} /> : null}
      {s.badge > 0 ? <span className="badge" title={s.badgeTitle || ""}>{s.badge}</span> : null}
    </>
  );
  if (s.external) return <a href={s.href} target="_blank" rel="noreferrer" className="nav-item" onClick={onClick}>{inner}</a>;
  return <Link href={s.href} onClick={onClick} className={`nav-item${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>{inner}</Link>;
}

function Logo({ brand, onClick }) {
  return (
    <Link href="/" className="side-brand" onClick={onClick}>
      {brand.logo ? <img src={brand.logo} alt={brand.name} /> : <span className="wordmark">{brand.name}</span>}
      <span className="hqtag">HQ</span>
    </Link>
  );
}

function Menu({ groups, brand, current, close }) {
  return (
    <>
      <Logo brand={brand} onClick={close} />
      <nav className="side-nav" aria-label="HQ">
        {groups.map((g) => (
          <div key={g.label} className="side-group">
            <div className="side-label">{g.label}</div>
            {g.items.map((s) => <Item key={s.key} s={s} on={current?.key === s.key} onClick={close} />)}
          </div>
        ))}
      </nav>
      {brand.website ? (
        <div className="side-foot">
          <a href={brand.website} target="_blank" rel="noreferrer" className="foot-link">
            <Icon name="globe" size={15} /> {brand.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        </div>
      ) : null}
    </>
  );
}

export function Shell({ groups, brand, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const all = groups.flatMap((g) => g.items);
  const current = all.find((s) => hit(s, path));
  const tab = current ? activeTab(current, path) : null;

  return (
    <div className="app">
      <aside className="side">
        <Menu groups={groups} brand={brand} current={current} />
      </aside>

      <header className="phone-top">
        <Logo brand={brand} />
        <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Open the menu">
          <Icon name="menu" size={22} />
        </button>
      </header>
      {open ? (
        <div className="drawer" role="dialog" aria-modal="true">
          <div className="drawer-bg" onClick={() => setOpen(false)} />
          <div className="drawer-panel">
            <button type="button" className="icon-btn drawer-x" onClick={() => setOpen(false)} aria-label="Close the menu">
              <Icon name="x" size={22} />
            </button>
            <Menu groups={groups} brand={brand} current={current} close={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <main className="main">
        {current && current.tabs.length > 1 ? (
          <nav className="tabs" aria-label={`${current.label} pages`}>
            {current.tabs.map((t) => (
              <Link key={t.href} href={t.href} className={tab?.href === t.href ? "on" : ""} aria-current={tab?.href === t.href ? "page" : undefined}>
                {t.label}
              </Link>
            ))}
          </nav>
        ) : null}
        {children}
      </main>
    </div>
  );
}
