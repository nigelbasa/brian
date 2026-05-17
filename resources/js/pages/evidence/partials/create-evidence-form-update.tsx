'use client';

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
import * as React from 'react';
import { toast } from 'sonner';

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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
const PERSON_OR_ID_PATTERN = /^[\p{L}\p{N} .,'/-]+$/u;
const LOCATION_PATTERN = /^[\p{L}\p{N} .,'()#&/-]+$/u;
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

const EVIDENCE_CATEGORIES = [
    ['digital_image', 'Digital Image'],
    ['video', 'Video Recording'],
    ['document', 'Document'],
    ['audio', 'Audio Recording'],
    ['disk_image', 'Disk Image'],
    ['mobile_data', 'Mobile Device Data'],
    ['network_capture', 'Network Capture'],
    ['other', 'Other'],
] as const;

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

const formatDateTimeLocal = (date: Date) => {
    const pad = (value: number) => value.toString().padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const clearErrors = (
    errors: Record<string, string>,
    keys: string[],
): Record<string, string> => {
    const next = { ...errors };
    keys.forEach((key) => delete next[key]);
    return next;
};

const hasPathOrControlCharacter = (value: string) =>
    Array.from(value).some((character) => {
        const code = character.charCodeAt(0);
        return (
            character === '/' || character === '\\' || code < 32 || code === 127
        );
    });

const CreateEvidenceFormUpdate = () => {
    const [currentStep, setCurrentStep] = React.useState(1);
    const [filesWithHash, setFilesWithHash] = React.useState<FileWithHash[]>(
        [],
    );
    const [clientErrors, setClientErrors] = React.useState<
        Record<string, string>
    >({});
    const maxCollectionDate = React.useMemo(
        () => formatDateTimeLocal(new Date()),
        [],
    );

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
                hasPathOrControlCharacter(file.name)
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
        (files: File[], category = data.category, includeHashes = false) => {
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

            if (includeHashes) {
                const completedHashes = filesWithHash
                    .filter((f) => !f.isCalculating && f.hash)
                    .map((f) => f.hash.toLowerCase());
                const uniqueHashes = new Set(completedHashes);

                if (
                    completedHashes.length !== files.length ||
                    completedHashes.some((hash) => !SHA256_PATTERN.test(hash))
                ) {
                    nextErrors.file_hashes =
                        'Every file must have a valid SHA-256 hash before upload.';
                }

                if (completedHashes.length !== uniqueHashes.size) {
                    nextErrors.file_hashes =
                        'Duplicate file hashes are not allowed in the same upload.';
                }
            }

            return nextErrors;
        },
        [data.category, filesWithHash, validateSingleFile],
    );

    const validateMetadataField = React.useCallback(
        (field: keyof typeof data, value: string) => {
            const normalized = value.trim();

            if (field === 'case_number') {
                if (normalized.length < 3)
                    return 'A case number of at least 3 characters is required.';
                if (normalized.length > 100)
                    return 'Case number must be 100 characters or fewer.';
                if (!IDENTIFIER_PATTERN.test(normalized))
                    return 'Use only letters, numbers, spaces, dots, dashes, underscores, and slashes.';
            }

            if (field === 'evidence_number' && normalized) {
                if (normalized.length < 3)
                    return 'Evidence number must be at least 3 characters.';
                if (normalized.length > 100)
                    return 'Evidence number must be 100 characters or fewer.';
                if (!IDENTIFIER_PATTERN.test(normalized))
                    return 'Use only letters, numbers, spaces, dots, dashes, underscores, and slashes.';
            }

            if (field === 'title') {
                if (normalized.length < 3)
                    return 'An evidence title of at least 3 characters is required.';
                if (normalized.length > 255)
                    return 'Evidence title must be 255 characters or fewer.';
            }

            if (field === 'description') {
                if (normalized.length < 10)
                    return 'A description of at least 10 characters is required.';
                if (normalized.length > 5000)
                    return 'Description must be 5000 characters or fewer.';
            }

            if (field === 'category' && !normalized) {
                return 'Select an evidence category.';
            }

            if (field === 'collected_date') {
                const collectedDate = normalized ? new Date(normalized) : null;
                if (!collectedDate || Number.isNaN(collectedDate.getTime()))
                    return 'A valid collection date is required.';
                if (collectedDate > new Date())
                    return 'The collection date cannot be in the future.';
                if (collectedDate < MIN_COLLECTION_DATE)
                    return 'The collection date is too old.';
            }

            if (field === 'collected_by') {
                if (normalized.length < 2)
                    return 'The collector name or ID must be at least 2 characters.';
                if (normalized.length > 255)
                    return 'Collector name or ID must be 255 characters or fewer.';
                if (!PERSON_OR_ID_PATTERN.test(normalized))
                    return 'Collector may only contain letters, numbers, spaces, dots, commas, apostrophes, dashes, and slashes.';
            }

            if (field === 'collected_location') {
                if (normalized.length < 3)
                    return 'The collection location must be at least 3 characters.';
                if (normalized.length > 500)
                    return 'Collection location must be 500 characters or fewer.';
                if (!LOCATION_PATTERN.test(normalized))
                    return 'Location contains unsupported characters.';
            }

            if (field === 'device_info' && value.length > 500) {
                return 'Device information must be 500 characters or fewer.';
            }

            if (field === 'notes' && value.length > 2000) {
                return 'Notes must be 2000 characters or fewer.';
            }

            return '';
        },
        [],
    );

    const validateMetadata = React.useCallback(() => {
        const nextErrors: Record<string, string> = {};

        (
            [
                'case_number',
                'evidence_number',
                'title',
                'description',
                'category',
                'collected_date',
                'collected_by',
                'collected_location',
                'device_info',
                'notes',
            ] as Array<keyof typeof data>
        ).forEach((field) => {
            const error = validateMetadataField(field, data[field] as string);
            if (error) nextErrors[field] = error;
        });

        return nextErrors;
    }, [data, validateMetadataField]);

    const applyClientErrors = (nextErrors: Record<string, string>) => {
        setClientErrors(nextErrors);

        const firstError = Object.values(nextErrors)[0];
        if (firstError) {
            toast.error(firstError);
            return false;
        }

        return true;
    };

    const normalizeSpaces = (value: string) =>
        value.trim().replace(/\s+/g, ' ');

    const updateMetadataField = (field: keyof typeof data, value: string) => {
        setData(field, value);

        const error = validateMetadataField(field, value);
        setClientErrors((prev) => {
            const next = { ...prev };
            if (error) {
                next[field] = error;
            } else {
                delete next[field];
            }
            return next;
        });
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

    // Recalculate hashes whenever the file list changes.
    // We read filesWithHash via the functional setState updater so the
    // effect doesn't need to depend on it — depending on it would re-fire
    // the effect every time a hash finishes and cause a render loop.
    React.useEffect(() => {
        let cancelled = false;
        const toHash: File[] = [];

        setFilesWithHash((prev) => {
            const next: FileWithHash[] = data.files.map((file) => {
                const existing = prev.find((f) => f.file === file);
                if (existing) return existing;
                toHash.push(file);
                return { file, hash: '', isCalculating: true };
            });

            // Bail out if the list hasn't actually changed — prevents
            // setData('file_hashes') from churning on unrelated re-renders.
            const same =
                next.length === prev.length &&
                next.every((f, i) => f === prev[i]);
            if (same) return prev;

            setData('file_hashes', next.map((f) => f.hash));
            return next;
        });

        toHash.forEach((file) => {
            calculateFileHash(file).then((hash) => {
                if (cancelled) return;
                setFilesWithHash((prev) => {
                    const target = prev.find((f) => f.file === file);
                    // File removed, or already filled in (e.g. StrictMode
                    // double-invoke) — skip.
                    if (!target || !target.isCalculating) return prev;
                    const updated = prev.map((f) =>
                        f.file === file
                            ? { ...f, hash, isCalculating: false }
                            : f,
                    );
                    setData('file_hashes', updated.map((f) => f.hash));
                    return updated;
                });
            });
        });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data.files]);

    const onFileReject = React.useCallback((file: File, message: string) => {
        toast.error(message, {
            description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" was rejected`,
        });
    }, []);

    const handleFileChange = (files: File[]) => {
        const nextErrors = validateFiles(files, '', false);
        setClientErrors((prev) => {
            const rest = clearErrors(prev, ['files', 'file_hashes']);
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
            if (!applyClientErrors(validateFiles(data.files, '', false))) {
                return;
            }
        }

        if (currentStep === 2) {
            const nextErrors = {
                ...validateMetadata(),
                ...validateFiles(data.files, data.category, false),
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
            ...validateFiles(data.files, data.category, true),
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
                            disabled={data.files.length === 0}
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
                                            updateMetadataField(
                                                'case_number',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() =>
                                            updateMetadataField(
                                                'case_number',
                                                normalizeSpaces(
                                                    data.case_number,
                                                ),
                                            )
                                        }
                                        maxLength={100}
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
                                            updateMetadataField(
                                                'evidence_number',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() =>
                                            updateMetadataField(
                                                'evidence_number',
                                                normalizeSpaces(
                                                    data.evidence_number,
                                                ),
                                            )
                                        }
                                        maxLength={100}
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
                                        updateMetadataField(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() =>
                                        updateMetadataField(
                                            'title',
                                            normalizeSpaces(data.title),
                                        )
                                    }
                                    maxLength={255}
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
                                        updateMetadataField(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() =>
                                        updateMetadataField(
                                            'description',
                                            normalizeSpaces(data.description),
                                        )
                                    }
                                    placeholder="Detailed description of the evidence"
                                    className="min-h-[100px]"
                                    maxLength={5000}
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
                                <select
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        updateMetadataField('category', value);
                                        setClientErrors((prev) => {
                                            const rest = clearErrors(prev, [
                                                'files',
                                                'file_hashes',
                                            ]);

                                            return {
                                                ...rest,
                                                ...validateFiles(
                                                    data.files,
                                                    value,
                                                    false,
                                                ),
                                            };
                                        });
                                    }}
                                    className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="">Select category</option>
                                    {EVIDENCE_CATEGORIES.map(
                                        ([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>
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
                                            updateMetadataField(
                                                'collected_date',
                                                e.target.value,
                                            )
                                        }
                                        min="1970-01-01T00:00"
                                        max={maxCollectionDate}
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
                                            updateMetadataField(
                                                'collected_by',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() =>
                                            updateMetadataField(
                                                'collected_by',
                                                normalizeSpaces(
                                                    data.collected_by,
                                                ),
                                            )
                                        }
                                        maxLength={255}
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
                                        updateMetadataField(
                                            'collected_location',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() =>
                                        updateMetadataField(
                                            'collected_location',
                                            normalizeSpaces(
                                                data.collected_location,
                                            ),
                                        )
                                    }
                                    maxLength={500}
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
                                        updateMetadataField(
                                            'device_info',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() =>
                                        updateMetadataField(
                                            'device_info',
                                            normalizeSpaces(data.device_info),
                                        )
                                    }
                                    maxLength={500}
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
                                        updateMetadataField(
                                            'notes',
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() =>
                                        updateMetadataField(
                                            'notes',
                                            normalizeSpaces(data.notes),
                                        )
                                    }
                                    placeholder="Any additional information"
                                    rows={3}
                                    maxLength={2000}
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
