import { useState } from "react";

function formatNum(n, decimals = 2) {
  if (isNaN(n) || !isFinite(n)) return "—";
  return n.toLocaleString("es-AR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// BYMA opera en ticks de $0.25
const TICK = 0.25;
function roundDownTick(n) { return Math.floor(n / TICK) * TICK; }
function roundUpTick(n) { return Math.ceil(n / TICK) * TICK; }

function InputField({ label, value, onChange, suffix, prefix, step = "any", small = false, highlight }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{
        fontSize: 11,
        fontFamily: "'JetBrains Mono', monospace",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        color: highlight || "#8a8a8a",
        fontWeight: 500,
      }}>
        {label}
      </label>
      <div style={{
        display: "flex",
        alignItems: "center",
        background: "#1a1a1a",
        border: `1px solid ${highlight ? highlight + "30" : "#2a2a2a"}`,
        borderRadius: 8,
        padding: "0 12px",
        transition: "border-color 0.2s",
        height: small ? 38 : 46,
      }}
        onFocus={(e) => e.currentTarget.style.borderColor = highlight || "#4ade80"}
        onBlur={(e) => e.currentTarget.style.borderColor = highlight ? highlight + "30" : "#2a2a2a"}
      >
        {prefix && <span style={{ color: "#555", fontSize: 14, marginRight: 6, fontFamily: "'JetBrains Mono', monospace" }}>{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          step={step}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#e0e0e0",
            fontSize: small ? 14 : 17,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            padding: "8px 0",
            width: "100%",
          }}
        />
        {suffix && <span style={{ color: "#555", fontSize: 12, marginLeft: 6, fontFamily: "'JetBrains Mono', monospace" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function BigResult({ label, arsValue, usdValue, accent, fxLabel }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${accent}0a, ${accent}04)`,
      border: `1px solid ${accent}22`,
      borderRadius: 14,
      padding: "20px 22px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}>
      <div>
        <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: accent, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "-0.03em" }}>
          ${usdValue} <span style={{ fontSize: 14, color: accent + "88" }}>USD</span>
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#bbb", fontFamily: "'JetBrains Mono', monospace" }}>
          ${arsValue} <span style={{ fontSize: 11, color: "#666" }}>ARS</span>
        </div>
        <div style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{fxLabel}</div>
      </div>
    </div>
  );
}

function ReverseResult({ label, arsPrice, arsRaw, accent, marginUSD, marginLabel }) {
  const adjusted = arsPrice !== arsRaw;
  return (
    <div style={{
      background: `linear-gradient(135deg, ${accent}0a, ${accent}04)`,
      border: `1px solid ${accent}22`,
      borderRadius: 14,
      padding: "20px 22px",
    }}>
      <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: accent, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "-0.03em" }}>
          ${arsPrice} <span style={{ fontSize: 14, color: accent + "88" }}>ARS</span>
        </div>
      </div>
      {adjusted && (
        <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>
          Exacto: ${arsRaw} → tick BYMA ($0.25)
        </div>
      )}
      {marginUSD && (
        <div style={{ fontSize: 10, color: "#4ade80", marginTop: 4 }}>
          {marginLabel}: +${marginUSD} USD a tu favor
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [modo, setModo] = useState("ars"); // ars = ARS→USD, usd = USD→ARS
  const [precioVenta, setPrecioVenta] = useState("");
  const [precioCompra, setPrecioCompra] = useState("");
  const [targetCompraUSD, setTargetCompraUSD] = useState("");
  const [targetVentaUSD, setTargetVentaUSD] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [comision, setComision] = useState(0.2);
  const [marketFee, setMarketFee] = useState(0.06);
  const [fxBid, setFxBid] = useState(1200);
  const [fxAsk, setFxAsk] = useState(1210);

  const cant = parseFloat(cantidad) || 1;
  const comPct = parseFloat(comision) || 0;
  const mfPct = parseFloat(marketFee) || 0;
  const bid = parseFloat(fxBid) || 1;
  const ask = parseFloat(fxAsk) || 1;
  const totalFeePct = comPct + mfPct;
  const feeMult = totalFeePct / 100;
  const spread = (((ask - bid) / bid) * 100);

  // === MODO ARS → USD ===
  const pVenta = parseFloat(precioVenta) || 0;
  const pCompra = parseFloat(precioCompra) || 0;

  // VENTA acción: broker vende en mercado, recibe ARS - fees, le da USD al cliente al Bid
  const allInVentaARS = pVenta * (1 - feeMult);
  const allInVentaUSD = allInVentaARS / bid;

  // COMPRA acción: broker compra en mercado, paga ARS + fees, cliente le da USD al Ask
  const allInCompraARS = pCompra * (1 + feeMult);
  const allInCompraUSD = allInCompraARS / ask;

  // === MODO USD → ARS (reverso) — perspectiva BROKER ===
  const tCompraUSD = parseFloat(targetCompraUSD) || 0;
  const tVentaUSD = parseFloat(targetVentaUSD) || 0;

  // Cliente quiere COMPRAR acción a X USD:
  // Cliente da USD, broker le vende ARS al Ask (broker cobra más caro)
  // Broker compra acción en mercado: precioARS + fees
  // Para no perder: tCompraUSD * ask >= precioARS * (1 + fee)
  // → precioARS max = tCompraUSD * ask / (1 + fee) → redondeo ABAJO
  const maxCompraARSRaw = tCompraUSD * ask / (1 + feeMult);
  const maxCompraARS = roundDownTick(maxCompraARSRaw);

  // Cliente quiere VENDER acción a X USD:
  // Broker vende acción en mercado, recibe ARS - fees
  // Broker le da USD al cliente comprándole al Bid (broker paga menos)
  // Para no perder: precioARS * (1 - fee) / bid >= tVentaUSD
  // → precioARS min = tVentaUSD * bid / (1 - fee) → redondeo ARRIBA
  const minVentaARSRaw = tVentaUSD * bid / (1 - feeMult);
  const minVentaARS = roundUpTick(minVentaARSRaw);

  // Margen broker por tick (a favor)
  // Venta: vendés en BYMA a minVentaARS (redondeado arriba), le das al cliente tVentaUSD
  // Tu ingreso real = minVentaARS * (1 - feeMult) / ask, margen = eso - tVentaUSD
  const ventaRealUSD = minVentaARS * (1 - feeMult) / ask;
  const ventaMargenUSD = ventaRealUSD - tVentaUSD;

  // Compra: comprás en BYMA a maxCompraARS (redondeado abajo), cliente te paga tCompraUSD
  // Tu costo real = maxCompraARS * (1 + feeMult) / bid, margen = tCompraUSD - eso
  const compraRealUSD = maxCompraARS * (1 + feeMult) / bid;
  const compraMargenUSD = tCompraUSD - compraRealUSD;

  const hasVenta = modo === "ars" ? pVenta > 0 : tVentaUSD > 0;
  const hasCompra = modo === "ars" ? pCompra > 0 : tCompraUSD > 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d0d0d",
      color: "#e0e0e0",
      fontFamily: "'JetBrains Mono', monospace",
      display: "flex",
      justifyContent: "center",
      padding: "32px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

      <div style={{ width: "100%", maxWidth: 540 }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "#fff", letterSpacing: "-0.03em" }}>
            Calculadora All-In
          </h1>
          <p style={{ fontSize: 11, color: "#444", margin: "4px 0 0" }}>
            Precio por acción · Comisiones · FX Bid/Ask
          </p>
        </div>

        {/* Toggle modo */}
        <div style={{
          display: "flex",
          gap: 0,
          marginBottom: 22,
          background: "#141414",
          borderRadius: 10,
          padding: 3,
          border: "1px solid #1e1e1e",
        }}>
          {[
            { key: "ars", label: "ARS → USD" },
            { key: "usd", label: "USD → ARS" },
          ].map((m) => (
            <button
              key={m.key}
              onClick={() => setModo(m.key)}
              style={{
                flex: 1,
                padding: "9px 0",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 12,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                letterSpacing: "0.06em",
                transition: "all 0.25s ease",
                background: modo === m.key ? "#ffffff0a" : "transparent",
                color: modo === m.key ? "#fff" : "#555",
                boxShadow: modo === m.key ? "inset 0 0 0 1px #ffffff18" : "none",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Inputs según modo */}
        {modo === "ars" ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <InputField label="Venta acción (bid)" value={precioVenta} onChange={setPrecioVenta} prefix="$" suffix="ARS" highlight="#f87171" />
            <InputField label="Compra acción (ask)" value={precioCompra} onChange={setPrecioCompra} prefix="$" suffix="ARS" highlight="#4ade80" />
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <InputField label="Target venta USD" value={targetVentaUSD} onChange={setTargetVentaUSD} prefix="$" suffix="USD" highlight="#f87171" />
            <InputField label="Target compra USD" value={targetCompraUSD} onChange={setTargetCompraUSD} prefix="$" suffix="USD" highlight="#4ade80" />
          </div>
        )}

        {/* Cantidad + FX */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 8 }}>
          <InputField label="Cantidad" value={cantidad} onChange={setCantidad} step="1" small />
          <InputField label="FX Bid" value={fxBid} onChange={setFxBid} suffix="ARS" small />
          <InputField label="FX Ask" value={fxAsk} onChange={setFxAsk} suffix="ARS" small />
        </div>
        <div style={{ fontSize: 10, color: "#444", marginBottom: 18, paddingLeft: 2 }}>
          Spread FX: {formatNum(spread, 2)}% · Compra acción → cliente paga FX Ask · Venta acción → cliente cobra FX Bid
        </div>

        {/* Fees */}
        <details style={{ marginBottom: 24 }}>
          <summary style={{
            cursor: "pointer", fontSize: 11, color: "#555",
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: "0.05em", padding: "6px 0",
            userSelect: "none", listStyle: "none",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            ⚙ Comisiones: {formatNum(totalFeePct, 2)}%
          </summary>
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10,
            marginTop: 10, padding: "14px",
            background: "#111", borderRadius: 10, border: "1px solid #1e1e1e",
          }}>
            <InputField label="Comisión broker" value={comision} onChange={setComision} suffix="%" step="0.01" small />
            <InputField label="Market fee" value={marketFee} onChange={setMarketFee} suffix="%" step="0.01" small />
          </div>
        </details>

        {/* Separador */}
        <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #2a2a2a, transparent)", marginBottom: 22 }} />

        {/* ========== RESULTADOS ========== */}

        {modo === "ars" ? (
          <>
            {/* Modo ARS→USD: mostrar precio all-in por acción */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {hasVenta && (
                <BigResult
                  label="Venta All-In / acción"
                  arsValue={formatNum(allInVentaARS)}
                  usdValue={formatNum(allInVentaUSD, 4)}
                  accent="#f87171"
                  fxLabel={`FX Bid ${formatNum(bid, 2)}`}
                />
              )}
              {hasCompra && (
                <BigResult
                  label="Compra All-In / acción"
                  arsValue={formatNum(allInCompraARS)}
                  usdValue={formatNum(allInCompraUSD, 4)}
                  accent="#4ade80"
                  fxLabel={`FX Ask ${formatNum(ask, 2)}`}
                />
              )}

              {/* P&L */}
              {hasVenta && hasCompra && (
                <div style={{
                  background: "#fbbf2408", border: "1px solid #fbbf2418",
                  borderRadius: 12, padding: "14px 20px",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.1em" }}>P&L / acción</div>
                  <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
                    <span style={{
                      fontSize: 20, fontWeight: 700,
                      color: (allInVentaUSD - allInCompraUSD) >= 0 ? "#4ade80" : "#f87171",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                      {(allInVentaUSD - allInCompraUSD) >= 0 ? "+" : ""}{formatNum(allInVentaUSD - allInCompraUSD, 4)} USD
                    </span>
                    <span style={{
                      fontSize: 14, fontWeight: 600,
                      color: (allInVentaUSD - allInCompraUSD) >= 0 ? "#4ade8088" : "#f8717188",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                      {allInCompraUSD > 0
                        ? `${((allInVentaUSD - allInCompraUSD) / allInCompraUSD * 100) >= 0 ? "+" : ""}${formatNum((allInVentaUSD - allInCompraUSD) / allInCompraUSD * 100, 2)}%`
                        : "—"
                      }
                    </span>
                  </div>
                </div>
              )}

              {/* Detalle colapsable */}
              {(hasVenta || hasCompra) && (
                <details>
                  <summary style={{
                    cursor: "pointer", fontSize: 11, color: "#444",
                    fontFamily: "'JetBrains Mono', monospace",
                    padding: "6px 0", userSelect: "none", listStyle: "none",
                  }}>
                    ▸ Ver detalle
                  </summary>
                  <div style={{
                    background: "#111", borderRadius: 10, padding: "14px 16px",
                    border: "1px solid #1e1e1e", fontSize: 11, color: "#555",
                    display: "flex", flexDirection: "column", gap: 5, marginTop: 8,
                  }}>
                    {hasVenta && (
                      <>
                        <div style={{ color: "#f87171", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>Venta</div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Bruto {cant > 1 ? `(${cant} × $${formatNum(pVenta)})` : ""}</span>
                          <span style={{ color: "#888" }}>${formatNum(pVenta * cant)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Fees ({formatNum(totalFeePct, 2)}%)</span>
                          <span style={{ color: "#f8717166" }}>−${formatNum(pVenta * cant * feeMult)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#aaa", fontWeight: 600 }}>
                          <span>Neto (÷ FX Bid {formatNum(bid, 2)})</span>
                          <span>${formatNum(allInVentaARS * cant)} ARS → ${formatNum(allInVentaUSD * cant, 4)} USD</span>
                        </div>
                        {hasCompra && <div style={{ height: 1, background: "#1e1e1e", margin: "6px 0" }} />}
                      </>
                    )}
                    {hasCompra && (
                      <>
                        <div style={{ color: "#4ade80", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>Compra</div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Bruto {cant > 1 ? `(${cant} × $${formatNum(pCompra)})` : ""}</span>
                          <span style={{ color: "#888" }}>${formatNum(pCompra * cant)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Fees ({formatNum(totalFeePct, 2)}%)</span>
                          <span style={{ color: "#4ade8066" }}>+${formatNum(pCompra * cant * feeMult)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#aaa", fontWeight: 600 }}>
                          <span>Costo (÷ FX Ask {formatNum(ask, 2)})</span>
                          <span>${formatNum(allInCompraARS * cant)} ARS → ${formatNum(allInCompraUSD * cant, 4)} USD</span>
                        </div>
                      </>
                    )}
                  </div>
                </details>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Modo USD→ARS: dado un target USD, qué precio ARS? */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {hasVenta && (
                <ReverseResult
                  label={`Cliente vende a $${formatNum(tVentaUSD, 4)} USD → mín. que vendés en BYMA`}
                  arsPrice={formatNum(minVentaARS)}
                  arsRaw={formatNum(minVentaARSRaw)}
                  accent="#f87171"
                  marginUSD={ventaMargenUSD > 0.00005 ? formatNum(ventaMargenUSD, 4) : null}
                  marginLabel="Margen tick"
                />
              )}
              {hasCompra && (
                <ReverseResult
                  label={`Cliente compra a $${formatNum(tCompraUSD, 4)} USD → máx. que pagás en BYMA`}
                  arsPrice={formatNum(maxCompraARS)}
                  arsRaw={formatNum(maxCompraARSRaw)}
                  accent="#4ade80"
                  marginUSD={compraMargenUSD > 0.00005 ? formatNum(compraMargenUSD, 4) : null}
                  marginLabel="Margen tick"
                />
              )}

              {(hasVenta || hasCompra) && (
                <details>
                  <summary style={{
                    cursor: "pointer", fontSize: 11, color: "#444",
                    fontFamily: "'JetBrains Mono', monospace",
                    padding: "6px 0", userSelect: "none", listStyle: "none",
                  }}>
                    ▸ Ver detalle
                  </summary>
                  <div style={{
                    background: "#111", borderRadius: 10, padding: "14px 16px",
                    border: "1px solid #1e1e1e", fontSize: 11, color: "#555",
                    display: "flex", flexDirection: "column", gap: 5, marginTop: 8,
                  }}>
                    {hasVenta && (
                      <>
                        <div style={{ color: "#f87171", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>Venta → target {formatNum(tVentaUSD, 4)} USD</div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Precio exacto calculado</span>
                          <span style={{ color: "#666" }}>${formatNum(minVentaARSRaw)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Ajustado tick BYMA (↑$0.25)</span>
                          <span style={{ color: "#aaa" }}>${formatNum(minVentaARS)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>− Fees ({formatNum(totalFeePct, 2)}%)</span>
                          <span style={{ color: "#f8717166" }}>−${formatNum(minVentaARS * feeMult)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Neto ARS</span>
                          <span style={{ color: "#888" }}>${formatNum(minVentaARS * (1 - feeMult))} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#aaa", fontWeight: 600 }}>
                          <span>÷ FX Bid {formatNum(bid, 2)}</span>
                          <span>= ${formatNum(minVentaARS * (1 - feeMult) / bid, 4)} USD</span>
                        </div>
                        {hasCompra && <div style={{ height: 1, background: "#1e1e1e", margin: "6px 0" }} />}
                      </>
                    )}
                    {hasCompra && (
                      <>
                        <div style={{ color: "#4ade80", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>Compra → target {formatNum(tCompraUSD, 4)} USD</div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Precio exacto calculado</span>
                          <span style={{ color: "#666" }}>${formatNum(maxCompraARSRaw)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Ajustado tick BYMA (↓$0.25)</span>
                          <span style={{ color: "#aaa" }}>${formatNum(maxCompraARS)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>+ Fees ({formatNum(totalFeePct, 2)}%)</span>
                          <span style={{ color: "#4ade8066" }}>+${formatNum(maxCompraARS * feeMult)} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Costo ARS</span>
                          <span style={{ color: "#888" }}>${formatNum(maxCompraARS * (1 + feeMult))} ARS</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#aaa", fontWeight: 600 }}>
                          <span>÷ FX Ask {formatNum(ask, 2)}</span>
                          <span>= ${formatNum(maxCompraARS * (1 + feeMult) / ask, 4)} USD</span>
                        </div>
                      </>
                    )}
                  </div>
                </details>
              )}
            </div>
          </>
        )}

        {!hasVenta && !hasCompra && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#2a2a2a", fontSize: 12 }}>
            {modo === "ars" ? "Ingresá precio de venta y/o compra en ARS" : "Ingresá el precio target en USD"}
          </div>
        )}
      </div>
    </div>
  );
}
