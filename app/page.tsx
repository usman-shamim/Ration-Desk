import Header from "./header";

export default function Home() {
  return (
    <main id="main">
      <nav aria-label="Primary">
        <a className="brand" href="/">Ration Desk</a>
        <a href="/families">Families</a> · <a href="/stock">Stock</a> ·{" "}
        <a href="/distribute">Distribution</a> · <a href="/report">Report</a>
      </nav>

      <h1>Ration Desk</h1>
      <Header />
      <p>Use the menu to register families and give monthly ration.</p>
    </main>
  );
}
