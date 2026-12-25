import "./Brand.css";

export function Brand() {
  return (
    <div className="frigo-brand">
      <img src="/icons/pwa-192x192.png" alt="" className="frigo-brand__logo" />

      <span className="frigo-brand__name">
        Frigo <em>SOS</em>
      </span>
    </div>
  );
}
