<?php

namespace Codava\PaymentIcons;

use InvalidArgumentException;

class UnknownIcon extends InvalidArgumentException
{
    public static function named(string $name): self
    {
        return new self("Unknown payment icon \"{$name}\".");
    }
}
