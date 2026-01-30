import { Head } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import {
    FileBox,
    Search,
    Filter,
    Grid3X3,
    List,
    Download,
    Eye,
    CheckCircle2,
    Clock,
    AlertTriangle,
    FileText,
    Video,
    Image,
    HardDrive,
} from 'lucide-react';

import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type EvidenceType = 'document' | 'video' | 'image' | 'disk';
type EvidenceStatus = 'verified' | 'pending' | 'compromised';

interface EvidenceItem {
    id: string;
    name: string;
    type: EvidenceType;
    status: EvidenceStatus;
    size: string;
    uploadedBy: string;
    uploadDate: string;
    caseNumber: string;
    hash: string;
}

/* -------------------------------------------------------------------------- */
/*                                  CONSTANTS                                 */
/* -------------------------------------------------------------------------- */

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

const typeIcons: Record<EvidenceType, any> = {
    document: FileText,
    video: Video,
    image: Image,
    disk: HardDrive,
};

const statusConfig: Record<
    EvidenceStatus,
    { icon: any; label: string; className: string }
> = {
    verified: {
        icon: CheckCircle2,
        label: 'Verified',
        className: 'status-verified',
    },
    pending: {
        icon: Clock,
        label: 'Pending',
        className: 'status-pending',
    },
    compromised: {
        icon: AlertTriangle,
        label: 'Compromised',
        className: 'status-compromised',
    },
};

const evidenceItems: EvidenceItem[] = [
    {
        id: 'EVD-2024-0892',
        name: 'Financial_Records_Q4.pdf',
        type: 'document',
        status: 'verified',
        size: '2.4 MB',
        uploadedBy: 'John Doe',
        uploadDate: '2024-01-15',
        caseNumber: 'CASE-2024-0123',
        hash: '0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    },
    {
        id: 'EVD-2024-0891',
        name: 'CCTV_Footage_Lobby.mp4',
        type: 'video',
        status: 'pending',
        size: '456 MB',
        uploadedBy: 'Jane Smith',
        uploadDate: '2024-01-14',
        caseNumber: 'CASE-2024-0123',
        hash: '0x3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
    },
    {
        id: 'EVD-2024-0890',
        name: 'Crime_Scene_Photo_01.jpg',
        type: 'image',
        status: 'verified',
        size: '8.2 MB',
        uploadedBy: 'Mike Johnson',
        uploadDate: '2024-01-13',
        caseNumber: 'CASE-2024-0089',
        hash: '0x8c14e45fceea167a5a36dedd4bea2543a347c66df5eb5a71b7df5c37bbc6f9f7',
    },
    {
        id: 'EVD-2024-0889',
        name: 'Device_Image_iPhone12.dd',
        type: 'disk',
        status: 'compromised',
        size: '64 GB',
        uploadedBy: 'Sarah Williams',
        uploadDate: '2024-01-12',
        caseNumber: 'CASE-2024-0089',
        hash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
    },
    {
        id: 'EVD-2024-0888',
        name: 'Email_Thread_Evidence.eml',
        type: 'document',
        status: 'verified',
        size: '124 KB',
        uploadedBy: 'John Doe',
        uploadDate: '2024-01-11',
        caseNumber: 'CASE-2024-0078',
        hash: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
    },
    {
        id: 'EVD-2024-0887',
        name: 'Surveillance_Camera_2.mp4',
        type: 'video',
        status: 'verified',
        size: '1.2 GB',
        uploadedBy: 'Jane Smith',
        uploadDate: '2024-01-10',
        caseNumber: 'CASE-2024-0078',
        hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    },
];

/* -------------------------------------------------------------------------- */
/*                                 COMPONENT                                  */
/* -------------------------------------------------------------------------- */

export default function Dashboard() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-evidence/10 border-evidence/20 flex h-12 w-12 items-center justify-center rounded-xl border">
                                <FileBox className="text-evidence h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">
                                    Evidence Vault
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Secure storage for all digital evidence
                                </p>
                            </div>
                        </div>

                        <Button>
                            <FileBox className="mr-2 h-4 w-4" />
                            New Evidence
                        </Button>
                    </div>

                    {/* Filters */}
                    <div className="card-elevated rounded-xl border p-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="relative min-w-[200px] flex-1">
                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search evidence by ID, name, or hash..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="bg-muted/50 pl-9"
                                />
                            </div>

                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="verified">
                                        Verified
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="compromised">
                                        Compromised
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Select>
                                <SelectTrigger className="w-[150px] bg-muted/50">
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Types
                                    </SelectItem>
                                    <SelectItem value="document">
                                        Document
                                    </SelectItem>
                                    <SelectItem value="video">Video</SelectItem>
                                    <SelectItem value="image">Image</SelectItem>
                                    <SelectItem value="disk">
                                        Disk Image
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            <Button variant="outline" size="icon">
                                <Filter className="h-4 w-4" />
                            </Button>

                            <div className="flex overflow-hidden rounded-lg border">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'p-2',
                                        viewMode === 'grid'
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-muted',
                                    )}
                                >
                                    <Grid3X3 className="h-4 w-4" />
                                </button>

                                <button
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'p-2',
                                        viewMode === 'list'
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-muted',
                                    )}
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="card-elevated overflow-hidden rounded-xl border">
                        <table className="w-full">
                            <thead className="bg-muted/30">
                                <tr>
                                    {[
                                        'Evidence ID',
                                        'File Details',
                                        'Case',
                                        'Status',
                                        'Hash',
                                        'Actions',
                                    ].map((h) => (
                                        <th
                                            key={h}
                                            className="p-4 text-left text-xs font-semibold text-muted-foreground uppercase"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {evidenceItems.map((item) => {
                                    const TypeIcon = typeIcons[item.type];
                                    const status = statusConfig[item.status];
                                    const StatusIcon = status.icon;

                                    return (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-muted/20"
                                        >
                                            <td className="p-4 font-mono text-sm">
                                                {item.id}
                                            </td>

                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                                        <TypeIcon className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {item.size} •{' '}
                                                            {item.uploadedBy} •{' '}
                                                            {item.uploadDate}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="p-4 font-mono text-sm">
                                                {item.caseNumber}
                                            </td>

                                            <td className="p-4">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs',
                                                        status.className,
                                                    )}
                                                >
                                                    <StatusIcon className="h-3.5 w-3.5" />
                                                    {status.label}
                                                </span>
                                            </td>

                                            <td className="p-4 text-[10px]">
                                                {item.hash.slice(0, 20)}...
                                            </td>

                                            <td className="p-4">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
