<?php

return [
    /**
     * Control if the seeder should create a user per role while seeding the data.
     */
    'create_users' => false,

    /**
     * Control if all the laratrust tables should be truncated before running the seeder.
     */
    'truncate_tables' => true,

    'roles_structure' => [

    'admin' => [
        'evidence'  => 'c,r,u,d',
        'users'     => 'c,r,u,d',
        'verify'    => 'r',
        'profile'   => 'r,u',
    ],

    'investigator' => [
        'evidence'  => 'c,r,u',
        'verify'    => 'r',
        'profile'   => 'r,u',
    ],

    'forensic_analyst' => [
        'evidence'  => 'r',
        'verify'    => 'r',
        'profile'   => 'r,u',
    ],

    'legal_counsel' => [
        'evidence'  => 'r',
        'verify'    => 'r',
        'profile'   => 'r,u',
    ],

],

    'permissions_map' => [
        'c' => 'create',
        'r' => 'read',
        'u' => 'update',
        'd' => 'delete',
    ],
];
