<?php

namespace Codava\PaymentIcons\Tests;

use Codava\PaymentIcons\PaymentIconsServiceProvider;
use Orchestra\Testbench\TestCase as Orchestra;

abstract class TestCase extends Orchestra
{
    protected function getPackageProviders($app): array
    {
        return [PaymentIconsServiceProvider::class];
    }
}
