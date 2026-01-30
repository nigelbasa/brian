import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    FileText,
    Search,
    ArrowRight,
    User,
    Building,
    Clock,
    CheckCircle2,
    MapPin,
    FileBox,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/blockchain',
    },
];

const evidenceItem = {
    id: 'EVD-2024-0892',
    name: 'Financial_Records_Q4.pdf',
    type: 'Document',
    caseNumber: 'CASE-2024-0123',
    status: 'In Legal Review',
    currentHolder: 'Legal Department',
    collectionDate: '2024-01-10',
    hash: '0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
};

const custodyChain = [
    {
        id: 1,
        action: 'Evidence Collected',
        from: null,
        to: 'Det. John Smith',
        toRole: 'Collecting Officer',
        toDept: 'Field Operations',
        location: '123 Main St, Crime Scene',
        timestamp: '2024-01-10 09:15:00',
        notes: "Evidence collected from suspect's office during search warrant execution",
        verified: true,
    },
    {
        id: 2,
        action: 'Transferred to Lab',
        from: 'Det. John Smith',
        to: 'Analyst Mary Jones',
        toRole: 'Forensic Analyst',
        toDept: 'Digital Forensics Lab',
        location: 'NDFA Headquarters, Lab 3',
        timestamp: '2024-01-10 14:32:00',
        notes: 'Transferred for initial analysis and hash verification',
        verified: true,
    },
    {
        id: 3,
        action: 'Analysis Complete',
        from: 'Analyst Mary Jones',
        to: 'Evidence Vault',
        toRole: 'Secure Storage',
        toDept: 'Evidence Management',
        location: 'NDFA Secure Vault, Locker 247',
        timestamp: '2024-01-12 16:45:00',
        notes: 'Analysis complete. Evidence secured pending legal review.',
        verified: true,
    },
    {
        id: 4,
        action: 'Released for Review',
        from: 'Evidence Vault',
        to: 'Sarah Williams',
        toRole: 'Legal Counsel',
        toDept: 'Legal Department',
        location: 'NDFA Legal Office',
        timestamp: '2024-01-15 10:00:00',
        notes: 'Released to legal team for case preparation',
        verified: true,
    },
];

export default function ChainOfCustody() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-evidence/10 border-evidence/20 flex h-12 w-12 items-center justify-center rounded-xl border">
                                <FileText className="text-evidence h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    Chain of Custody
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Track evidence handling from collection to
                                    disposition
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="card-elevated rounded-xl border border-border p-4">
                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Enter Evidence ID to view chain of custody..."
                                    className="bg-muted/50 pl-9 font-mono"
                                    defaultValue="EVD-2024-0892"
                                />
                            </div>
                            <Button className="bg-primary text-primary-foreground">
                                Search
                            </Button>
                        </div>
                    </div>

                    {/* Evidence Summary */}
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-4">
                                <div className="bg-evidence/10 border-evidence/20 flex h-16 w-16 items-center justify-center rounded-xl border">
                                    <FileBox className="text-evidence h-8 w-8" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-lg font-bold text-foreground">
                                            {evidenceItem.id}
                                        </span>
                                        <span className="rounded-lg border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                            {evidenceItem.status}
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-foreground">
                                        {evidenceItem.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {evidenceItem.type} • Case:{' '}
                                        {evidenceItem.caseNumber}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                    Current Holder
                                </p>
                                <p className="font-medium text-foreground">
                                    {evidenceItem.currentHolder}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Collected: {evidenceItem.collectionDate}
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 border-t border-border pt-4">
                            <p className="text-xs text-muted-foreground">
                                Blockchain Hash
                            </p>
                            <p className="hash-display mt-1">
                                {evidenceItem.hash}
                            </p>
                        </div>
                    </div>

                    {/* Chain of Custody Timeline */}
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <h2 className="mb-6 flex items-center gap-2 font-semibold text-foreground">
                            <FileText className="text-evidence h-5 w-5" />
                            Custody Timeline
                        </h2>

                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute top-8 bottom-8 left-[27px] w-0.5 bg-border" />

                            <div className="space-y-0">
                                {custodyChain.map((event, index) => (
                                    <div
                                        key={event.id}
                                        className="relative flex gap-6 pb-8 last:pb-0"
                                    >
                                        {/* Timeline dot */}
                                        <div
                                            className={cn(
                                                'z-10 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full',
                                                event.verified
                                                    ? 'border-2 border-primary bg-primary/10'
                                                    : 'border-2 border-border bg-muted',
                                            )}
                                        >
                                            {event.verified ? (
                                                <CheckCircle2 className="h-6 w-6 text-primary" />
                                            ) : (
                                                <Clock className="h-6 w-6 text-muted-foreground" />
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 pt-2">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h3 className="font-semibold text-foreground">
                                                        {event.action}
                                                    </h3>
                                                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                                                        <Clock className="h-4 w-4" />
                                                        {event.timestamp}
                                                    </p>
                                                </div>
                                                {event.verified && (
                                                    <span className="flex items-center gap-1 rounded-lg border border-primary/20 bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Verified on Blockchain
                                                    </span>
                                                )}
                                            </div>

                                            {/* Transfer Info */}
                                            <div className="mt-4 rounded-lg bg-muted/30 p-4">
                                                <div className="flex items-center gap-4">
                                                    {event.from && (
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                                                                <User className="h-5 w-5 text-muted-foreground" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-foreground">
                                                                    {event.from}
                                                                </p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    Released by
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {event.from && (
                                                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                                                    )}

                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                                            <User className="h-5 w-5 text-primary" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-foreground">
                                                                {event.to}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {event.toRole}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-3 grid grid-cols-1 gap-3 border-t border-border pt-3 md:grid-cols-2">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Building className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-muted-foreground">
                                                            Department:
                                                        </span>
                                                        <span className="text-foreground">
                                                            {event.toDept}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                                        <span className="text-muted-foreground">
                                                            Location:
                                                        </span>
                                                        <span className="text-foreground">
                                                            {event.location}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p className="mt-3 text-sm text-muted-foreground">
                                                    {event.notes}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4">
                        <Button variant="outline">Download Report</Button>
                        <Button className="bg-primary text-primary-foreground">
                            Transfer Custody
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
