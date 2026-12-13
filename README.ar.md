<div dir="rtl">

# أيقونات الدفع من كودافا

[English](README.md) · [تصفح الأيقونات](https://codavaio.github.io/payment-icons/) · [اطلب أيقونة](https://github.com/codavaio/payment-icons/issues/new?template=request-icon.yml)

مكتبة مفتوحة لأيقونات طرق الدفع في **اليمن والمنطقة العربية**: البنوك وتطبيقاتها، والمحافظ،
وشبكات الحوالات، وبوابات الدفع، والبطاقات الدولية، وطرق الدفع العامة. لكل أيقونة **اسم عربي
وإنجليزي** ومصدر موثق، وكلها على لوحة موحدة 512 × 512 فتصطف الشعارات دون تعديل يدوي.

| المجموعة | العدد |
| --- | --- |
| اليمن: بنوك، تطبيقات بنوك، محافظ، شبكات حوالات، بوابات، خدمات دفع | 120 |
| دولية: بطاقات، محافظ وتحويلات | 21 |
| طرق عامة: نقدًا، تحويل بنكي، الدفع عند الاستلام، QR، نقاط البيع… | 13 |

الصيغ: **WebP** و**PNG** بمقاسات 32 و64 و128 و256 و512 لكل أيقونة، و**SVG** حيث يتوفر مصدر
متجهي حقيقي فقط؛ لا نغلف صورًا نقطية داخل SVG.

## الاستخدام

### HTML مباشرة عبر CDN

</div>

```html
<img
  src="https://cdn.codava.io/payment-icons/1/yemen/wallets/jaib-64.webp"
  srcset="https://cdn.codava.io/payment-icons/1/yemen/wallets/jaib-128.webp 2x"
  alt="محفظة جيب" width="48" height="48" style="object-fit: contain">
```

<div dir="rtl">

نمط الرابط: `https://cdn.codava.io/payment-icons/{version}/{region}/{category}/{slug}[-{size}].{webp|png|svg}`،
وبدون لاحقة المقاس تحصل على 512 بكسل. `{version}` إما الإصدار الرئيسي (`1` ويتبع كل إصدارات 1.x)
أو إصدار محدد (`1.0.0` ولا يتغير أبدًا). وكل إصدار متاح أيضًا عبر jsDelivr من npm:
`https://cdn.jsdelivr.net/npm/@codavaio/payment-icons@1/icons/…`. تجد كل الأسماء في [موقع الأيقونات](https://codavaio.github.io/payment-icons/)
أو في `catalog.json`.

### JavaScript وVue وReact

</div>

```sh
npm install @codavaio/payment-icons        # الحزمة الأساسية
npm install @codavaio/payment-icons-vue    # مكون Vue 3
npm install @codavaio/payment-icons-react  # مكون React
```

```js
import { iconUrl, searchIcons } from '@codavaio/payment-icons';

iconUrl('jaib', { size: 64 });
searchIcons('كريمي', { region: 'yemen' });
```

```vue
<PaymentIcon name="jawali" :size="40" locale="ar" />
```

<div dir="rtl">

### Laravel

</div>

```sh
composer require codavaio/payment-icons
```

```blade
<x-payment-icon name="floosak" :size="40" />
```

<div dir="rtl">

النص البديل `alt` يتبع لغة التطبيق `app()->getLocale()`. لاستضافة الأيقونات على CDN خاص بك انشر
ملف الإعداد عبر `php artisan vendor:publish --tag=payment-icons-config` وعدّل `base_url`.

### التنزيل

كل [إصدار على GitHub](https://github.com/codavaio/payment-icons/releases) يحتوي ملف ZIP بكل الصيغ
والمقاسات، مع `catalog.json` و`catalog.csv` (يفتح في Excel بالأسماء العربية).

## الترخيص والعلامات التجارية

- الكود وأدوات البناء وبيانات الفهرس والأيقونات التي صممتها كودافا: **MIT**.
- الأيقونات المأخوذة من مكتبات مفتوحة أخرى تحتفظ بتراخيصها ([NOTICE](NOTICE)).
- **شعارات البنوك والمحافظ والبطاقات علامات تجارية لأصحابها**، أُدرجت لتعرض التطبيقات طرق الدفع
  التي تقبلها. اقرأ [TRADEMARKS.md](TRADEMARKS.md) ولا توحِ بأي تأييد.
- وجود أيقونة هنا لا يثبت أن الخدمة متاحة أو مربوطة في أي تطبيق.

لأصحاب العلامات: أرسلوا شعارًا رسميًا، أو اطلبوا تصحيحًا أو حذفًا عبر
[نموذج أصحاب العلامات](https://github.com/codavaio/payment-icons/issues/new?template=brand-owner.yml).

## المساهمة

الأيقونة الجديدة تحتاج مصدرًا رسميًا منشورًا. راجع [CONTRIBUTING.md](CONTRIBUTING.md).

من تطوير [كودافا](https://codava.io).

</div>
