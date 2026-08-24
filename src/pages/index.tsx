import { useCallback, useEffect, useState } from "react";
import {
  fetchGasPrice,
  formatDuration,
  formatMIST,
  formatNumber,
  formatTimestamp,
  GasPriceData,
  SUI_TESTNET_RPC,
} from "../lib/sui";

type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ok"; data: GasPriceData; fetchedAt: number }
  | { kind: "err"; message: string };

export default function Home() {
  const [state, setState] = useState<LoadState>({ kind: "idle" });
  const [now, setNow] = useState<number>(Date.now());

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const data = await fetchGasPrice();
      setState({ kind: "ok", data, fetchedAt: Date.now() });
      setNow(Date.now());
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setState({ kind: "err", message });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (state.kind !== "ok") return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [state.kind]);

  const elapsedMs = state.kind === "ok" ? Math.max(0, now - state.fetchedAt) : 0;

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">S</div>
          <div>
            <h1>Sui Gas Price</h1>
            <div className="subtitle">Live testnet reference gas price and epoch telemetry</div>
          </div>
        </div>
        <div className="actions">
          <button className="primary" onClick={load} disabled={state.kind === "loading"}>
            {state.kind === "loading" ? "Refreshing…" : "Refresh"}
          </button>
          <a className="subtitle" href={SUI_TESTNET_RPC} target="_blank" rel="noopener noreferrer">
            {SUI_TESTNET_RPC}
          </a>
        </div>
      </header>

      {state.kind === "err" && (
        <div className="alert error">
          Failed to fetch Sui testnet data: <strong>{state.message}</strong>
        </div>
      )}

      <section className="hero-card">
        <div className="label">Reference Gas Price</div>
        {state.kind === "ok" ? (
          <>
            <div className="value">{formatNumber(state.data.referenceGasPrice)}</div>
            <div className="unit">MIST per gas unit</div>
          </>
        ) : (
          <div className="value">
            <span className="skeleton">000000000</span>
          </div>
        )}
        {state.kind === "ok" && (
          <div className="unit" style={{ marginTop: 10 }}>
            ≈ {formatMIST(state.data.referenceGasPrice)} SUI / gas unit · refreshed {elapsedMs}s ago
          </div>
        )}
      </section>

      <section className="grid">
        <StatCard
          label="Current Epoch"
          value={state.kind === "ok" ? formatNumber(state.data.systemState.epoch) : null}
        />
        <StatCard
          label="Epoch Started"
          value={state.kind === "ok" ? formatTimestamp(state.data.systemState.epochStartTimestampMs) : null}
          small
        />
        <StatCard
          label="Epoch Duration"
          value={state.kind === "ok" ? formatDuration(state.data.systemState.epochDurationMs) : null}
        />
        <StatCard
          label="Safe Mode"
          value={state.kind === "ok" ? (state.data.systemState.safeMode ? "ON" : "OFF") : null}
          badge={state.kind === "ok" ? (state.data.systemState.safeMode ? "warn" : "ok") : undefined}
        />
      </section>

      <div className="section-title">System State Summary</div>
      {state.kind === "ok" ? (
        <SystemStateTable data={state.data} />
      ) : state.kind === "loading" ? (
        <div className="detail-table">
          {Array.from({ length: 8 }).map((_, i) => (
            <div className="detail-row" key={i}>
              <div className="k">
                <span className="skeleton">loading</span>
              </div>
              <div className="v">
                <span className="skeleton">0000000000</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert info">Press Refresh to load system state from {SUI_TESTNET_RPC}.</div>
      )}

      <div className="footer">
        Data fetched directly from Sui testnet JSON-RPC. No wallet required.
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  badge,
  small,
}: {
  label: string;
  value: string | null;
  badge?: "ok" | "warn";
  small?: boolean;
}) {
  return (
    <div className="card">
      <div className="label">{label}</div>
      {value === null ? (
        <div className="value">
          <span className="skeleton">00000</span>
        </div>
      ) : badge ? (
        <div className="value">
          <span className={`badge ${badge}`}>{value}</span>
        </div>
      ) : (
        <div className="value" style={small ? { fontSize: 16 } : undefined}>
          {value}
        </div>
      )}
    </div>
  );
}

function SystemStateTable({ data }: { data: GasPriceData }) {
  const sys = data.systemState;
  const rows: Array<[string, string]> = [
    ["Epoch", formatNumber(sys.epoch)],
    ["Epoch Start (UTC)", formatTimestamp(sys.epochStartTimestampMs)],
    ["Epoch Duration", formatDuration(sys.epochDurationMs)],
    ["Reference Gas Price (MIST)", formatNumber(sys.referenceGasPrice)],
    ["Reference Gas Price (SUI)", formatMIST(sys.referenceGasPrice)],
    ["System State Version", formatNumber(sys.systemStateVersion)],
    ["Safe Mode", sys.safeMode ? "ON" : "OFF"],
    ["Safe Mode Count", formatNumber(sys.safeModeCount)],
    ["Total Stake (MIST)", formatNumber(sys.totalStake)],
    ["Total Stake (SUI)", formatMIST(sys.totalStake)],
    ["Active Validators", formatNumber(sys.activeValidatorsLength)],
    ["Max Validator Change Count", formatNumber(sys.maxValidatorChangeCount)],
    ["Pending Active Validators", `${formatNumber(sys.pendingActiveValidatorsSize)} (id ${shortId(sys.pendingActiveValidatorsId)})`],
    ["Pending Removals", formatNumber(sys.pendingRemovals)],
    ["Staking Pool Mappings", formatNumber(sys.stakingPoolMappingsLength)],
    ["Inactive Pools", formatNumber(sys.inactivePoolsSize)],
    ["Validator Candidates", formatNumber(sys.validatorCandidates)],
    ["At-Risk Validators", formatNumber(sys.atRiskValidatorsLength)],
    ["Validator Report Records", formatNumber(sys.validatorReportRecordsSize)],
    ["IOTA Total Supply (MIST)", formatNumber(sys.iotaTotalSupply)],
    ["IOTA Total Supply (SUI)", formatMIST(sys.iotaTotalSupply)],
    ["Storage Fund Total", formatMIST(sys.storageFundTotalBalance)],
    ["Storage Fund Non-Refundable", formatMIST(sys.storageFundNonRefundableBalance)],
    ["Storage Fund Rebates", formatMIST(sys.storageFundTotalObjectStorageRebates)],
    ["Burnt Supply", formatMIST(sys.burntSupply)],
    ["IOTA Treasury Cap", shortId(sys.iotaTreasuryCapId)],
  ];
  return (
    <div className="detail-table">
      {rows.map(([k, v]) => (
        <div className="detail-row" key={k}>
          <div className="k">{k}</div>
          <div className="v">{v}</div>
        </div>
      ))}
    </div>
  );
}

function shortId(id: string): string {
  if (!id || id === "0x0" || id === "0x1") return id || "—";
  if (id.length <= 14) return id;
  return `${id.slice(0, 10)}…${id.slice(-6)}`;
}