<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class CreateEvidenceRequest extends FormRequest
{
    private const ALLOWED_EXTENSIONS = [
        'pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'csv', 'xls', 'xlsx', 'ppt', 'pptx',
        'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'heic',
        'mp4', 'mov', 'avi', 'mkv', 'webm', '3gp',
        'mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac',
        'dd', 'e01', 'raw', 'img', 'iso', 'aff',
        'pcap', 'pcapng', 'cap',
        'zip', 'tar', 'gz', '7z', 'rar',
        'db', 'sqlite', 'sqlite3', 'log', 'json', 'xml',
    ];

    private const CATEGORY_EXTENSIONS = [
        'digital_image' => ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tif', 'tiff', 'heic'],
        'video' => ['mp4', 'mov', 'avi', 'mkv', 'webm', '3gp'],
        'document' => ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'csv', 'xls', 'xlsx', 'ppt', 'pptx', 'json', 'xml'],
        'audio' => ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac'],
        'disk_image' => ['dd', 'e01', 'raw', 'img', 'iso', 'aff'],
        'network_capture' => ['pcap', 'pcapng', 'cap'],
        'mobile_data' => ['zip', 'tar', 'gz', '7z', 'rar', 'db', 'sqlite', 'sqlite3', 'log', 'json', 'xml'],
    ];

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'case_number' => $this->normalizeText($this->input('case_number')),
            'evidence_number' => $this->normalizeText($this->input('evidence_number')),
            'title' => $this->normalizeText($this->input('title')),
            'description' => $this->normalizeText($this->input('description')),
            'collected_location' => $this->normalizeText($this->input('collected_location')),
            'collected_by' => $this->normalizeText($this->input('collected_by')),
            'device_info' => $this->normalizeText($this->input('device_info')),
            'notes' => $this->normalizeText($this->input('notes')),
        ]);
    }

    public function rules(): array
    {
        return [
            'files'              => ['required', 'array', 'min:1', 'max:5'],
            'files.*'            => ['required', 'file', 'max:2097152'],
            'file_hashes'        => ['required', 'array', 'min:1', 'max:5'],
            'file_hashes.*'      => ['required', 'string', 'size:64', 'regex:/\A[a-fA-F0-9]{64}\z/', 'distinct'],
            'case_number'        => ['required', 'string', 'min:3', 'max:100', 'regex:/\A[A-Za-z0-9][A-Za-z0-9._\/ -]*\z/'],
            'evidence_number'    => ['nullable', 'string', 'min:3', 'max:100', 'regex:/\A[A-Za-z0-9][A-Za-z0-9._\/ -]*\z/', 'unique:evidence,evidence_number'],
            'title'              => ['required', 'string', 'min:3', 'max:255'],
            'description'        => ['required', 'string', 'min:10', 'max:5000'],
            'category'           => ['required', 'string', 'in:digital_image,video,document,audio,disk_image,mobile_data,network_capture,other'],
            'collected_date'     => ['required', 'date', 'after_or_equal:1970-01-01', 'before_or_equal:now'],
            'collected_location' => ['required', 'string', 'min:3', 'max:500', 'regex:/\A[\pL\pN .,\x27()#&\/-]+\z/u'],
            'collected_by'       => ['required', 'string', 'min:2', 'max:255', 'regex:/\A[\pL\pN .,\x27\/-]+\z/u'],
            'device_info'        => ['nullable', 'string', 'max:500'],
            'notes'              => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $files = $this->file('files', []);
            $hashes = $this->input('file_hashes', []);
            $category = (string) $this->input('category', '');
            $seenHashes = [];

            if (count($files) !== count($hashes)) {
                $validator->errors()->add('file_hashes', 'Every uploaded file must have exactly one matching SHA-256 hash.');
            }

            foreach ($files as $index => $file) {
                if (! $file || ! $file->isValid()) {
                    $validator->errors()->add("files.{$index}", 'This file could not be uploaded cleanly. Please choose it again.');
                    continue;
                }

                $originalName = $file->getClientOriginalName();
                $extension = strtolower($file->getClientOriginalExtension());

                if ($file->getSize() <= 0) {
                    $validator->errors()->add("files.{$index}", 'Empty evidence files are not allowed.');
                }

                if (strlen($originalName) > 255 || preg_match('/[\/\\\\\x00-\x1F\x7F]/', $originalName)) {
                    $validator->errors()->add("files.{$index}", 'File names must be under 255 characters and cannot contain path or control characters.');
                }

                if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
                    $validator->errors()->add("files.{$index}", "The file type .{$extension} is not supported for evidence upload.");
                }

                if (isset(self::CATEGORY_EXTENSIONS[$category]) && ! in_array($extension, self::CATEGORY_EXTENSIONS[$category], true)) {
                    $validator->errors()->add(
                        "files.{$index}",
                        "This file type does not match the selected {$category} evidence category."
                    );
                }

                $clientHash = strtolower((string) ($hashes[$index] ?? ''));
                $serverHash = hash_file('sha256', $file->getRealPath());

                if ($clientHash && $serverHash !== $clientHash) {
                    $validator->errors()->add("file_hashes.{$index}", 'The submitted file hash does not match the uploaded file.');
                }

                if (isset($seenHashes[$serverHash])) {
                    $validator->errors()->add("files.{$index}", 'Duplicate evidence files are not allowed in the same upload.');
                }

                $seenHashes[$serverHash] = true;
            }
        });
    }

    public function messages(): array
    {
        return [
            'files.required'                 => 'At least one evidence file is required.',
            'files.max'                      => 'You may upload a maximum of 5 files.',
            'files.*.max'                    => 'Each file must not exceed 2 GB.',
            'file_hashes.*.size'             => 'Each file hash must be a valid SHA-256 hex string (64 characters).',
            'file_hashes.*.regex'            => 'Each file hash must contain only SHA-256 hex characters.',
            'file_hashes.*.distinct'         => 'Duplicate file hashes are not allowed in the same upload.',
            'case_number.required'           => 'A case number is required.',
            'case_number.regex'              => 'The case number may only contain letters, numbers, spaces, dots, dashes, underscores, and slashes.',
            'title.required'                 => 'An evidence title is required.',
            'title.min'                      => 'The evidence title must be at least 3 characters.',
            'description.required'           => 'A description is required.',
            'description.min'                => 'The description must be at least 10 characters.',
            'category.in'                    => 'The selected evidence category is invalid.',
            'collected_date.required'        => 'A collection date is required.',
            'collected_date.after_or_equal'  => 'The collection date is too old to be valid.',
            'collected_date.before_or_equal' => 'The collection date cannot be in the future.',
            'collected_location.required'    => 'A collection location is required.',
            'collected_location.min'         => 'The collection location must be at least 3 characters.',
            'collected_location.regex'       => 'The collection location contains unsupported characters.',
            'collected_by.required'          => 'The collector name or ID is required.',
            'collected_by.min'               => 'The collector name or ID must be at least 2 characters.',
            'collected_by.regex'             => 'The collector name or ID may only contain letters, numbers, spaces, dots, commas, apostrophes, dashes, and slashes.',
            'evidence_number.unique'         => 'This evidence number is already in use.',
            'evidence_number.regex'          => 'The evidence number may only contain letters, numbers, spaces, dots, dashes, underscores, and slashes.',
        ];
    }

    private function normalizeText(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        return preg_replace('/\s+/', ' ', trim($value));
    }
}
