import { Head } from '@inertiajs/react';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { RecentEvidence } from '@/components/dashboard/RecentEvidence';
import { BlockchainActivity } from '@/components/dashboard/BlockchainActivity';
import { AuditTimeline } from '@/components/dashboard/AuditTimeline';
import { SecurityOverview } from '@/components/dashboard/SecurityOverview';
import { FileBox, Blocks, Shield, Users } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

const stats = [
    {
        title: 'Total Evidence',
        value: '2,847',
        change: '+12.5% from last month',
        changeType: 'positive' as const,
        icon: FileBox,
        iconColor: 'text-evidence',
    },
    {
        title: 'Blockchain Transactions',
        value: '18,234',
        change: '+8.2% from last month',
        changeType: 'positive' as const,
        icon: Blocks,
        iconColor: 'text-primary',
    },
    {
        title: 'Verified Items',
        value: '2,691',
        change: '94.5% verification rate',
        changeType: 'positive' as const,
        icon: Shield,
        iconColor: 'text-verified',
    },
    {
        title: 'Active Users',
        value: '156',
        change: '23 online now',
        changeType: 'neutral' as const,
        icon: Users,
        iconColor: 'text-accent',
    },
];

export default function Dashboard() {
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
                                Blockchain-Based Evidence Protection System •
                                NDFA
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Last sync:</span>
                            <span className="font-mono text-foreground">
                                Block #18,234,567
                            </span>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat, index) => (
                            <div
                                key={stat.title}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <StatsCard {...stat} />
                            </div>
                        ))}
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Recent Evidence - Takes 2 columns */}
                        <div className="lg:col-span-2">
                            <RecentEvidence />
                        </div>

                        {/* Security Overview */}
                        <div>
                            <SecurityOverview />
                        </div>
                    </div>

                    {/* Bottom Grid */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <BlockchainActivity />
                        <AuditTimeline />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
