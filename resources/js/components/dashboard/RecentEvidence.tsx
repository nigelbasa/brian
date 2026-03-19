import { Link } from '@inertiajs/react';
import { FileBox, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import evidence from '@/routes/evidence';

interface EvidenceItem {
    id: number;
    evidence_number: string;
    title: string;
    category_label: string;
    status: 'registered' | 'pending_blockchain' | 'failed';
    is_on_chain: boolean;
    blockchain_tx_hash: string | null;
    uploader: string;
    files_count: number;
    created_at: string;
}

interface Props {
    items: EvidenceItem[];
}

const statusConfig = {
    registered: {
        icon: CheckCircle2,
        label: 'Registered',
        className:
            'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
    },
    pending_blockchain: {
        icon: Clock,
        label: 'Pending',
        className:
            'border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
    },
    failed: {
        icon: AlertTriangle,
        label: 'Failed',
        className:
            'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    },
};

const timeAgo = (dateString: string): string => {
    const diff = Date.now() - new Date(dateString).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return `${mins}m ago`;
};

export function RecentEvidence({ items }: Props) {
    return (
        <div className="card-elevated animate-fade-up rounded-xl border border-border">
            <div className="flex items-center justify-between border-b border-border p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <FileBox className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">
                            Recent Evidence
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Latest uploads and verifications
                        </p>
                    </div>
                </div>
                <Link
                    href="/evidence-vault"
                    className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
                >
                    View All →
                </Link>
            </div>

            <div className="divide-y divide-border">
                {items.length === 0 && (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                        No evidence records yet.
                    </div>
                )}
                {items.map((ev) => {
                    const status =
                        statusConfig[ev.status] ??
                        statusConfig.pending_blockchain;
                    const StatusIcon = status.icon;

                    return (
                        <Link
                            key={ev.id}
                            href={evidence.show(ev.id)}
                            className="block p-4 transition-colors hover:bg-muted/30"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center gap-2">
                                        <span className="font-mono text-xs text-muted-foreground">
                                            {ev.evidence_number}
                                        </span>
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                                                status.className,
                                            )}
                                        >
                                            <StatusIcon className="h-3 w-3" />
                                            {status.label}
                                        </span>
                                    </div>
                                    <p className="truncate font-medium text-foreground">
                                        {ev.title}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {ev.category_label} · {ev.files_count}{' '}
                                        file{ev.files_count !== 1 ? 's' : ''} ·
                                        by {ev.uploader}
                                    </p>
                                    {ev.blockchain_tx_hash && (
                                        <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">
                                            {ev.blockchain_tx_hash}
                                        </p>
                                    )}
                                </div>
                                <span className="text-xs whitespace-nowrap text-muted-foreground">
                                    {timeAgo(ev.created_at)}
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
