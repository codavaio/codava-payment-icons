<?php

namespace Codava\PaymentIcons;

use Codava\PaymentIcons\View\Components\PaymentIcon;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class PaymentIconsServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/payment-icons.php', 'payment-icons');

        $this->app->singleton(Catalog::class, fn ($app) => new Catalog(
            __DIR__.'/../resources/catalog.json',
            (string) $app['config']->get('payment-icons.base_url'),
            (string) $app['config']->get('payment-icons.format', 'webp'),
        ));
    }

    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'payment-icons');
        Blade::component('payment-icon', PaymentIcon::class);

        if ($this->app->runningInConsole()) {
            $this->publishes([
                __DIR__.'/../config/payment-icons.php' => config_path('payment-icons.php'),
            ], 'payment-icons-config');
        }
    }
}
