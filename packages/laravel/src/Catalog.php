<?php

namespace Codava\PaymentIcons;

use InvalidArgumentException;

class Catalog
{
    public const SIZES = [32, 64, 128, 256, 512];

    /** @var array<string, array<string, mixed>> */
    private array $index = [];

    /** @var list<array<string, mixed>> */
    private array $icons;

    private string $version;

    public function __construct(string $catalogPath, private string $baseUrl, private string $defaultFormat = 'webp')
    {
        /** @var array{version: string, icons: list<array<string, mixed>>} $data */
        $data = json_decode((string) file_get_contents($catalogPath), true, flags: JSON_THROW_ON_ERROR);

        $this->version = $data['version'];
        $this->icons = $data['icons'];

        foreach ($this->icons as $icon) {
            $this->index[$icon['slug']] = $icon;
            foreach ($icon['aliases'] as $alias) {
                $this->index[$alias] = $icon;
            }
        }
    }

    public function version(): string
    {
        return $this->version;
    }

    /** @return list<array<string, mixed>> */
    public function all(): array
    {
        return $this->icons;
    }

    public function has(string $name): bool
    {
        return isset($this->index[$name]);
    }

    /** @return array<string, mixed>|null */
    public function find(string $name): ?array
    {
        return $this->index[$name] ?? null;
    }

    /** @return array<string, mixed> */
    public function get(string $name): array
    {
        return $this->find($name) ?? throw UnknownIcon::named($name);
    }

    public static function rasterSizeFor(int $size): int
    {
        foreach (self::SIZES as $available) {
            if ($available >= $size) {
                return $available;
            }
        }

        return 512;
    }

    public function path(string $name, ?string $format = null, int $size = 512): string
    {
        $icon = $this->get($name);
        $format ??= $this->defaultFormat;

        if ($format === 'svg') {
            if (in_array('svg', $icon['formats'], true)) {
                return "{$icon['path']}.svg";
            }
            $format = 'webp';
        }

        if (! in_array($format, ['webp', 'png'], true)) {
            throw new InvalidArgumentException("Unsupported payment icon format \"{$format}\".");
        }

        $px = self::rasterSizeFor($size);

        return $px === 512 ? "{$icon['path']}.{$format}" : "{$icon['path']}-{$px}.{$format}";
    }

    public function url(string $name, ?string $format = null, int $size = 512): string
    {
        return rtrim($this->baseUrl, '/').'/'.$this->path($name, $format, $size);
    }

    public function label(string $name, ?string $locale = null): string
    {
        $icon = $this->get($name);
        $locale ??= app()->getLocale();

        return str_starts_with($locale, 'ar') ? $icon['name']['ar'] : $icon['name']['en'];
    }
}
