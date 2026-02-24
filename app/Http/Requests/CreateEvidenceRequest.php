<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateEvidenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'files'              => ['required', 'array', 'min:1', 'max:5'],
            'files.*'            => ['required', 'file', 'max:2097152'],
            'file_hashes'        => ['required', 'array', 'min:1', 'max:5'],
            'file_hashes.*'      => ['required', 'string', 'size:64'],
            'case_number'        => ['required', 'string', 'max:100'],
            'evidence_number'    => ['nullable', 'string', 'max:100', 'unique:evidence,evidence_number'],
            'title'              => ['required', 'string', 'max:255'],
            'description'        => ['required', 'string', 'max:5000'],
            'category'           => ['required', 'string', 'in:digital_image,video,document,audio,disk_image,mobile_data,network_capture,other'],
            'collected_date'     => ['required', 'date', 'before_or_equal:now'],
            'collected_location' => ['required', 'string', 'max:500'],
            'collected_by'       => ['required', 'string', 'max:255'],
            'device_info'        => ['nullable', 'string', 'max:500'],
            'notes'              => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'files.required'                 => 'At least one evidence file is required.',
            'files.max'                      => 'You may upload a maximum of 5 files.',
            'files.*.max'                    => 'Each file must not exceed 2 GB.',
            'file_hashes.*.size'             => 'Each file hash must be a valid SHA-256 hex string (64 characters).',
            'case_number.required'           => 'A case number is required.',
            'title.required'                 => 'An evidence title is required.',
            'description.required'           => 'A description is required.',
            'category.in'                    => 'The selected evidence category is invalid.',
            'collected_date.required'        => 'A collection date is required.',
            'collected_date.before_or_equal' => 'The collection date cannot be in the future.',
            'collected_location.required'    => 'A collection location is required.',
            'collected_by.required'          => 'The collector name or ID is required.',
            'evidence_number.unique'         => 'This evidence number is already in use.',
        ];
    }
}
