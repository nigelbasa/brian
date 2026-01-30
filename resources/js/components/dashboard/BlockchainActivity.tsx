import { Blocks, ArrowUpRight, ArrowDownRight, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const transactions = [
  {
    id: "TX-8923847",
    type: "upload",
    description: "Evidence uploaded to blockchain",
    blockNumber: 18234567,
    timestamp: "12:45 PM",
    gas: "0.0023 ETH",
  },
  {
    id: "TX-8923846",
    type: "verify",
    description: "Evidence hash verified",
    blockNumber: 18234566,
    timestamp: "12:32 PM",
    gas: "0.0012 ETH",
  },
  {
    id: "TX-8923845",
    type: "transfer",
    description: "Custody transferred to Legal Dept",
    blockNumber: 18234565,
    timestamp: "11:58 AM",
    gas: "0.0018 ETH",
  },
  {
    id: "TX-8923844",
    type: "upload",
    description: "Evidence uploaded to blockchain",
    blockNumber: 18234564,
    timestamp: "11:23 AM",
    gas: "0.0023 ETH",
  },
];

const typeConfig = {
  upload: { icon: ArrowUpRight, color: "text-primary" },
  verify: { icon: RefreshCw, color: "text-accent" },
  transfer: { icon: ArrowDownRight, color: "text-audit" },
};

export function BlockchainActivity() {
  return (
    <div className="card-elevated rounded-xl border border-border animate-fade-up">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center blockchain-glow">
            <Blocks className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Blockchain Activity</h3>
            <p className="text-xs text-muted-foreground">Recent transactions on the ledger</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs text-primary font-medium">Live</span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {transactions.map((tx) => {
          const config = typeConfig[tx.type as keyof typeof typeConfig];
          const Icon = config.icon;

          return (
            <div
              key={tx.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center bg-muted",
                config.color
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {tx.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  Block #{tx.blockNumber.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono text-muted-foreground">{tx.id}</p>
                <p className="text-xs text-muted-foreground">{tx.timestamp}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
