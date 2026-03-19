import { Shield, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Stats {
    total_evidence: number;
    verified_evidence: number;
    pending_evidence: number;
    failed_evidence: number;
    verification_rate: number;
    total_transactions: number;
}

interface Props {
    stats: Stats;
}

export function SecurityOverview({ stats }: Props) {
    const allGood = stats.pending_evidence === 0 && stats.failed_evidence === 0;

    const metrics = [
        {
            label: 'Evidence Integrity',
            value: stats.verification_rate,
            status:
                stats.verification_rate >= 95
                    ? 'excellent'
                    : stats.verification_rate >= 80
                      ? 'warning'
                      : 'critical',
            isCount: false,
        },
        {
            label: 'Blockchain Sync',
            value:
                stats.total_evidence > 0
                    ? Math.round(
                          (stats.total_transactions / stats.total_evidence) *
                              100,
                      )
                    : 100,
            status: 'excellent' as const,
            isCount: false,
        },
        {
            label: 'Pending Registration',
            value: stats.pending_evidence,
            status:
                stats.pending_evidence === 0
                    ? 'excellent'
                    : ('warning' as const),
            isCount: true,
        },
        {
            label: 'Failed Registrations',
            value: stats.failed_evidence,
            status:
                stats.failed_evidence === 0
                    ? 'excellent'
                    : ('critical' as const),
            isCount: true,
        },
    ];

    const statusConfig = {
        excellent: { color: 'bg-primary', icon: CheckCircle2 },
        warning: { color: 'bg-yellow-500', icon: AlertTriangle },
        critical: { color: 'bg-red-500', icon: XCircle },
    };

    return (
        <div className="card-elevated animate-fade-up rounded-xl border border-border">
            <div className="flex items-center justify-between border-b border-border p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-foreground">
                            Security Overview
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            System health & compliance
                        </p>
                    </div>
                </div>
                <span
                    className={cn(
                        'rounded-lg border px-2 py-1 text-xs font-medium',
                        allGood
                            ? 'border-primary/20 bg-primary/10 text-primary'
                            : 'border-yellow-500/20 bg-yellow-500/10 text-yellow-600',
                    )}
                >
                    {allGood ? 'All Systems Nominal' : 'Needs Attention'}
                </span>
            </div>

            <div className="space-y-4 p-5">
                {metrics.map((metric) => {
                    const config =
                        statusConfig[
                            metric.status as keyof typeof statusConfig
                        ];

                    return (
                        <div key={metric.label} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">
                                    {metric.label}
                                </span>
                                <span
                                    className={cn(
                                        'text-sm font-semibold',
                                        metric.status === 'excellent' &&
                                            'text-primary',
                                        metric.status === 'warning' &&
                                            'text-yellow-600 dark:text-yellow-400',
                                        metric.status === 'critical' &&
                                            'text-red-600 dark:text-red-400',
                                    )}
                                >
                                    {metric.isCount
                                        ? metric.value
                                        : `${metric.value}%`}
                                </span>
                            </div>
                            {!metric.isCount && (
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className={cn(
                                            'h-full rounded-full transition-all duration-500',
                                            config.color,
                                        )}
                                        style={{
                                            width: `${Math.min(metric.value, 100)}%`,
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
