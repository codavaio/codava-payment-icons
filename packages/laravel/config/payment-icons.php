<?php

return [

    /*
     * Where icon files are served from. Point this at your own CDN, or at
     * asset('vendor/payment-icons') after copying the release ZIP's icons folder there.
     */
    'base_url' => env('PAYMENT_ICONS_BASE_URL', 'https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons'),

    // webp, png or svg. Icons without a true vector fall back to webp when svg is requested.
    'format' => env('PAYMENT_ICONS_FORMAT', 'webp'),

    // Default display size in CSS pixels.
    'size' => 48,

    // Throw on unknown icon names. Null follows app.debug.
    'strict' => env('PAYMENT_ICONS_STRICT'),

];
