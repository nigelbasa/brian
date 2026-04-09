import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    FileText,
    Video,
    Image,
    HardDrive,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Copy,
    Shield,
    Blocks,
    User,
    Calendar,
    Hash,
    FileBox,
    Activity,
    MapPin,
    Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { toast } from 'sonner';

// ── Types ─────────────────────────────────────────────────────────────────────

interface FileRecord {
    original_name: string;
    stored_path: string;
    mime_type: string;
    size: number;
    sha256_hash: string;
}

interface Metadata {
    device_info: string;
    hash_algorithm: string;
    notes: string;
}

interface Uploader {
    id: number;
    name: string;
    email: string;
}

interface Evidence {
    id: number;
    case_number: string;
    evidence_number: string;
    title: string;
    description: string;
    category: string;
    category_label: string; // from EvidenceVaultResource accessor
    collected_date: string;
    collected_location: string;
    collected_by: string;
    files: FileRecord[];
    metadata: Metadata;
    primary_hash: string | null; // from EvidenceVaultResource accessor
    is_on_chain: boolean; // from EvidenceVaultResource accessor
    uploaded_by: number;
    uploader?: Uploader;
    status: 'pending_blockchain' | 'registered' | 'failed';
    blockchain_tx_hash: string | null;
    blockchain_registered_at: string | null;
    created_at: string;
    updated_at: string;
}

interface Props {
    evidence: Evidence;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const categoryIcons: Record<string, typeof FileText> = {
    digital_image: Image,
    video: Video,
    document: FileText,
    audio: FileText,
    disk_image: HardDrive,
    mobile_data: FileText,
    network_capture: FileText,
    other: FileText,
};

const statusConfig = {
    registered: {
        icon: CheckCircle2,
        label: 'Registered on Blockchain',
        className:
            'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
    },
    pending_blockchain: {
        icon: Clock,
        label: 'Pending Blockchain',
        className:
            'border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
    },
    failed: {
        icon: AlertTriangle,
        label: 'Registration Failed',
        className:
            'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    },
};

const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
};

const formatDate = (dateString: string): string =>
    new Date(dateString).toLocaleString();

// ── Component ─────────────────────────────────────────────────────────────────

export default function EvidenceShow({ evidence }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Evidence Vault', href: '/evidence-vault' },
        { title: evidence.evidence_number, href: '#' },
    ];

    const CategoryIcon = categoryIcons[evidence.category] ?? FileText;
    const status =
        statusConfig[evidence.status] ?? statusConfig.pending_blockchain;
    const StatusIcon = status.icon;

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Evidence ${evidence.evidence_number}`} />

            <div className="space-y-6 p-4">
                {/* ── Header ── */}
                <div className="flex items-center gap-4">
                    <Link href="/evidence-vault">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-lg border border-border"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-foreground">
                                {evidence.evidence_number}
                            </h1>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${status.className}`}
                            >
                                <StatusIcon className="h-3.5 w-3.5" />
                                {status.label}
                            </span>
                        </div>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {evidence.title} · Case {evidence.case_number}
                        </p>
                    </div>
                </div>

                {/* ── Main Grid ── */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* ── Left ── */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* File list */}
                        <div className="card-elevated rounded-xl border border-border p-6">
                            <h3 className="mb-4 text-sm font-semibold text-foreground">
                                Files ({evidence.files.length})
                            </h3>
                            <div className="space-y-3">
                                {evidence.files.map((file, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/30 p-3"
                                    >
                                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                            <CategoryIcon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {file.original_name}
                                                </p>
                                                <a
                                                    href={`/evidence-vault/${evidence.id}/download/${index}`}
                                                    className="flex flex-shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                                >
                                                    <Download className="h-3 w-3" />
                                                    Download
                                                </a>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {formatBytes(file.size)} ·{' '}
                                                {file.mime_type}
                                            </p>
                                            <div className="mt-2 flex items-center gap-2">
                                                <Hash className="h-3 w-3 flex-shrink-0 text-primary" />
                                                <code className="font-mono text-[10px] break-all text-muted-foreground">
                                                    {file.sha256_hash}
                                                </code>
                                                <button
                                                    onClick={() =>
                                                        copyToClipboard(
                                                            file.sha256_hash,
                                                            'Hash',
                                                        )
                                                    }
                                                    className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                                                >
                                                    <Copy className="h-3 w-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tabs */}
                        <Tabs defaultValue="details" className="w-full">
                            <TabsList className="border border-border bg-muted/50">
                                <TabsTrigger value="details">
                                    Details
                                </TabsTrigger>
                                <TabsTrigger value="blockchain">
                                    Blockchain
                                </TabsTrigger>
                                {evidence.metadata?.notes && (
                                    <TabsTrigger value="notes">
                                        Notes
                                    </TabsTrigger>
                                )}
                            </TabsList>

                            {/* Details tab */}
                            <TabsContent value="details" className="mt-4">
                                <div className="card-elevated space-y-5 rounded-xl border border-border p-6">
                                    {evidence.description && (
                                        <div>
                                            <h3 className="mb-2 text-sm font-semibold text-foreground">
                                                Description
                                            </h3>
                                            <p className="text-sm leading-relaxed text-muted-foreground">
                                                {evidence.description}
                                            </p>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-2 gap-4">
                                        {[
                                            {
                                                label: 'Case Number',
                                                value: evidence.case_number,
                                                icon: FileBox,
                                            },
                                            {
                                                label: 'Category',
                                                value: evidence.category_label,
                                                icon: Shield,
                                            },
                                            {
                                                label: 'Collected By',
                                                value: evidence.collected_by,
                                                icon: User,
                                            },
                                            {
                                                label: 'Collected On',
                                                value: formatDate(
                                                    evidence.collected_date,
                                                ),
                                                icon: Calendar,
                                            },
                                            {
                                                label: 'Location',
                                                value: evidence.collected_location,
                                                icon: MapPin,
                                            },
                                            {
                                                label: 'Uploaded By',
                                                value:
                                                    evidence.uploader?.name ??
                                                    `User #${evidence.uploaded_by}`,
                                                icon: User,
                                            },
                                        ].map((field) => (
                                            <div
                                                key={field.label}
                                                className="rounded-lg border border-border/50 bg-muted/30 p-3"
                                            >
                                                <div className="mb-1 flex items-center gap-2">
                                                    <field.icon className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-xs text-muted-foreground">
                                                        {field.label}
                                                    </span>
                                                </div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {field.value}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                    {evidence.metadata?.device_info && (
                                        <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                                            <p className="mb-1 text-xs text-muted-foreground">
                                                Device Information
                                            </p>
                                            <p className="text-sm font-medium text-foreground">
                                                {evidence.metadata.device_info}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Blockchain tab */}
                            <TabsContent value="blockchain" className="mt-4">
                                <div className="card-elevated space-y-4 rounded-xl border border-border p-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                                            <Blocks className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-foreground">
                                                Blockchain Record
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Immutable on-chain registration
                                            </p>
                                        </div>
                                    </div>

                                    {evidence.blockchain_tx_hash ? (
                                        <div className="space-y-3">
                                            <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                                                <p className="mb-1 text-xs text-muted-foreground">
                                                    Transaction Hash
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <code className="flex-1 font-mono text-xs break-all text-foreground">
                                                        {
                                                            evidence.blockchain_tx_hash
                                                        }
                                                    </code>
                                                    <button
                                                        onClick={() =>
                                                            copyToClipboard(
                                                                evidence.blockchain_tx_hash!,
                                                                'Transaction hash',
                                                            )
                                                        }
                                                        className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                                                    >
                                                        <Copy className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {evidence.blockchain_registered_at && (
                                                <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                                                    <p className="mb-1 text-xs text-muted-foreground">
                                                        Registered At
                                                    </p>
                                                    <p className="text-sm font-medium text-foreground">
                                                        {formatDate(
                                                            evidence.blockchain_registered_at,
                                                        )}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                                        Evidence integrity
                                                        verified on-chain
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-yellow-600" />
                                                <p className="text-sm text-yellow-700 dark:text-yellow-400">
                                                    Awaiting blockchain
                                                    registration
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Notes tab */}
                            {evidence.metadata?.notes && (
                                <TabsContent value="notes" className="mt-4">
                                    <div className="card-elevated rounded-xl border border-border p-6">
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            {evidence.metadata.notes}
                                        </p>
                                    </div>
                                </TabsContent>
                            )}
                        </Tabs>
                    </div>

                    {/* ── Right Sidebar ── */}
                    <div className="space-y-6">
                        {/* Integrity checks — uses is_on_chain & primary_hash from resource */}
                        <div className="card-elevated rounded-xl border border-border p-5">
                            <h3 className="mb-4 text-sm font-semibold text-foreground">
                                Integrity Checks
                            </h3>
                            <div className="space-y-3">
                                {[
                                    {
                                        label: 'Files Present',
                                        status: evidence.files.length > 0,
                                    },
                                    {
                                        label: 'Hashes Recorded',
                                        status: evidence.files.every(
                                            (f) => !!f.sha256_hash,
                                        ),
                                    },
                                    {
                                        label: 'Primary Hash',
                                        status: !!evidence.primary_hash,
                                    },
                                    {
                                        label: 'Blockchain Registered',
                                        status: evidence.is_on_chain,
                                    },
                                    {
                                        label: 'Transaction Hash',
                                        status: !!evidence.blockchain_tx_hash,
                                    },
                                ].map((check) => (
                                    <div
                                        key={check.label}
                                        className="flex items-center justify-between"
                                    >
                                        <span className="text-sm text-muted-foreground">
                                            {check.label}
                                        </span>
                                        {check.status ? (
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="card-elevated rounded-xl border border-border p-5">
                            <h3 className="mb-4 text-sm font-semibold text-foreground">
                                Timeline
                            </h3>
                            <div className="space-y-0">
                                {[
                                    {
                                        action: 'Evidence Submitted',
                                        detail: `by ${evidence.collected_by}`,
                                        date: formatDate(
                                            evidence.collected_date,
                                        ),
                                    },
                                    {
                                        action: 'Uploaded to Vault',
                                        detail: `by ${evidence.uploader?.name ?? 'Unknown'}`,
                                        date: formatDate(evidence.created_at),
                                    },
                                    ...(evidence.blockchain_registered_at
                                        ? [
                                              {
                                                  action: 'Registered on Blockchain',
                                                  detail: 'Hash recorded immutably',
                                                  date: formatDate(
                                                      evidence.blockchain_registered_at,
                                                  ),
                                              },
                                          ]
                                        : []),
                                ].map((entry, i, arr) => (
                                    <div
                                        key={i}
                                        className="relative flex gap-3 pb-5 last:pb-0"
                                    >
                                        {i < arr.length - 1 && (
                                            <div className="absolute top-6 bottom-0 left-[11px] w-px bg-border" />
                                        )}
                                        <div className="z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
                                            <Activity className="h-3 w-3 text-primary" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium text-foreground">
                                                {entry.action}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {entry.detail}
                                            </p>
                                            <p className="text-xs text-muted-foreground/70">
                                                {entry.date}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Metadata */}
                        <div className="card-elevated rounded-xl border border-border p-5">
                            <h3 className="mb-4 text-sm font-semibold text-foreground">
                                Metadata
                            </h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Hash Algorithm
                                    </span>
                                    <span className="font-mono font-medium text-foreground">
                                        {evidence.metadata?.hash_algorithm ??
                                            'SHA-256'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Total Files
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {evidence.files.length}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Total Size
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {formatBytes(
                                            evidence.files.reduce(
                                                (acc, f) => acc + f.size,
                                                0,
                                            ),
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Record ID
                                    </span>
                                    <span className="font-mono font-medium text-foreground">
                                        #{evidence.id}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
