<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateEvidenceRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Files (up to 5, each up to 2GB)
            'files'                  => ['required', 'array', 'min:1', 'max:5'],
            'files.*'                => ['required', 'file', 'max:2097152'], // 2GB in KB

            // File hashes (one per file)
            'file_hashes'            => ['required', 'array', 'min:1', 'max:5'],
            'file_hashes.*'          => ['required', 'string', 'size:64'], // SHA-256 hex = 64 chars

            // Case / evidence identifiers
            'case_number'            => ['required', 'string', 'max:100'],
            'evidence_number'        => ['nullable', 'string', 'max:100', 'unique:evidence,evidence_number'],

            // Core metadata
            'title'                  => ['required', 'string', 'max:255'],
            'description'            => ['required', 'string', 'max:5000'],
            'category'               => ['required', 'string', 'in:digital_image,video,document,audio,disk_image,mobile_data,network_capture,other'],

            // Collection details
            'collected_date'         => ['required', 'date', 'before_or_equal:now'],
            'collected_location'     => ['required', 'string', 'max:500'],
            'collected_by'           => ['required', 'string', 'max:255'],

            // Optional nested metadata (sent as JSON string from the frontend)
            'metadata'               => ['nullable', 'string'],
        ];
    }

    /**
     * Custom error messages.
     */
    public function messages(): array
    {
        return [
            'files.required'          => 'At least one evidence file is required.',
            'files.max'               => 'You may upload a maximum of 5 files.',
            'files.*.max'             => 'Each file must not exceed 2 GB.',
            'file_hashes.*.size'      => 'Each file hash must be a valid SHA-256 hex string (64 characters).',
            'case_number.required'    => 'A case number is required.',
            'title.required'          => 'An evidence title is required.',
            'description.required'    => 'A description is required.',
            'category.in'             => 'The selected evidence category is invalid.',
            'collected_date.required' => 'A collection date is required.',
            'collected_date.before_or_equal' => 'The collection date cannot be in the future.',
            'collected_location.required'    => 'A collection location is required.',
            'collected_by.required'          => 'The collector name or ID is required.',
            'evidence_number.unique'         => 'This evidence number is already in use.',
        ];
    }

    /**
     * Decode the JSON metadata string after validation passes.
     */
    public function passedValidation(): void
    {
        if ($this->filled('metadata')) {
            $decoded = json_decode($this->input('metadata'), true);
            $this->merge(['metadata' => is_array($decoded) ? $decoded : []]);
        }
    }
}
