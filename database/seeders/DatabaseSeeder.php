<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Seeders\LaratrustSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();
        $this->call(LaratrustSeeder::class);

        $user = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'test@example.com',
            "national_id" => "000000N00",
            "phone" => "0123456789",
            "department" => "IT",
            "password" => bcrypt('password'),
        ]);
        $user->addRole("admin");
    }
}
