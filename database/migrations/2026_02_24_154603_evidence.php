<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evidence', function (Blueprint $table) {
            $table->id();

            // Case / evidence identifiers
            $table->string('case_number', 100)->index();
            $table->string('evidence_number', 100)->unique();

            // Core metadata
            $table->string('title');
            $table->text('description');
            $table->string('category', 50);

            // Collection details
            $table->dateTime('collected_date');
            $table->string('collected_location', 500);
            $table->string('collected_by', 255);

            // Files stored as JSON array:
            // [{ original_name, stored_path, mime_type, size, sha256_hash }, ...]
            $table->json('files');

            // Optional metadata: { device_info, hash_algorithm, notes }
            $table->json('metadata')->nullable();

            // Ownership
            $table->foreignId('uploaded_by')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            // Blockchain registration
            $table->enum('status', ['pending_blockchain', 'registered', 'failed'])
                  ->default('pending_blockchain')
                  ->index();
            $table->string('blockchain_tx_hash')->nullable()->unique();
            $table->dateTime('blockchain_registered_at')->nullable();

            $table->timestamps();
            $table->softDeletes(); // preserve records; evidence must not be hard-deleted
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evidence');
    }
};
