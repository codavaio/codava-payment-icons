<?php

namespace Codava\PaymentIcons\Tests;

use Codava\PaymentIcons\UnknownIcon;
use Illuminate\Support\Facades\Blade;
use Illuminate\View\ViewException;

class PaymentIconComponentTest extends TestCase
{
    public function test_it_renders_a_sized_image_with_a_retina_source(): void
    {
        $html = Blade::render('<x-payment-icon name="jaib" :size="40" class="rounded" />');

        $this->assertStringContainsString('src="https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons/yemen/wallets/jaib-64.webp"', $html);
        $this->assertStringContainsString('jaib-128.webp 2x', $html);
        $this->assertStringContainsString('width="40" height="40"', $html);
        $this->assertStringContainsString('class="rounded"', $html);
        $this->assertStringContainsString('data-payment-icon="jaib"', $html);
    }

    public function test_alt_text_follows_the_locale_unless_given(): void
    {
        app()->setLocale('ar');
        $this->assertStringContainsString('alt="جيب"', Blade::render('<x-payment-icon name="jaib" />'));
        $this->assertStringContainsString('alt="Pay with Jaib"', Blade::render('<x-payment-icon name="jaib" locale="ar" alt="Pay with Jaib" />'));
    }

    public function test_svg_output_has_no_srcset(): void
    {
        $html = Blade::render('<x-payment-icon name="visa" format="svg" />');

        $this->assertStringContainsString('visa.svg"', $html);
        $this->assertStringNotContainsString('srcset', $html);
    }

    public function test_unknown_icons_throw_in_strict_mode(): void
    {
        config(['payment-icons.strict' => true]);

        try {
            Blade::render('<x-payment-icon name="nope" />');
            $this->fail('Expected an unknown icon to throw.');
        } catch (ViewException $e) {
            $this->assertInstanceOf(UnknownIcon::class, $e->getPrevious());
        }
    }

    public function test_unknown_icons_render_nothing_outside_strict_mode(): void
    {
        config(['payment-icons.strict' => false]);

        $this->assertSame('', trim(Blade::render('<x-payment-icon name="nope" />')));
    }
}
