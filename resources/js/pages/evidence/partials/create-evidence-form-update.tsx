'use client';

import * as React from 'react';
import { useForm } from '@inertiajs/react';
import {
    Blocks,
    FileUp,
    X,
    Hash,
    CheckCircle2,
    Shield,
    AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    FileUpload,
    FileUploadDropzone,
    FileUploadItem,
    FileUploadItemDelete,
    FileUploadItemMetadata,
    FileUploadItemPreview,
    FileUploadList,
    FileUploadTrigger,
} from '@/components/diceui/file-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import evidence from '@/routes/evidence';

interface FileWithHash {
    file: File;
    hash: string;
    isCalculating: boolean;
}

const MAX_FILES = 5;
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024;
const MIN_COLLECTION_DATE = new Date('1970-01-01T00:00:00');
const IDENTIFIER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/ -]*$/;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const ALLOWED_EXTENSIONS = [
    'pdf',
    'doc',
    'docx',
    'txt',
    'rtf',
    'odt',
    'csv',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'jpg',
    'jpeg',
    'png',
    'gif',
    'webp',
    'bmp',
    'tif',
    'tiff',
    'heic',
    'mp4',
    'mov',
    'avi',
    'mkv',
    'webm',
    '3gp',
    'mp3',
    'wav',
    'm4a',
    'aac',
    'ogg',
    'flac',
    'dd',
    'e01',
    'raw',
    'img',
    'iso',
    'aff',
    'pcap',
    'pcapng',
    'cap',
    'zip',
    'tar',
    'gz',
    '7z',
    'rar',
    'db',
    'sqlite',
    'sqlite3',
    'log',
    'json',
    'xml',
] as string[];

const CATEGORY_EXTENSIONS: Record<string, readonly string[]> = {
    digital_image: [
        'jpg',
        'jpeg',
        'png',
        'gif',
        'webp',
        'bmp',
        'tif',
        'tiff',
        'heic',
    ],
    video: ['mp4', 'mov', 'avi', 'mkv', 'webm', '3gp'],
    document: [
        'pdf',
        'doc',
        'docx',
        'txt',
        'rtf',
        'odt',
        'csv',
        'xls',
        'xlsx',
        'ppt',
        'pptx',
        'json',
        'xml',
    ],
    audio: ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac'],
    disk_image: ['dd', 'e01', 'raw', 'img', 'iso', 'aff'],
    network_capture: ['pcap', 'pcapng', 'cap'],
    mobile_data: [
        'zip',
        'tar',
        'gz',
        '7z',
        'rar',
        'db',
        'sqlite',
        'sqlite3',
        'log',
        'json',
        'xml',
    ],
};

const ACCEPTED_FILE_TYPES = ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(
    ',',
);

const getFileExtension = (fileName: string) =>
    fileName.includes('.')
        ? fileName.split('.').pop()?.toLowerCase() || ''
        : '';

const formatBytes = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) {
        return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const CreateEvidenceFormUpdate = () => {
    const [currentStep, setCurrentStep] = React.useState(1);
    const [filesWithHash, setFilesWithHash] = React.useState<FileWithHash[]>(
        [],
    );
    const [clientErrors, setClientErrors] = React.useState<
        Record<string, string>
    >({});

    // ── Inertia useForm ───────────────────────────────────────────────────────
    // Files sit directly in useForm state — exactly like the Inertia docs example.
    // When post() sees File objects it automatically sends multipart/form-data.
    // No manual new FormData() or forceFormData needed.
    const { data, setData, post, progress, processing, reset, errors } =
        useForm({
            files: [] as File[],
            file_hashes: [] as string[], // synced with filesWithHash
            case_number: '',
            evidence_number: '',
            title: '',
            description: '',
            category: '',
            collected_date: '',
            collected_location: '',
            collected_by: '',
            device_info: '', // sent flat; Laravel reassembles into metadata
            notes: '',
        });

    const getError = (field: string) =>
        clientErrors[field] ?? (errors as Record<string, string>)[field];

    const validateSingleFile = React.useCallback(
        (file: File, category = '') => {
            const extension = getFileExtension(file.name);

            if (file.size <= 0) {
                return 'Empty evidence files are not allowed.';
            }

            if (file.size > MAX_FILE_SIZE) {
                return `Each file must not exceed ${formatBytes(MAX_FILE_SIZE)}.`;
            }

            if (
                file.name.length > 255 ||
                /[\/\\\u0000-\u001f\u007f]/.test(file.name)
            ) {
                return 'File names must be under 255 characters and cannot contain path or control characters.';
            }

            if (!ALLOWED_EXTENSIONS.includes(extension)) {
                return `The file type .${extension || 'unknown'} is not supported.`;
            }

            const categoryExtensions = CATEGORY_EXTENSIONS[category];
            if (categoryExtensions && !categoryExtensions.includes(extension)) {
                return 'This file type does not match the selected evidence category.';
            }

            return null;
        },
        [],
    );

    const validateFiles = React.useCallback(
        (files: File[], category = data.category) => {
            const nextErrors: Record<string, string> = {};

            if (files.length === 0) {
                nextErrors.files = 'Please upload at least one evidence file.';
            }

            if (files.length > MAX_FILES) {
                nextErrors.files = `You may upload a maximum of ${MAX_FILES} files.`;
            }

            const seenFingerprints = new Set<string>();
            files.forEach((file, index) => {
                const fileError = validateSingleFile(file, category);
                if (fileError) {
                    nextErrors[`files.${index}`] = fileError;
                    nextErrors.files ??= fileError;
                }

                const fingerprint = `${file.name.toLowerCase()}-${file.size}-${file.lastModified}`;
                if (seenFingerprints.has(fingerprint)) {
                    nextErrors[`files.${index}`] =
                        'Duplicate evidence files are not allowed in the same upload.';
                    nextErrors.files ??=
                        'Duplicate evidence files are not allowed in the same upload.';
                }
                seenFingerprints.add(fingerprint);
            });

            const completedHashes = filesWithHash
                .filter((f) => !f.isCalculating && f.hash)
                .map((f) => f.hash.toLowerCase());
            const uniqueHashes = new Set(completedHashes);

            if (completedHashes.some((hash) => !SHA256_PATTERN.test(hash))) {
                nextErrors.file_hashes =
                    'Every file must have a valid SHA-256 hash before upload.';
            }

            if (completedHashes.length !== uniqueHashes.size) {
                nextErrors.file_hashes =
                    'Duplicate file hashes are not allowed in the same upload.';
            }

            return nextErrors;
        },
        [data.category, filesWithHash, validateSingleFile],
    );

    const validateMetadata = React.useCallback(() => {
        const nextErrors: Record<string, string> = {};
        const caseNumber = data.case_number.trim();
        const evidenceNumber = data.evidence_number.trim();
        const title = data.title.trim();
        const description = data.description.trim();
        const collectedBy = data.collected_by.trim();
        const collectedLocation = data.collected_location.trim();

        if (caseNumber.length < 3) {
            nextErrors.case_number =
                'A case number of at least 3 characters is required.';
        } else if (!IDENTIFIER_PATTERN.test(caseNumber)) {
            nextErrors.case_number =
                'Use only letters, numbers, spaces, dots, dashes, underscores, and slashes.';
        }

        if (evidenceNumber && !IDENTIFIER_PATTERN.test(evidenceNumber)) {
            nextErrors.evidence_number =
                'Use only letters, numbers, spaces, dots, dashes, underscores, and slashes.';
        }

        if (title.length < 3) {
            nextErrors.title =
                'An evidence title of at least 3 characters is required.';
        }

        if (description.length < 10) {
            nextErrors.description =
                'A description of at least 10 characters is required.';
        }

        if (!data.category) {
            nextErrors.category = 'Select an evidence category.';
        }

        const collectedDate = data.collected_date
            ? new Date(data.collected_date)
            : null;
        if (!collectedDate || Number.isNaN(collectedDate.getTime())) {
            nextErrors.collected_date = 'A valid collection date is required.';
        } else if (collectedDate > new Date()) {
            nextErrors.collected_date =
                'The collection date cannot be in the future.';
        } else if (collectedDate < MIN_COLLECTION_DATE) {
            nextErrors.collected_date = 'The collection date is too old.';
        }

        if (collectedBy.length < 2) {
            nextErrors.collected_by =
                'The collector name or ID must be at least 2 characters.';
        }

        if (collectedLocation.length < 3) {
            nextErrors.collected_location =
                'The collection location must be at least 3 characters.';
        }

        if (data.device_info.length > 500) {
            nextErrors.device_info =
                'Device information must be 500 characters or fewer.';
        }

        if (data.notes.length > 2000) {
            nextErrors.notes = 'Notes must be 2000 characters or fewer.';
        }

        return nextErrors;
    }, [data]);

    const applyClientErrors = (nextErrors: Record<string, string>) => {
        setClientErrors(nextErrors);

        const firstError = Object.values(nextErrors)[0];
        if (firstError) {
            toast.error(firstError);
            return false;
        }

        return true;
    };

    // ── SHA-256 hash calculation ──────────────────────────────────────────────

    const calculateFileHash = async (file: File): Promise<string> => {
        try {
            const buffer = await file.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
        } catch (error) {
            console.error('Error calculating hash:', error);
            toast.error('Failed to calculate file hash');
            return '';
        }
    };

    // Recalculate hashes whenever the file list changes
    React.useEffect(() => {
        const updateHashes = async () => {
            const next: FileWithHash[] = [];

            for (const file of data.files) {
                const existing = filesWithHash.find((f) => f.file === file);
                if (existing) {
                    next.push(existing);
                } else {
                    next.push({ file, hash: '', isCalculating: true });
                    calculateFileHash(file).then((hash) => {
                        setFilesWithHash((prev) => {
                            const updated = prev.map((f) =>
                                f.file === file
                                    ? { ...f, hash, isCalculating: false }
                                    : f,
                            );
                            // Keep file_hashes in sync with useForm so Inertia sends them
                            setData(
                                'file_hashes',
                                updated.map((f) => f.hash),
                            );
                            return updated;
                        });
                    });
                }
            }

            setFilesWithHash(next);
            setData(
                'file_hashes',
                next.map((f) => f.hash),
            );
        };

        updateHashes();
    }, [data.files]);

    const onFileReject = React.useCallback((file: File, message: string) => {
        toast.error(message, {
            description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" was rejected`,
        });
    }, []);

    const handleFileChange = (files: File[]) => {
        const nextErrors = validateFiles(files, '');
        setClientErrors((prev) => {
            const { files: _files, file_hashes: _fileHashes, ...rest } = prev;
            return { ...rest, ...nextErrors };
        });

        if (nextErrors.files) {
            toast.error(nextErrors.files);
            return;
        }

        setData('files', files);
    };

    // ── Step navigation ───────────────────────────────────────────────────────

    const handleNextStep = () => {
        if (currentStep === 1) {
            if (filesWithHash.some((f) => f.isCalculating || !f.hash)) {
                toast.error(
                    'Please wait for file hash calculation to complete',
                );
                return;
            }

            if (!applyClientErrors(validateFiles(data.files, ''))) {
                return;
            }
        }

        if (currentStep === 2) {
            const nextErrors = {
                ...validateMetadata(),
                ...validateFiles(data.files, data.category),
            };

            if (!applyClientErrors(nextErrors)) {
                return;
            }
        }

        setCurrentStep((prev) => prev + 1);
    };

    const handlePrevStep = () => setCurrentStep((prev) => prev - 1);

    // ── Submit ────────────────────────────────────────────────────────────────
    // Following the Inertia docs pattern: just call post() with the route.
    // Inertia detects File objects in `data` and sends multipart/form-data.

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        if (filesWithHash.some((f) => f.isCalculating || !f.hash)) {
            toast.error('File hashes are still being calculated. Please wait.');
            return;
        }

        const nextErrors = {
            ...validateMetadata(),
            ...validateFiles(data.files, data.category),
        };

        if (!applyClientErrors(nextErrors)) {
            return;
        }

        post(evidence.store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Evidence uploaded and registered successfully!');
                reset();
                setFilesWithHash([]);
                setCurrentStep(1);
            },
            onError: () => {
                toast.error(
                    'Failed to upload evidence. Please check the form.',
                );
            },
        });
    };

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <form onSubmit={submit} className="space-y-6">
            {/* ── STEP 1: FILE SELECTION ── */}
            {currentStep === 1 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 1: Select Evidence Files
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Upload digital evidence files (Max 5 files, 2GB
                                each)
                            </p>
                        </div>

                        <FileUpload
                            multiple
                            accept={ACCEPTED_FILE_TYPES}
                            maxFiles={MAX_FILES}
                            maxSize={MAX_FILE_SIZE}
                            value={data.files}
                            onValueChange={handleFileChange}
                            onFileReject={onFileReject}
                            onFileValidate={(file) =>
                                validateSingleFile(file, '')
                            }
                            className="w-full"
                        >
                            <FileUploadDropzone>
                                <div className="flex flex-col items-center text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                                        <FileUp className="h-8 w-8 text-primary" />
                                    </div>
                                    <h3 className="mb-2 text-lg font-semibold">
                                        Drop evidence files here
                                    </h3>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        or click to browse your computer
                                    </p>
                                    <FileUploadTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="border-primary text-primary hover:bg-primary/10"
                                        >
                                            Select Files
                                        </Button>
                                    </FileUploadTrigger>
                                    <p className="mt-4 text-xs text-muted-foreground">
                                        Supported formats: PDF, DOC, JPG, PNG,
                                        MP4, DD, E01, RAW
                                    </p>
                                </div>
                            </FileUploadDropzone>

                            <FileUploadList>
                                {data.files.map((file, index) => (
                                    <FileUploadItem key={index} value={file}>
                                        <FileUploadItemPreview />
                                        <FileUploadItemMetadata />
                                        <FileUploadItemDelete asChild>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7"
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </FileUploadItemDelete>
                                    </FileUploadItem>
                                ))}
                            </FileUploadList>
                        </FileUpload>
                        {(getError('files') || getError('file_hashes')) && (
                            <p className="mt-3 text-xs text-destructive">
                                {getError('files') || getError('file_hashes')}
                            </p>
                        )}

                        {/* Hash status */}
                        {filesWithHash.length > 0 && (
                            <div className="mt-6 space-y-3">
                                <h4 className="text-sm font-semibold text-foreground">
                                    File Integrity Hashes (SHA-256)
                                </h4>
                                {filesWithHash.map((fwh, index) => (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-border bg-muted/30 p-3"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-foreground">
                                                    {fwh.file.name}
                                                </p>
                                                {fwh.isCalculating ? (
                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                                        <span className="text-xs text-muted-foreground">
                                                            Calculating hash...
                                                        </span>
                                                    </div>
                                                ) : fwh.hash ? (
                                                    <div className="mt-2 space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <Hash className="h-3 w-3 text-primary" />
                                                            <span className="font-mono text-xs break-all text-muted-foreground">
                                                                {fwh.hash}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs text-primary">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Hash verified
                                                        </div>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="button"
                            onClick={handleNextStep}
                            disabled={
                                data.files.length === 0 ||
                                filesWithHash.some(
                                    (f) => f.isCalculating || !f.hash,
                                )
                            }
                        >
                            Next: Add Metadata
                        </Button>
                    </div>
                </div>
            )}

            {/* ── STEP 2: METADATA ── */}
            {currentStep === 2 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 2: Evidence Metadata
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Provide case and evidence details
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="case_number">
                                        Case Number *
                                    </Label>
                                    <Input
                                        id="case_number"
                                        value={data.case_number}
                                        onChange={(e) =>
                                            setData(
                                                'case_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="CR-2024-001"
                                    />
                                    {getError('case_number') && (
                                        <p className="text-xs text-destructive">
                                            {getError('case_number')}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="evidence_number">
                                        Evidence Number (Auto-generated if
                                        empty)
                                    </Label>
                                    <Input
                                        id="evidence_number"
                                        value={data.evidence_number}
                                        onChange={(e) =>
                                            setData(
                                                'evidence_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="EVD-CR-2024-0001"
                                    />
                                    {getError('evidence_number') && (
                                        <p className="text-xs text-destructive">
                                            {getError('evidence_number')}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="title">Evidence Title *</Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Brief description of evidence"
                                />
                                {getError('title') && (
                                    <p className="text-xs text-destructive">
                                        {getError('title')}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Description *
                                </Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Detailed description of the evidence"
                                    className="min-h-[100px]"
                                />
                                {getError('description') && (
                                    <p className="text-xs text-destructive">
                                        {getError('description')}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">
                                    Evidence Category *
                                </Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value) => {
                                        setData('category', value);
                                        setClientErrors((prev) => ({
                                            ...prev,
                                            ...validateFiles(data.files, value),
                                        }));
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="digital_image">
                                            Digital Image
                                        </SelectItem>
                                        <SelectItem value="video">
                                            Video Recording
                                        </SelectItem>
                                        <SelectItem value="document">
                                            Document
                                        </SelectItem>
                                        <SelectItem value="audio">
                                            Audio Recording
                                        </SelectItem>
                                        <SelectItem value="disk_image">
                                            Disk Image
                                        </SelectItem>
                                        <SelectItem value="mobile_data">
                                            Mobile Device Data
                                        </SelectItem>
                                        <SelectItem value="network_capture">
                                            Network Capture
                                        </SelectItem>
                                        <SelectItem value="other">
                                            Other
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                {getError('category') && (
                                    <p className="text-xs text-destructive">
                                        {getError('category')}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="collected_date">
                                        Collection Date *
                                    </Label>
                                    <Input
                                        id="collected_date"
                                        type="datetime-local"
                                        value={data.collected_date}
                                        onChange={(e) =>
                                            setData(
                                                'collected_date',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    {getError('collected_date') && (
                                        <p className="text-xs text-destructive">
                                            {getError('collected_date')}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="collected_by">
                                        Collected By *
                                    </Label>
                                    <Input
                                        id="collected_by"
                                        value={data.collected_by}
                                        onChange={(e) =>
                                            setData(
                                                'collected_by',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Officer name or ID"
                                    />
                                    {getError('collected_by') && (
                                        <p className="text-xs text-destructive">
                                            {getError('collected_by')}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="collected_location">
                                    Collection Location *
                                </Label>
                                <Input
                                    id="collected_location"
                                    value={data.collected_location}
                                    onChange={(e) =>
                                        setData(
                                            'collected_location',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Where evidence was collected"
                                />
                                {getError('collected_location') && (
                                    <p className="text-xs text-destructive">
                                        {getError('collected_location')}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="device_info">
                                    Device Information (Optional)
                                </Label>
                                <Input
                                    id="device_info"
                                    value={data.device_info}
                                    onChange={(e) =>
                                        setData('device_info', e.target.value)
                                    }
                                    placeholder="e.g., iPhone 12, Samsung Galaxy S21"
                                />
                                {getError('device_info') && (
                                    <p className="text-xs text-destructive">
                                        {getError('device_info')}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="notes">
                                    Additional Notes (Optional)
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) =>
                                        setData('notes', e.target.value)
                                    }
                                    placeholder="Any additional information"
                                    rows={3}
                                />
                                {getError('notes') && (
                                    <p className="text-xs text-destructive">
                                        {getError('notes')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrevStep}
                        >
                            Back
                        </Button>
                        <Button type="button" onClick={handleNextStep}>
                            Next: Review
                        </Button>
                    </div>
                </div>
            )}

            {/* ── STEP 3: REVIEW & SUBMIT ── */}
            {currentStep === 3 && (
                <div className="space-y-6">
                    <div className="card-elevated rounded-xl border border-border p-6">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-foreground">
                                Step 3: Review & Submit
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Verify all information before blockchain
                                registration
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* Files */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Files ({data.files.length})
                                </h4>
                                <div className="space-y-2">
                                    {filesWithHash.map((fwh, index) => (
                                        <div key={index} className="text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">
                                                    {fwh.file.name}
                                                </span>
                                                <span className="font-mono text-foreground">
                                                    {(
                                                        fwh.file.size /
                                                        1024 /
                                                        1024
                                                    ).toFixed(2)}{' '}
                                                    MB
                                                </span>
                                            </div>
                                            <p className="font-mono text-xs break-all text-muted-foreground">
                                                {fwh.hash.substring(0, 16)}...
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Case Information */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Case Information
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Case Number:
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {data.case_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Category:
                                        </span>
                                        <span className="text-foreground capitalize">
                                            {data.category.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Title:
                                        </span>
                                        <span className="text-foreground">
                                            {data.title}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Collection Details */}
                            <div className="rounded-lg border border-border p-4">
                                <h4 className="mb-3 font-semibold text-foreground">
                                    Collection Details
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Collected By:
                                        </span>
                                        <span className="text-foreground">
                                            {data.collected_by}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Location:
                                        </span>
                                        <span className="text-foreground">
                                            {data.collected_location}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Date:
                                        </span>
                                        <span className="text-foreground">
                                            {new Date(
                                                data.collected_date,
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Security Notice */}
                            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                                <div className="flex items-start gap-3">
                                    <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                                    <div className="space-y-2 text-sm">
                                        <p className="font-semibold text-foreground">
                                            Security Verification
                                        </p>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    {filesWithHash.length}{' '}
                                                    file(s) hash calculated and
                                                    verified
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    All metadata validated
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                                <span className="text-muted-foreground">
                                                    Ready for blockchain
                                                    registration
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Warning */}
                            <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
                                    <div>
                                        <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-600">
                                            Important Notice
                                        </p>
                                        <p className="mt-1 text-xs text-yellow-700 dark:text-yellow-700/70">
                                            Once uploaded, evidence cannot be
                                            modified or deleted. All actions are
                                            permanently recorded on the
                                            blockchain. Please verify all
                                            information is correct.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Upload Progress — same pattern as Inertia docs */}
                        {progress && (
                            <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Uploading...
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {progress.percentage}%
                                    </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full bg-primary transition-all duration-300"
                                        style={{
                                            width: `${progress.percentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrevStep}
                            disabled={processing}
                        >
                            Back
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground"
                        >
                            {processing ? (
                                <>
                                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Blocks className="mr-2 h-4 w-4" />
                                    Upload & Register on Blockchain
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </form>
    );
};

export default CreateEvidenceFormUpdate;
