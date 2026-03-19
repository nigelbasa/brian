import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { BlockchainActivity } from '@/components/dashboard/BlockchainActivity';
import { AuditTimeline } from '@/components/dashboard/AuditTimeline';
import { SecurityOverview } from '@/components/dashboard/SecurityOverview';
import { FileBox, Blocks, Shield, Users } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';
import { RecentEvidence } from '@/components/dashboard/RecentEvidence';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

interface Stats {
    total_evidence: number;
    verified_evidence: number;
    pending_evidence: number;
    failed_evidence: number;
    total_transactions: number;
    verification_rate: number;
    total_users: number;
    online_users: number;
    evidence_change: number;
}

interface Props {
    stats: Stats;
    recent_evidence: any[];
    blockchain_activity: any[];
    audit_timeline: any[];
    category_breakdown: any[];
}

export default function Dashboard({
    stats,
    recent_evidence,
    blockchain_activity,
    audit_timeline,
}: Props) {
    const statsCards = [
        {
            title: 'Total Evidence',
            value: stats.total_evidence.toLocaleString(),
            change:
                stats.evidence_change !== 0
                    ? `${stats.evidence_change > 0 ? '+' : ''}${stats.evidence_change}% from last month`
                    : 'No change from last month',
            changeType: (stats.evidence_change > 0
                ? 'positive'
                : stats.evidence_change < 0
                  ? 'negative'
                  : 'neutral') as const,
            icon: FileBox,
            iconColor: 'text-primary',
        },
        {
            title: 'Blockchain Transactions',
            value: stats.total_transactions.toLocaleString(),
            change: `${stats.verified_evidence} evidence on-chain`,
            changeType: 'positive' as const,
            icon: Blocks,
            iconColor: 'text-primary',
        },
        {
            title: 'Verified Items',
            value: stats.verified_evidence.toLocaleString(),
            change: `${stats.verification_rate}% verification rate`,
            changeType:
                stats.verification_rate >= 90
                    ? ('positive' as const)
                    : ('negative' as const),
            icon: Shield,
            iconColor: 'text-primary',
        },
        {
            title: 'Total Users',
            value: stats.total_users.toLocaleString(),
            change: `${stats.online_users} online now`,
            changeType: 'neutral' as const,
            icon: Users,
            iconColor: 'text-primary',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">
                                Dashboard
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Blockchain-Based Evidence Protection System ·
                                NDFA
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Total on-chain:</span>
                            <span className="font-mono text-foreground">
                                {stats.total_transactions} tx
                            </span>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {statsCards.map((stat, index) => (
                            <div
                                key={stat.title}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <StatsCard {...stat} />
                            </div>
                        ))}
                    </div>

                    {/* Main Grid */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <RecentEvidence items={recent_evidence} />
                        </div>
                        <div>
                            <SecurityOverview stats={stats} />
                        </div>
                    </div>

                    {/* Bottom Grid */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <BlockchainActivity items={blockchain_activity} />
                        <AuditTimeline items={audit_timeline} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
