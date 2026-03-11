export type * from './auth';
export type * from './navigation';
export type * from './ui';

import type { Auth } from './auth';

export type SharedData = {
    name: string;
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
};

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export type EvidenceType = 'document' | 'video' | 'image' | 'disk';
export type EvidenceStatus = 'verified' | 'pending' | 'compromised';

export interface FileRecord {
    original_name: string;
    mime_type: string;
    size: number;
    sha256_hash: string;
}

export interface EvidenceItem {
    id: number;
    case_number: string;
    evidence_number: string;
    title: string;
    category: string;
    category_label: string;
    collected_date: string;
    collected_by: string;
    files: FileRecord[];
    primary_hash: string | null;
    status: 'pending_blockchain' | 'registered' | 'failed';
    blockchain_tx_hash: string | null;
    uploaded_by: number;
    uploader?: { id: number; name: string; email: string };
    created_at: string;
}

export interface PaginatedEvidence {
    data: EvidenceItem[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number;
    to: number;
}

export interface EvidenceVaultProps {
    evidence: PaginatedEvidence;
}
