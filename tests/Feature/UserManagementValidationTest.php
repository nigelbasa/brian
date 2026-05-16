<?php

use App\Models\Role;
use App\Models\User;

function createRole(string $name = 'admin'): Role
{
    return Role::create([
        'name' => $name,
        'display_name' => ucwords(str_replace('_', ' ', $name)),
        'description' => ucwords(str_replace('_', ' ', $name)),
    ]);
}

function validUserPayload(array $overrides = []): array
{
    return [
        'name' => 'Jane Investigator',
        'national_id' => '12-1234567 A 12',
        'email' => 'jane.investigator@example.test',
        'phone' => '+263 77 123 4567',
        'department' => 'Digital Forensics',
        'status' => 'active',
        'role' => 'admin',
        'password' => 'StrongPass1!',
        ...$overrides,
    ];
}

test('user creation rejects malformed identity and contact fields', function () {
    createRole();
    $this->withoutMiddleware();

    $this->from('/users')
        ->post(route('users.store'), validUserPayload([
            'name' => 'J',
            'national_id' => 'bad###id',
            'email' => 'not-an-email',
            'phone' => 'phone me maybe',
            'department' => 'Ops <script>',
            'password' => 'weak',
        ]))
        ->assertRedirect('/users')
        ->assertSessionHasErrors([
            'name',
            'national_id',
            'email',
            'phone',
            'department',
            'password',
        ]);

    expect(User::count())->toBe(0);
});

test('user creation normalizes email national id and spacing', function () {
    createRole();
    $this->withoutMiddleware();

    $this->post(route('users.store'), validUserPayload([
        'name' => '  Jane   Investigator  ',
        'national_id' => ' 12-1234567 a 12 ',
        'email' => '  JANE.INVESTIGATOR@EXAMPLE.TEST  ',
        'phone' => ' +263   77   123   4567 ',
        'department' => ' Digital   Forensics ',
    ]))
        ->assertRedirect(route('users.index'))
        ->assertSessionHasNoErrors();

    $user = User::firstOrFail();

    expect($user->name)->toBe('Jane Investigator');
    expect($user->national_id)->toBe('12-1234567 A 12');
    expect($user->email)->toBe('jane.investigator@example.test');
    expect($user->phone)->toBe('+263 77 123 4567');
    expect($user->department)->toBe('Digital Forensics');
});
