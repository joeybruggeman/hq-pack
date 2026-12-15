import { conventions, adName, adUrl } from "@/lib/data";
import { PageHead, Empty, Chip } from "@/components/ui";
import { Copy } from "@/components/Copy";

export const metadata = { title: "Names and links" };

export default function Naming() {
  const c = conventions();
  const ex = { product: c.products[0]?.key || "product", angle: c.angles[0]?.key || "angle", page: c.pages[0]?.key || "lp01", code: "c001" };
  const exUrl = c.pages[0]?.url ? adUrl(c, { ...ex, url: c.pages[0].url }) : "";

  return (
    <div className="stack">
      <PageHead
        title="Names and links"
        sub="Every ad gets a name and a link built from these rules. That is how your numbers know which creative, angle and page sold: Meta reads the name, Shopify reads the link."
      />
      {!c.ready ? (
        <Empty icon="link" title="No rules yet">Tell Claude: “set up my naming rules”. It proposes a brand code, your products, angles and pages, and you say yes.</Empty>
      ) : null}

      <section className="panel">
        <div className="panel-head"><b>The ad name</b></div>
        <p className="mono">{c.brand || "BRAND"}_product_angle_page_code</p>
        <Copy label="Example" value={adName(c, ex)} />
        <ul className="rules">
          <li><b>code</b>: the creative's code from the library (c001, c002, ...). Given once, never reused.</li>
          <li><b>page</b>: <code>lp01</code>, <code>lp02</code> for landing pages, <code>pdp</code> for a product page.</li>
          <li>Values are written without spaces or underscores (kids mess becomes <code>kidsmess</code>).</li>
          <li>Renaming a live ad is safe. Changing its link is not: it resets what Meta learned.</li>
        </ul>
      </section>

      <section className="panel">
        <div className="panel-head"><b>The ad link (UTMs)</b></div>
        <p className="mono">page?utm_source=meta&amp;utm_medium=paid&amp;utm_campaign={c.brand || "BRAND"}_product_angle&amp;utm_content=code</p>
        {exUrl ? <Copy label="Example" value={exUrl} wide /> : null}
        <p className="small muted">Every creative's page shows its ready-made names and links, with a copy button.</p>
      </section>

      <div className="cols">
        <section className="panel">
          <div className="panel-head"><b>Products</b></div>
          {c.products.length ? <div className="chips">{c.products.map((p) => <Chip key={p.key} tint="butter">{p.key}{p.name ? ` · ${p.name}` : ""}</Chip>)}</div> : <p className="muted">None yet.</p>}
        </section>
        <section className="panel">
          <div className="panel-head"><b>Angles</b></div>
          {c.angles.length ? (
            <ul className="rules">{c.angles.map((a) => <li key={a.key}><code>{a.key}</code> {a.name}{a.note ? <span className="muted"> · {a.note}</span> : null}</li>)}</ul>
          ) : <p className="muted">None yet.</p>}
        </section>
      </div>

      <div className="cols">
        <section className="panel">
          <div className="panel-head"><b>Formats</b></div>
          <div className="chips">{c.formats.map((f) => <Chip key={f} tint="mint">{f}</Chip>)}</div>
        </section>
        <section className="panel">
          <div className="panel-head"><b>Hooks</b></div>
          <div className="chips">{c.hooks.map((h) => <Chip key={h} tint="lilac">{h}</Chip>)}</div>
        </section>
      </div>

      <section className="panel flush">
        <div className="panel-head pad"><b>Pages your ads go to</b></div>
        {c.pages.length ? (
          <table className="table">
            <thead><tr><th>Key</th><th>Page</th><th>Product</th><th>Angle</th></tr></thead>
            <tbody>
              {c.pages.map((p) => (
                <tr key={p.key}>
                  <td><code>{p.key}</code></td>
                  <td><a href={p.url} target="_blank" rel="noreferrer">{p.name || p.url}</a></td>
                  <td>{p.product}</td>
                  <td>{p.angle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted pad">None yet.</p>}
      </section>
    </div>
  );
}
