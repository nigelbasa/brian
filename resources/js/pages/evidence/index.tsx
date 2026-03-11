import { Head, Link, router } from '@inertiajs/react';
import {
    ColumnDef,
    ColumnFiltersState,
    PaginationState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    ArrowUpDown,
    Search,
    Eye,
    CheckCircle2,
    Clock,
    AlertTriangle,
    FileText,
    Video,
    Image,
    HardDrive,
    Blocks,
    FileBox,
} from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import evidence from '@/routes/evidence';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem, EvidenceItem, EvidenceVaultProps } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

// ── Helpers ───────────────────────────────────────────────────────────────────

const categoryIcons: Record<string, React.ElementType> = {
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

const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
};

// ── Columns ───────────────────────────────────────────────────────────────────

const columns: ColumnDef<EvidenceItem>[] = [
    {
        accessorKey: 'id',
        header: '#',
        cell: ({ row }) => (
            <span className="text-muted-foreground">{row.index + 1}</span>
        ),
    },
    {
        accessorKey: 'evidence_number',
        header: ({ column }) => (
            <Button
                variant="ghost"
                onClick={() =>
                    column.toggleSorting(column.getIsSorted() === 'asc')
                }
            >
                Evidence #
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => (
            <span className="font-mono text-sm font-medium">
                {row.getValue('evidence_number')}
            </span>
        ),
    },
    {
        accessorKey: 'title',
        header: 'File Details',
        cell: ({ row }) => {
            const item = row.original;
            const TypeIcon = categoryIcons[item.category] ?? FileText;
            const file = item.files?.[0];
            return (
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <TypeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <p className="font-medium text-foreground">
                            {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {item.category_label}
                            {file ? ` · ${formatBytes(file.size)}` : ''}
                            {` · ${item.files.length} file${item.files.length !== 1 ? 's' : ''}`}
                        </p>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'case_number',
        header: 'Case',
        cell: ({ row }) => (
            <span className="font-mono text-sm">
                {row.getValue('case_number')}
            </span>
        ),
    },
    {
        accessorKey: 'collected_by',
        header: 'Collected By',
        cell: ({ row }) => (
            <span className="text-sm">{row.getValue('collected_by')}</span>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
            const status =
                statusConfig[
                    row.getValue('status') as keyof typeof statusConfig
                ] ?? statusConfig.pending_blockchain;
            const StatusIcon = status.icon;
            return (
                <span
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                        status.className,
                    )}
                >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {status.label}
                </span>
            );
        },
    },
    {
        accessorKey: 'blockchain_tx_hash',
        header: 'Tx Hash',
        cell: ({ row }) => {
            const hash = row.getValue('blockchain_tx_hash') as string | null;
            return hash ? (
                <div className="flex items-center gap-1.5">
                    <Blocks className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
                    <span className="font-mono text-[10px] text-muted-foreground">
                        {hash.slice(0, 10)}...{hash.slice(-6)}
                    </span>
                </div>
            ) : (
                <span className="text-xs text-muted-foreground">—</span>
            );
        },
    },
    {
        id: 'actions',
        enableHiding: false,
        cell: ({ row }) => (
            <div className="flex items-center justify-end gap-2">
                <Link href={evidence.show(row.original.id)}>
                    <Button
                        variant="outline"
                        size="sm"
                        className="cursor-pointer hover:border-primary"
                    >
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        View
                    </Button>
                </Link>
            </div>
        ),
    },
];

// ── Breadcrumbs ───────────────────────────────────────────────────────────────

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Evidence Vault', href: '/evidence-vault' },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function EvidenceIndex({
    evidence: evidenceData,
}: EvidenceVaultProps) {
    console.log(evidenceData);
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        React.useState<VisibilityState>({});

    const searchParams = new URLSearchParams(window.location.search);
    const initialSearch = searchParams.get('search') || '';
    const initialPage = parseInt(searchParams.get('page') || '1');

    const [searchValue, setSearchValue] = React.useState(initialSearch);
    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: initialPage - 1,
        pageSize: evidenceData.per_page,
    });

    const debounceRef = React.useRef<NodeJS.Timeout>();

    React.useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(() => {
            router.get(
                window.location.pathname,
                { search: searchValue, page: 1 },
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['evidence'],
                },
            );
            setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }, 500);

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [searchValue]);

    const table = useReactTable({
        data: evidenceData.data,
        columns,
        pageCount: evidenceData.last_page,
        state: { sorting, columnFilters, columnVisibility, pagination },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
    });

    const handlePageChange = (newPage: number) => {
        router.get(
            window.location.pathname,
            { search: searchValue, page: newPage },
            { preserveState: true, preserveScroll: true, only: ['evidence'] },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Evidence Vault" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                <FileBox className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">
                                    Evidence Vault
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {evidenceData.total} records · Secure
                                    blockchain-verified storage
                                </p>
                            </div>
                        </div>
                        <Link href={evidence.create()}>
                            <Button>
                                <FileBox className="mr-2 h-4 w-4" />
                                New Evidence
                            </Button>
                        </Link>
                    </div>

                    {/* Search */}
                    <div className="flex w-full items-center gap-2 py-2 lg:w-1/3">
                        <div className="relative flex-1">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search by evidence #, case, title..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id}>
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column
                                                              .columnDef.header,
                                                          header.getContext(),
                                                      )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            className="hover:bg-muted/20"
                                        >
                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (
                                                    <TableCell key={cell.id}>
                                                        {flexRender(
                                                            cell.column
                                                                .columnDef.cell,
                                                            cell.getContext(),
                                                        )}
                                                    </TableCell>
                                                ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            No evidence records found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between px-1 py-2">
                        <div className="text-sm text-muted-foreground">
                            Showing{' '}
                            {evidenceData.data.length > 0
                                ? (evidenceData.current_page - 1) *
                                      evidenceData.per_page +
                                  1
                                : 0}{' '}
                            to{' '}
                            {Math.min(
                                evidenceData.current_page *
                                    evidenceData.per_page,
                                evidenceData.total,
                            )}{' '}
                            of {evidenceData.total} results
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(
                                        evidenceData.current_page - 1,
                                    )
                                }
                                disabled={evidenceData.current_page === 1}
                            >
                                Previous
                            </Button>
                            <div className="text-sm">
                                Page {evidenceData.current_page} of{' '}
                                {evidenceData.last_page}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    handlePageChange(
                                        evidenceData.current_page + 1,
                                    )
                                }
                                disabled={
                                    evidenceData.current_page ===
                                    evidenceData.last_page
                                }
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
