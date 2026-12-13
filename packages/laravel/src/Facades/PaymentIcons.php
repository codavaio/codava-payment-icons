<?php

namespace Codava\PaymentIcons\Facades;

use Codava\PaymentIcons\Catalog;
use Illuminate\Support\Facades\Facade;

/**
 * @method static string version()
 * @method static list<array<string, mixed>> all()
 * @method static bool has(string $name)
 * @method static array<string, mixed>|null find(string $name)
 * @method static array<string, mixed> get(string $name)
 * @method static string path(string $name, ?string $format = null, int $size = 512)
 * @method static string url(string $name, ?string $format = null, int $size = 512)
 * @method static string label(string $name, ?string $locale = null)
 *
 * @see Catalog
 */
class PaymentIcons extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return Catalog::class;
    }
}
