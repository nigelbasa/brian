import {
    History,
    FileUp,
    CheckCircle2,
    Clock,
    AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuditItem {
    id: number;
    evidence_number: string;
    title: string;
    action: string;
    user: string;
    status: 'registered' | 'pending_blockchain' | 'failed';
    created_at: string;
}

interface Props {
    items: AuditItem[];
}

const statusColor = {
    registered: 'text-green-600 dark:text-green-400',
    pending_blockchain: 'text-yellow-600 dark:text-yellow-400',
    failed: 'text-red-600 dark:text-red-400',
};

const statusIcon = {
    registered: CheckCircle2,
    pending_blockchain: Clock,
    failed: AlertTriangle,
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

export function AuditTimeline({ items }: Props) {
    return (
        <div className="card-elevated animate-fade-up rounded-xl border border-border">
            <div className="flex items-center justify-between border-b border-border p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <History className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">
                            Audit Timeline
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Complete activity trail
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-4">
                {items.length === 0 && (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                        No activity yet.
                    </p>
                )}
                <div className="relative">
                    <div className="absolute top-2 bottom-2 left-4 w-px bg-border" />
                    <div className="space-y-4">
                        {items.map((item) => {
                            const Icon = statusIcon[item.status] ?? FileUp;
                            const color =
                                statusColor[item.status] ??
                                'text-muted-foreground';

                            return (
                                <div
                                    key={item.id}
                                    className="relative flex items-start gap-4"
                                >
                                    <div
                                        className={cn(
                                            'z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-muted',
                                            color,
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0 flex-1 pt-1">
                                        <p className="text-sm font-medium text-foreground">
                                            {item.action}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            by{' '}
                                            <span className="text-foreground">
                                                {item.user}
                                            </span>
                                        </p>
                                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                            {item.evidence_number}
                                        </p>
                                    </div>
                                    <span className="pt-1 text-xs whitespace-nowrap text-muted-foreground">
                                        {timeAgo(item.created_at)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
