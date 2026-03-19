import { Blocks, ArrowUpRight } from 'lucide-react';

interface ActivityItem {
    evidence_number: string;
    title: string;
    blockchain_tx_hash: string;
    blockchain_registered_at: string;
}

interface Props {
    items: ActivityItem[];
}

const timeAgo = (dateString: string): string => {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return `${mins}m ago`;
};

export function BlockchainActivity({ items }: Props) {
    return (
        <div className="card-elevated animate-fade-up rounded-xl border border-border">
            <div className="flex items-center justify-between border-b border-border p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Blocks className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">
                            Blockchain Activity
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Recent transactions on the ledger
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                    <span className="text-xs font-medium text-primary">
                        Live
                    </span>
                </div>
            </div>

            <div className="space-y-3 p-4">
                {items.length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                        No blockchain transactions yet.
                    </p>
                )}
                {items.map((tx) => (
                    <div
                        key={tx.blockchain_tx_hash}
                        className="flex items-center gap-3 rounded-lg bg-muted/30 p-3 transition-colors hover:bg-muted/50"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <ArrowUpRight className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">
                                {tx.title}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                                {tx.blockchain_tx_hash.slice(0, 18)}...
                            </p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                            <p className="font-mono text-xs text-muted-foreground">
                                {tx.evidence_number}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {timeAgo(tx.blockchain_registered_at)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
