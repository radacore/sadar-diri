<?php

/*
 * Hanya menimpa kunci `pages`; kunci lain tetap memakai bawaan paket
 * (mergeConfigFrom menggabungkan per kunci teratas).
 *
 * Bawaan paket mencari halaman di resources/js/pages (huruf kecil), sedangkan
 * proyek ini memakai resources/js/Pages. Di macOS keduanya sama, tetapi di
 * Linux (CI/produksi) assertInertia gagal menemukan komponen.
 */
return [

    'pages' => [

        'ensure_pages_exist' => false,

        'paths' => [
            resource_path('js/Pages'),
        ],

        'extensions' => ['js', 'jsx', 'ts', 'tsx'],

    ],

];
