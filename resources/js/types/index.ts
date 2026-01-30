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

export interface EvidenceItem {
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
