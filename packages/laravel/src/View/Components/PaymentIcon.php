<?php

namespace Codava\PaymentIcons\View\Components;

use Codava\PaymentIcons\Catalog;
use Codava\PaymentIcons\UnknownIcon;
use Illuminate\Contracts\View\View;
use Illuminate\View\Component;

class PaymentIcon extends Component
{
    public ?string $slug = null;

    public string $src = '';

    public ?string $srcset = null;

    public string $label = '';

    public int $px;

    public function __construct(
        Catalog $catalog,
        public string $name,
        int|string|null $size = null,
        ?string $format = null,
        ?string $alt = null,
        ?string $locale = null,
    ) {
        $this->px = (int) ($size ?? config('payment-icons.size', 48));
        $icon = $catalog->find($name);

        if ($icon === null) {
            if (config('payment-icons.strict') ?? config('app.debug')) {
                throw UnknownIcon::named($name);
            }

            return;
        }

        $this->slug = $icon['slug'];
        $this->src = $catalog->url($this->slug, $format, $this->px);
        $retina = $catalog->url($this->slug, $format, $this->px * 2);
        $this->srcset = str_ends_with($this->src, '.svg') || $retina === $this->src
            ? null
            : "{$this->src} 1x, {$retina} 2x";
        $this->label = $alt ?? $catalog->label($this->slug, $locale);
    }

    public function shouldRender(): bool
    {
        return $this->slug !== null;
    }

    public function render(): View
    {
        return view('payment-icons::components.payment-icon');
    }
}
