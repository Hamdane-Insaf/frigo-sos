import { ScanLine } from "lucide-react";

import "./ScanAnalysis.css";

export function ScanAnalysis() {
  return (
    <section className="scan-analysis" role="status" aria-busy="true">
      <div className="scan-analysis__visual">
        <div className="scan-analysis__ring" />

        <img
          src="/icons/pwa-192x192.png"
          alt=""
          className="scan-analysis__mascot"
        />

        <ScanLine
          className="scan-analysis__icon"
          size={24}
          aria-hidden="true"
        />
      </div>

      <h2>Le chef inspecte tes ingrédients...</h2>

      <p>Nous analysons ta photo pour identifier les aliments disponibles.</p>

      <div className="scan-analysis__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}
