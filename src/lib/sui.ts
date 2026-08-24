export const SUI_TESTNET_RPC = "https://fullnode.testnet.sui.io:443";

type RpcResponse<T> = { result?: T; error?: { message: string; code: number } };

async function rpcCall<T>(method: string, params: unknown[] = []): Promise<T> {
  const res = await fetch(SUI_TESTNET_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) {
    throw new Error(`RPC HTTP ${res.status}: ${res.statusText}`);
  }
  const json = (await res.json()) as RpcResponse<T>;
  if (json.error) {
    throw new Error(json.error.message);
  }
  if (json.result === undefined) {
    throw new Error("Empty RPC result");
  }
  return json.result;
}

export type SystemStateSummary = {
  epoch: string;
  epochDurationMs: string;
  epochStartTimestampMs: string;
  safeMode: boolean;
  safeModeCount: string;
  systemStateVersion: string;
  referenceGasPrice: string;
  maxValidatorChangeCount: string;
  totalStake: string;
  activeValidatorsLength: string;
  pendingActiveValidatorsId: string;
  pendingActiveValidatorsSize: string;
  pendingRemovals: string;
  stakingPoolMappingsLength: string;
  stakingPoolMappingsId: string;
  inactivePoolsId: string;
  inactivePoolsSize: string;
  validatorCandidates: string;
  atRiskValidatorsLength: string;
  atRiskValidatorsId: string;
  atRiskValidatorsSize: string;
  validatorReportRecordsLength: string;
  validatorReportRecordsId: string;
  validatorReportRecordsSize: string;
  iotaTotalSupply: string;
  iotaTreasuryCapId: string;
  storageFundTotalObjectStorageRebates: string;
  storageFundNonRefundableBalance: string;
  storageFundTotalBalance: string;
  burntSupply: string;
};

export type EpochInfo = {
  epoch: string;
  epochStartTimestampMs: string;
  epochDurationMs: string;
  referenceGasPrice: string;
};

export type GasPriceData = {
  referenceGasPrice: string;
  systemState: SystemStateSummary;
  epochInfo: EpochInfo;
};

const MIST_PER_SUI = 1_000_000_000n;

export function formatMIST(mist: string | bigint): string {
  const value = BigInt(mist);
  const whole = value / MIST_PER_SUI;
  const fraction = value % MIST_PER_SUI;
  const fracStr = fraction.toString().padStart(9, "0").replace(/0+$/, "");
  return fracStr.length > 0 ? `${whole.toString()}.${fracStr}` : whole.toString();
}

export function formatNumber(value: string | number): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return String(value);
  return num.toLocaleString("en-US");
}

export function formatTimestamp(ms: string | number): string {
  const n = typeof ms === "string" ? Number(ms) : ms;
  if (!Number.isFinite(n)) return String(ms);
  return new Date(n).toISOString().replace("T", " ").replace(/\.\d+Z$/, " UTC");
}

export function formatDuration(ms: string | number): string {
  const totalSec = Math.floor(Number(ms) / 1000);
  if (!Number.isFinite(totalSec)) return String(ms);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(" ");
}

export async function fetchGasPrice(): Promise<GasPriceData> {
  const [referenceGasPrice, systemState] = await Promise.all([
    rpcCall<string>("suix_getReferenceGasPrice"),
    rpcCall<SystemStateSummary>("suix_getLatestSuiSystemState"),
  ]);
  const epochInfo: EpochInfo = {
    epoch: systemState.epoch,
    epochStartTimestampMs: systemState.epochStartTimestampMs,
    epochDurationMs: systemState.epochDurationMs,
    referenceGasPrice: systemState.referenceGasPrice,
  };
  return { referenceGasPrice, systemState, epochInfo };
}