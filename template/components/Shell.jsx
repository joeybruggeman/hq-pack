"use client";
// The HQ frame: sidebar with sections (desktop), a menu drawer (phone), and the tabs of the current section.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";

function hit(s, path) {
  if (s.exact ? path === s.href : path === s.href || path.startsWith(s.href + "/")) return true;
  return (s.match || []).some((m) => path === m || path.startsWith(m.endsWith("/") ? m : m + "/") || path === m.replace(/\/$/, ""));
}

function currentSection(nav, path) {
  return nav.people.find((s) => hit(s, path)) || nav.top.find((s) => hit(s, path)) || nav.bottom.find((s) => hit(s, path));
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
  return (
    <Link href={s.href} onClick={onClick} className={`nav-item${on ? " on" : ""}${s.person ? " person" : ""}`} aria-current={on ? "page" : undefined}>
      {s.person ? <span className="nav-avatar">{s.label[0]}</span> : <Icon name={s.icon} />}
      <span className="nav-label">
        {s.label}
        {s.sub ? <small>{s.sub}</small> : null}
      </span>
      {s.badge > 0 ? <span className="badge">{s.badge}</span> : null}
    </Link>
  );
}

function Menu({ nav, brand, dbOn, path, close }) {
  const cur = currentSection(nav, path);
  return (
    <>
      <Link href="/" className="side-brand" onClick={close}>
        {brand.logo ? <img src={brand.logo} alt={brand.name} /> : <span className="wordmark">{brand.name}</span>}
        <span className="hqtag">HQ</span>
      </Link>
      <nav className="side-nav" aria-label="HQ">
        {nav.top.map((s) => <Item key={s.key} s={s} on={cur?.key === s.key} onClick={close} />)}
        <div className="side-label">Your team</div>
        {nav.people.map((s) => <Item key={s.key} s={s} on={cur?.key === s.key} onClick={close} />)}
        <Link href="/team/hire" className="nav-item hire" onClick={close}>
          <Icon name="plus" />
          <span className="nav-label">Hire someone</span>
        </Link>
        <div className="side-label">Everything</div>
        {nav.bottom.map((s) => <Item key={s.key} s={s} on={cur?.key === s.key} onClick={close} />)}
      </nav>
      <div className="side-foot">
        {brand.website ? (
          <a href={brand.website} target="_blank" rel="noreferrer" className="foot-link">
            <Icon name="external" size={15} /> {brand.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        ) : null}
        <span className={`status${dbOn ? " live" : ""}`} title={dbOn ? "Your clicks are saved" : "Ask your Chief of staff: turn on my HQ buttons"}>
          <i /> {dbOn ? "Buttons on" : "Buttons off"}
        </span>
      </div>
    </>
  );
}

export function Shell({ nav, brand, dbOn, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const section = currentSection(nav, path);
  const tab = section ? activeTab(section, path) : null;

  return (
    <div className="app">
      <aside className="side">
        <Menu nav={nav} brand={brand} dbOn={dbOn} path={path} />
      </aside>

      <header className="phone-top">
        <Link href="/" className="side-brand">
          {brand.logo ? <img src={brand.logo} alt={brand.name} /> : <span className="wordmark">{brand.name}</span>}
          <span className="hqtag">HQ</span>
        </Link>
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
            <Menu nav={nav} brand={brand} dbOn={dbOn} path={path} close={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <main className="main">
        {section && section.tabs.length > 1 ? (
          <div className="tabs-wrap">
            <div className="crumb">
              {section.person ? <span className="nav-avatar sm">{section.label[0]}</span> : <Icon name={section.icon} size={16} />}
              {section.label}
              {section.sub ? <span className="muted">· {section.sub}</span> : null}
            </div>
            <nav className="tabs" aria-label={`${section.label} pages`}>
              {section.tabs.map((t) => (
                <Link key={t.href} href={t.href} className={tab?.href === t.href ? "on" : ""} aria-current={tab?.href === t.href ? "page" : undefined}>
                  {t.label}
                  {t.badge > 0 ? <span className="badge">{t.badge}</span> : null}
                </Link>
              ))}
            </nav>
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}
