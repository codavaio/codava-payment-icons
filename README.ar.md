<div dir="rtl">

# أيقونات الدفع من كودافا

[English](README.md) · [تصفح الأيقونات](https://codavaio.github.io/codava-payment-icons/) · [اطلب أيقونة](https://github.com/codavaio/codava-payment-icons/issues/new?template=request-icon.yml)

**أيقونات الدفع من كودافا** مكتبة مجانية مفتوحة المصدر لشعارات طرق الدفع في **اليمن والمنطقة العربية**:
البنوك اليمنية وتطبيقاتها، والمحافظ الإلكترونية (جيب، فلوسك، جوالي، ون كاش، الكريمي جوال…)،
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
  src="https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons/yemen/wallets/jaib-64.webp"
  srcset="https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@1/icons/yemen/wallets/jaib-128.webp 2x"
  alt="محفظة جيب" width="48" height="48" style="object-fit: contain">
```

<div dir="rtl">

تُقدَّم الأيقونات عبر [jsDelivr](https://www.jsdelivr.com/package/npm/@codavaio/codava-payment-icons)
مباشرة من حزمة npm، مجانًا ودون تسجيل.

نمط الرابط: `https://cdn.jsdelivr.net/npm/@codavaio/codava-payment-icons@{version}/icons/{region}/{category}/{slug}[-{size}].{webp|png|svg}`،
وبدون لاحقة المقاس تحصل على 512 بكسل. `{version}` إما الإصدار الرئيسي (`1` ويلتقط إصدارات 1.x الجديدة
بعد تحديث ذاكرة jsDelivr المؤقتة) أو إصدار محدد (`1.0.0` ولا يتغير أبدًا). تجد كل الأسماء في
[موقع الأيقونات](https://codavaio.github.io/codava-payment-icons/) أو في `catalog.json`.

### JavaScript وVue وReact

</div>

```sh
npm install @codavaio/codava-payment-icons        # الحزمة الأساسية
npm install @codavaio/codava-payment-icons-vue    # مكون Vue 3
npm install @codavaio/codava-payment-icons-react  # مكون React
```

<div dir="rtl">

تعمل الحزم أيضًا مع pnpm وYarn لأنها منشورة على سجل npm: استبدل `npm install` بـ `pnpm add`
أو `yarn add` في كل الأوامر (أو `bun add` مع Bun).

</div>

```js
import { iconUrl, searchIcons } from '@codavaio/codava-payment-icons';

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

كل [إصدار على GitHub](https://github.com/codavaio/codava-payment-icons/releases) يحتوي ملف ZIP بكل الصيغ
والمقاسات، مع `catalog.json` و`catalog.csv` (يفتح في Excel بالأسماء العربية).

## أسئلة شائعة

**كيف أضيف شعارات البنوك والمحافظ اليمنية إلى صفحة الدفع؟**
استخدم وسم `<img>` يشير إلى jsDelivr (انظر أعلاه)، أو ثبّت الحزمة
`@codavaio/codava-payment-icons` واستدعِ `iconUrl('jaib')`. مكونات Vue وReact وLaravel تتولى
المقاس والنص البديل والأسماء العربية والإنجليزية.

**هل تعمل مع pnpm وYarn؟**
نعم. الحزم منشورة على سجل npm، فيعمل الأمران `pnpm add @codavaio/codava-payment-icons`
و`yarn add @codavaio/codava-payment-icons`، وكذلك Bun. وحزمتا Vue وReact تثبّتان الحزمة الأساسية تلقائيًا.

**ما طرق الدفع اليمنية المتوفرة؟**
البنوك وتطبيقاتها، والمحافظ الإلكترونية مثل جيب وفلوسك وجوالي وون كاش والكريمي جوال، وشبكات
الحوالات، وبوابات الدفع والمقسمات، إضافة إلى Visa وMastercard وغيرها من العلامات الدولية.
[تصفح القائمة كاملة](https://codavaio.github.io/codava-payment-icons/).

**ما الصيغ والمقاسات؟**
WebP وPNG بمقاسات 32 و64 و128 و256 و512 بكسل لكل أيقونة، وSVG متى وُجد مصدر متجهي حقيقي،
وكلها على لوحة موحدة 512 × 512.

**هل يمكن استخدامها مجانًا في مشروع تجاري؟**
الكود والبيانات والأيقونات التي صممتها كودافا مرخصة بـ MIT. أما شعارات البنوك والمحافظ والبطاقات
فعلامات تجارية لأصحابها: استخدمها فقط لتعريف طرق الدفع التي تقبلها ودون تعديل.

**لم أجد بنكًا أو محفظة، كيف أطلب إضافتها؟**
[اطلب أيقونة](https://github.com/codavaio/codava-payment-icons/issues/new?template=request-icon.yml)
مع رابط لمصدر رسمي منشور.

## الترخيص والعلامات التجارية

- الكود وأدوات البناء وبيانات الفهرس والأيقونات التي صممتها كودافا: **MIT**.
- الأيقونات المأخوذة من مكتبات مفتوحة أخرى تحتفظ بتراخيصها ([NOTICE](NOTICE)).
- **شعارات البنوك والمحافظ والبطاقات علامات تجارية لأصحابها**، أُدرجت لتعرض التطبيقات طرق الدفع
  التي تقبلها. اقرأ [TRADEMARKS.md](TRADEMARKS.md) ولا توحِ بأي تأييد.
- وجود أيقونة هنا لا يثبت أن الخدمة متاحة أو مربوطة في أي تطبيق.

لأصحاب العلامات: أرسلوا شعارًا رسميًا، أو اطلبوا تصحيحًا أو حذفًا عبر
[نموذج أصحاب العلامات](https://github.com/codavaio/codava-payment-icons/issues/new?template=brand-owner.yml).

## المساهمة

الأيقونة الجديدة تحتاج مصدرًا رسميًا منشورًا. راجع [CONTRIBUTING.md](CONTRIBUTING.md).

من تطوير [كودافا](https://codava.io).

</div>
