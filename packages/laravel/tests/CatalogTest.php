<?php

namespace Codava\PaymentIcons\Tests;

use Codava\PaymentIcons\Catalog;
use Codava\PaymentIcons\Facades\PaymentIcons;
use Codava\PaymentIcons\UnknownIcon;
use InvalidArgumentException;

class CatalogTest extends TestCase
{
    private const CDN = 'https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons';

    public function test_it_loads_the_generated_catalog(): void
    {
        $catalog = app(Catalog::class);

        $this->assertGreaterThan(100, count($catalog->all()));
        $this->assertTrue($catalog->has('jaib'));
        $this->assertFalse($catalog->has('mada'));
        $this->assertSame('جيب', $catalog->get('jaib')['name']['ar']);
    }

    public function test_it_builds_raster_urls_rounded_up_to_an_available_size(): void
    {
        $this->assertSame(self::CDN.'/yemen/wallets/jaib.webp', payment_icon_url('jaib'));
        $this->assertSame(self::CDN.'/yemen/wallets/jaib-64.webp', payment_icon_url('jaib', size: 48));
        $this->assertSame(self::CDN.'/yemen/wallets/jaib-128.png', payment_icon_url('jaib', 'png', 100));
        $this->assertSame(self::CDN.'/yemen/wallets/jaib.png', payment_icon_url('jaib', 'png', 2000));
    }

    public function test_svg_is_used_only_when_a_true_vector_exists(): void
    {
        $this->assertSame(self::CDN.'/international/brands/visa.svg', PaymentIcons::url('visa', 'svg'));
        $this->assertSame(self::CDN.'/yemen/wallets/jaib.webp', PaymentIcons::url('jaib', 'svg'));
    }

    public function test_base_url_is_configurable(): void
    {
        config(['payment-icons.base_url' => 'https://icons.example.test/pi/']);
        $this->app->forgetInstance(Catalog::class);

        $this->assertSame('https://icons.example.test/pi/yemen/wallets/jaib.webp', payment_icon_url('jaib'));
    }

    public function test_labels_follow_the_application_locale(): void
    {
        app()->setLocale('ar');
        $this->assertSame('جيب', PaymentIcons::label('jaib'));

        app()->setLocale('en');
        $this->assertSame('Jaib', PaymentIcons::label('jaib'));
    }

    public function test_unknown_names_and_formats_are_rejected(): void
    {
        $this->expectException(UnknownIcon::class);
        payment_icon_url('not-a-real-icon');
    }

    public function test_unsupported_formats_are_rejected(): void
    {
        $this->expectException(InvalidArgumentException::class);
        payment_icon_url('jaib', 'gif');
    }
}
