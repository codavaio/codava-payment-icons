<?php

use Codava\PaymentIcons\Catalog;

if (! function_exists('payment_icon_url')) {
    function payment_icon_url(string $name, ?string $format = null, int $size = 512): string
    {
        return app(Catalog::class)->url($name, $format, $size);
    }
}
