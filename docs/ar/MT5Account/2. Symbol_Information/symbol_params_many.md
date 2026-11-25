# استرجاع معلمات الرمز كاملة

> **الطلب:** استرجاع جميع معلمات الرمز دفعة واحدة (موصى به لجلب خصائص متعددة بكفاءة).

**معلومات API:**

* **واجهة المستوى المنخفض:** `MT5Account.symbol_params_many(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.AccountHelper`
* **تعريف Proto:** `SymbolParamsMany` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **الخدمة:** `mt5_term_api.AccountHelper`
* **الطريقة:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **عميل المستوى المنخفض (مولّد):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 الأساسيات

* **ما هي؟** تسترجع معلمات الرمز كاملة في استدعاء واحد (أكثر من 100 حقل تشمل الأسعار والسبريد والهامش ورسوم التبييت والأحجام).
* **لماذا تُستخدم؟** الطريقة الأكثر كفاءة لجلب خصائص متعددة؛ استدعاء واحد بدل عشرات `symbol_info_*` calls.
* **متى تُستخدم؟** استخدمها للحصول على معلومات الرمز كاملة، واستخدم `symbol_info_*` للخصائص المفردة المحددة فقط.

---

## 🎯 الغرض

استخدمها لاسترجاع بيانات الرموز بكفاءة:

* جلب جميع معلمات الرمز في استدعاء واحد فعّال
* استرجاع بيانات رمز محدد أو جميع الرموز
* إنشاء جداول شاملة لمقارنة الرموز
* حساب تكاليف التداول والهامش بكفاءة
* تصفية الرموز وترتيبها وفق معايير مختلفة
* استعراض قوائم الرموز الكبيرة باستخدام ترقيم الصفحات
* تجنب إجراء عدة استدعاءات RPC للرمز نفسه

---

## 📚 شرح تفصيلي

لشرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**-> [symbol_params_many — آلية العمل](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**رسالة الطلب:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**رسالة الرد:**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**بنية SymbolParameters:**

تحتوي رسالة `SymbolParameters` على **116 حقلًا** مصنفة حسب الفئة:

**1. بيانات الأسعار (9 حقول)**

- `bid`, `ask`, `last` - الأسعار الحالية
- `bid_high`, `bid_low` - نطاق سعر Bid
- `ask_high`, `ask_low` - نطاق سعر Ask
- `last_high`, `last_low` - نطاق آخر سعر

**2. بيانات الحجم (10 حقول)**

- `volume` و`volume_high` و`volume_low` — الحجم باللوت
- `volume_real`, `volume_high_real`, `volume_low_real` - الحجم الفعلي
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - قيود الحجم

**3. السبريد والدقة (4 حقول)**

- `spread` - السبريد الحالي بالنقاط
- `spread_float` - مؤشر السبريد المتغير
- `digits` - عدد المنازل العشرية
- `point` - قيمة النقطة

**4. معلمات العقد والتداول (10 حقول)**

- `trade_contract_size` - حجم العقد
- `trade_tick_size` - حجم tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - قيم tick

- `trade_accrued_interest` - الفائدة المستحقة
- `trade_face_value` - القيمة الاسمية
- `trade_liquidity_rate` - معدل السيولة
- `trade_stops_level`, `trade_freeze_level` - مستويات الوقف

**5. متطلبات الهامش (4 حقول)**

- `margin_initial`, `margin_maintenance` - الهامش الأولي وهامش الصيانة
- `margin_hedged` - هامش التحوط
- `margin_hedged_use_leg` - استخدام المركز الأكبر لحساب هامش التحوط

**6. بيانات رسوم التبييت (11 حقلًا)**

- `swap_long`, `swap_short` - رسوم التبييت للشراء والبيع
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - رسوم التبييت اليومية
- `swap_mode` - طريقة حساب رسوم التبييت
- `swap_rollover_3days` - يوم احتساب رسوم التبييت لثلاثة أيام

**7. إحصاءات الجلسة (14 حقلًا)**

- `session_volume`, `session_turnover`, `session_interest` - إجماليات الجلسة
- `session_buy_orders_volume`, `session_sell_orders_volume` - أحجام الأوامر
- `session_open`, `session_close`, `session_aw` - أسعار الجلسة
- `session_price_settlement` - سعر التسوية
- `session_price_limit_min`, `session_price_limit_max` - حدود الأسعار
- `session_deals` - عدد الصفقات
- `session_buy_orders`, `session_sell_orders` - أعداد الأوامر

**8. بيانات الخيارات (3 حقول)**

- `option_strike` - سعر التنفيذ
- `option_mode` - نمط الخيار
- `option_right` — نوع الحق (Call أو Put)

**9. مقاييس مقاييس Greeks والتسعير (8 حقول)**

- `price_theoretical` - السعر النظري
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - مقاييس Greeks
- `price_sensitivity` - حساسية السعر

**10. إحصاءات السوق (حقلان)**

- `price_change` - تغير السعر
- `price_volatility` - التقلب

**11. الطوابع الزمنية (8 حقول)**

- `time` و`time_msc` — وقت آخر تحديث حسب المنطقة الزمنية لخادم الوسيط
- `start_time` - وقت بدء التداول
- `expiration_time` - وقت انتهاء الصلاحية
- `time_utc`, `time_msc_utc` - وقت آخر تحديث بتوقيت UTC
- `start_time_utc`, `expiration_time_utc` - وقت بدء التداول وانتهاء الصلاحية بتوقيت UTC

**12. أنماط التداول (9 حقول)**

- `trade_calc_mode` - نمط الحساب
- `trade_mode` - نمط التداول
- `trade_exe_mode` - نمط التنفيذ
- `expiration_mode` - نمط انتهاء صلاحية الأمر
- `filling_mode` - نمط تعبئة الأمر
- `order_mode` - نمط الأمر
- `order_gtc_mode` - نمط GTC
- `chart_mode` - نمط الرسم البياني
- `ticks_book_depth` - عمق دفتر الأوامر

**13. المعرّفات والوصف (11 حقلًا)**

- `name` — اسم الرمز
- `sym_description` — وصف الرمز (اسم الحقل `sym_description` وليس `description`)
- `path` - مسار الرمز
- `currency_base`, `currency_profit`, `currency_margin` - العملات
- `isin` - رمز ISIN
- `basis` - الأساس
- `category` - الفئة
- `page` - الصفحة
- `formula` - الصيغة

**14. التصنيف (6 حقول)**

- `sector`, `sector_name` - القطاع
- `industry`, `industry_name` - المجال الصناعي
- `country` - البلد
- `bank` - البنك

**15. العرض والحالة (6 حقول)**

- `exist` - وجود الرمز
- `select` - تحديد الرمز
- `visible` - ظهور الرمز
- `subscription_delay` - تأخير الاشتراك
- `background_color` - لون الخلفية
- `custom` - بيانات مخصصة

**16. البورصة (حقل واحد)**

- `exchange` - اسم البورصة

**الإجمالي: 116 حقلًا** توفر معلومات شاملة عن الرمز في استدعاء واحد فعّال.

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (مطلوب) | كائن الطلب مع معلمات التصفية وترقيم الصفحات                |
| `deadline` | `datetime` (اختياري)                             | الموعد النهائي لاستدعاء gRPC بتوقيت UTC                       |
| `cancellation_event` | `asyncio.Event` (اختياري)                 | حدث لإلغاء العملية                                   |

### حقول الطلب:

| الحقل | النوع | الوصف |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (اختياري)                 | تصفية حسب اسم الرمز (اتركه أو اجعله فارغًا لجلب جميع الرموز) |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (اختياري) | ترتيب النتائج                  |
| `page_number`   | `int32` (اختياري) | رقم الصفحة لترقيم الصفحات (يبدأ من 0، والافتراضي 0)  |
| `items_per_page`| `int32` (اختياري) | عدد العناصر في الصفحة (0 أو عدم التحديد يعني جميع العناصر)           |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | قائمة كائنات معلمات الرموز         |
| `symbols_total`| `int32`                     | `int`                    | العدد الإجمالي للرموز                  |
| `page_number` | `int32` (اختياري)          | `int`                    | رقم الصفحة الحالية                      |
| `items_per_page` | `int32` (اختياري)         | `int`                    | عدد العناصر في الصفحة                           |

**القيمة المعادة:** تعيد الطريقة كائن `SymbolParamsManyData` الذي يحتوي على قائمة بمعلمات الرموز ومعلومات ترقيم الصفحات.

---

## التعدادات ذات الصلة (من Proto)

> **ملاحظة:** يمكن الوصول إلى جميع التعدادات من `mt5_term_api_account_helper_pb2` module. وتستخدم الطريقة **14 تعدادًا** تضم **231 ثابتًا**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (معامل الطلب)

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | ترتيب اسم الرمز تصاعديًا (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | ترتيب اسم الرمز تنازليًا (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | ترتيب فهرس MQL تصاعديًا |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | ترتيب فهرس MQL تنازليًا |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (للحقل `chart_mode`)

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | شموع مبنية على أسعار Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | شموع مبنية على آخر الأسعار |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (للحقل `filling_mode`)

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | التنفيذ الكامل أو الإلغاء: تُنفذ الكمية كاملة أو يُلغى الأمر |
| `BMT5_ORDER_FILLING_IOC` | 1 | التنفيذ الفوري أو الإلغاء: تُنفذ الكمية المتاحة |
| `BMT5_ORDER_FILLING_RETURN` | 2 | نمط تنفيذ Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | الإضافة إلى دفتر الأوامر أو الإلغاء |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (للحقل `industry`)

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | غير محدد |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | المدخلات الزراعية |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | الألومنيوم |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | مواد البناء |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | المواد الكيميائية |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | فحم الكوك |
| `BMT5_INDUSTRY_COPPER` | 6 | النحاس |
| `BMT5_INDUSTRY_GOLD` | 7 | الذهب |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | الأخشاب |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | المعادن الصناعية |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | المعادن الثمينة |
| `BMT5_INDUSTRY_PAPER` | 11 | الورق |
| `BMT5_INDUSTRY_SILVER` | 12 | الفضة |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | المواد الكيميائية المتخصصة |
| `BMT5_INDUSTRY_STEEL` | 14 | الفولاذ |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | الإعلان |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | البث |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | الألعاب والوسائط المتعددة |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | الترفيه |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | محتوى الإنترنت |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | النشر |
| `BMT5_INDUSTRY_TELECOM` | 21 | الاتصالات |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | تصنيع الملابس |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | تجارة الملابس بالتجزئة |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | مصنعو السيارات |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | قطع غيار السيارات |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | وكلاء السيارات |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | المتاجر الكبرى |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | الأحذية والإكسسوارات |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | الأثاث والتجهيزات |
| `BMT5_INDUSTRY_GAMBLING` | 30 | القمار |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | تجارة مستلزمات تحسين المنازل بالتجزئة |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | التجارة عبر الإنترنت |
| `BMT5_INDUSTRY_LEISURE` | 33 | الترفيه والاستجمام |
| `BMT5_INDUSTRY_LODGING` | 34 | الإقامة |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | السلع الفاخرة |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | التغليف والحاويات |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | الخدمات الشخصية |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | المركبات الترفيهية |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | الإنشاءات السكنية |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | المنتجعات والكازينوهات |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | المطاعم |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | تجارة التجزئة المتخصصة |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | تصنيع المنسوجات |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | خدمات السفر |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | المشروبات — مصانع الجعة |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | المشروبات غير الكحولية |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | المشروبات — مصانع النبيذ |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | صناعة الحلويات |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | متاجر الخصومات |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | التعليم والتدريب |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | المنتجات الزراعية |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | توزيع الأغذية |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | متاجر البقالة |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | المنتجات المنزلية |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | الأغذية المعبأة |
| `BMT5_INDUSTRY_TOBACCO` | 56 | التبغ |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | حفر النفط والغاز |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | استكشاف النفط والغاز وإنتاجهما |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | معدات النفط والغاز |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | النفط والغاز المتكامل |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | نقل النفط والغاز ومعالجتهما |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | تكرير النفط والغاز |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | الفحم الحراري |
| `BMT5_INDUSTRY_URANIUM` | 64 | اليورانيوم |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | صندوق متداول في البورصة |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | إدارة الأصول |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | البنكs - Diversified |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | البنكs - Regional |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | أسواق رأس المال |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | صندوق مغلق — ديون |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | صندوق مغلق — أسهم |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | صندوق مغلق — أصول أجنبية |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | الخدمات الائتمانية |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | مجموعة مالية متنوعة |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | البيانات المالية والبورصات |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | وسطاء التأمين |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | التأمين المتنوع |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | التأمين على الحياة |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | تأمين الممتلكات والمسؤولية |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | إعادة التأمين |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | التأمين المتخصص |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | التمويل العقاري |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | الشركات الوهمية |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | التكنولوجيا الحيوية |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | التشخيص والأبحاث |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | مصنعو الأدوية — عام |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | مصنعو الأدوية — متخصص |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | خطط الرعاية الصحية |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | خدمات المعلومات الصحية |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | مرافق الرعاية الطبية |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | الأجهزة الطبية |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | التوزيع الطبي |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | الأدوات والمستلزمات الطبية |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | تجارة الأدوية بالتجزئة |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | الفضاء والدفاع |
| `BMT5_INDUSTRY_AIRLINES` | 96 | الخطوط الجوية |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | المطارات والخدمات الجوية |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | منتجات ومعدات البناء |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | معدات ومستلزمات الأعمال |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | التكتلات الاقتصادية |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | الخدمات الاستشارية |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | المعدات والقطع الكهربائية |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | الهندسة والإنشاءات |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | الآلات الزراعية والثقيلة |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | التوزيع الصناعي |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | تشغيل البنية التحتية |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | الشحن والخدمات اللوجستية |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | الشحن البحري |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | تشكيل المعادن |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | مكافحة التلوث ومعالجته |
| `BMT5_INDUSTRY_RAILROADS` | 111 | السكك الحديدية |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | خدمات التأجير |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | خدمات الأمن والحماية |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | خدمات الأعمال المتخصصة |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | الآلات الصناعية المتخصصة |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | خدمات التوظيف والعمالة |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | الأدوات والإكسسوارات |
| `BMT5_INDUSTRY_TRUCKING` | 118 | النقل بالشاحنات |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | إدارة النفايات |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | التطوير العقاري |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | العقارات المتنوعة |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | الخدمات العقارية |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | صندوق استثمار عقاري متنوع |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | صندوق استثمار عقاري — مرافق صحية |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | صندوق استثمار عقاري — فنادق ونزل |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | صندوق استثمار عقاري — صناعي |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | صندوق استثمار عقاري — تمويل عقاري |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | صندوق استثمار عقاري — مكاتب |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | صندوق استثمار عقاري — سكني |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | صندوق استثمار عقاري — تجارة التجزئة |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | صندوق استثمار عقاري — متخصص |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | معدات الاتصالات |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | أجهزة الحاسوب |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | إلكترونيات المستهلك |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | المكونات الإلكترونية |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | توزيع الإلكترونيات والحواسيب |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | خدمات تقنية المعلومات |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | الأدوات العلمية والتقنية |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | معدات ومواد أشباه الموصلات |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | أشباه الموصلات |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | البرمجيات — تطبيقات |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | البرمجيات — بنية تحتية |
| `BMT5_INDUSTRY_SOLAR` | 143 | الطاقة الشمسية |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | المرافق المتنوعة |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | المرافق — منتجو الطاقة المستقلون |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | المرافق — الطاقة المتجددة |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | المرافق — الكهرباء المنظمة |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | المرافق — الغاز المنظم |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | المرافق — المياه المنظمة |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | بداية نطاق المرافق |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | نهاية نطاق المرافق |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (للحقل `option_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | خيار أوروبي — لا يمكن ممارسته إلا عند انتهاء الصلاحية |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | خيار أمريكي — يمكن ممارسته في أي وقت |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (للحقل `option_right`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | خيار Call — حق الشراء |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | خيار Put — حق البيع |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (للحقل `order_gtc_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | السماح بالأوامر الصالحة حتى الإلغاء |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | الأوامر اليومية فقط |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | أوامر يومية باستثناء أوامر الوقف |

### `BMT5_ENUM_ORDER_TYPE` (للحقل `order_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | أمر شراء سوقي |
| `BMT5_ORDER_TYPE_SELL` | 1 | أمر بيع سوقي |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | أمر شراء معلق من نوع Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | أمر بيع معلق من نوع Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | أمر شراء معلق من نوع Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | أمر بيع معلق من نوع Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | أمر شراء معلق من نوع Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | أمر بيع معلق من نوع Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | أمر إغلاق مقابل مركز معاكس |

### `BMT5_ENUM_SYMBOL_SECTOR` (للحقل `sector`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | غير محدد sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | المواد الأساسية |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | خدمات الاتصالات |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | السلع الاستهلاكية الدورية |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | السلع الاستهلاكية الأساسية |
| `BMT5_SECTOR_CURRENCY` | 5 | العملات |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | العملات المشفرة |
| `BMT5_SECTOR_ENERGY` | 7 | الطاقة |
| `BMT5_SECTOR_FINANCIAL` | 8 | القطاع المالي |
| `BMT5_SECTOR_HEALTHCARE` | 9 | الرعاية الصحية |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | الصناعات |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | العقارات |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | التكنولوجيا |
| `BMT5_SECTOR_UTILITIES` | 13 | المرافق العامة |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (للحقل `swap_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | دون رسوم تبييت |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | رسوم التبييت بالنقاط |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | رسوم تبييت بعملة أساس الرمز |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | رسوم تبييت بعملة الهامش |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | رسوم التبييت بعملة الإيداع |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | رسوم التبييت بعملة الربح |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | فائدة سنوية محسوبة من السعر الحالي |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | فائدة سنوية محسوبة من سعر الفتح |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | إعادة الفتح بالسعر الحالي |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | إعادة الفتح بسعر Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (للحقل `swap_rollover_3days`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | الأحد |
| `BMT5_MONDAY` | 1 | الاثنين |
| `BMT5_TUESDAY` | 2 | الثلاثاء |
| `BMT5_WEDNESDAY` | 3 | الأربعاء |
| `BMT5_THURSDAY` | 4 | الخميس |
| `BMT5_FRIDAY` | 5 | الجمعة |
| `BMT5_SATURDAY` | 6 | السبت |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (للحقل `trade_calc_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | نمط فوركس |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | فوركس دون رافعة مالية |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | العقود الآجلة |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | مؤشر عقود الفروقات |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | عقود فروقات برافعة مالية |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | أسهم متداولة في البورصة |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | عقود آجلة متداولة في البورصة |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | عقود آجلة في سوق FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | سندات متداولة في البورصة |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | أسهم بورصة موسكو |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | سندات بورصة موسكو |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | ضمانات الخدمة |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (للحقل `trade_exe_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | التنفيذ حسب الطلب |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | التنفيذ الفوري |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | تنفيذ سوقي |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | التنفيذ في البورصة |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (للحقل `trade_mode`)

**ثوابت Python:**

| الثابت | القيمة | الوصف |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | التداول معطل |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | مسموح بمراكز الشراء فقط |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | مسموح بمراكز البيع فقط |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | الإغلاق فقط |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | نمط تداول كامل |

---

## ملاحظات ونصائح

* **إعادة الاتصال التلقائية:** حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير مسمى أو حتى انتهاء مهلة الخادم.
* **RECOMMENDED method:** هذه أكفأ طريقة لجلب بيانات الرمز؛ إذ يعيد استدعاء واحد أكثر من 100 حقل.
* **الأداء:** جلب جميع المعلمات في استدعاء واحد أسرع بكثير من عدة استدعاءات `symbol_info_*`.
* **إنشاء الطلب:** أنشئ كائن `SymbolParamsManyRequest` واضبط الحقول المطلوبة.
* **طلب رمز واحد:** اضبط `symbol_name` في الطلب لجلب بيانات رمز محدد.
* **طلب جميع الرموز:** اترك `symbol_name` فارغًا لجلب جميع الرموز.
* **ترقيم الصفحات:** استخدم `page_number` و`items_per_page` مع القوائم الكبيرة للتحكم في حجم البيانات.
* **ترتيب النتائج:** استخدم `sort_type` لتحديد ترتيب النتائج أبجديًا أو حسب فهرس MQL.
* **الوصول إلى الحقول:** اقرأ الحقول مباشرةً من كائنات `SymbolParameters`، مثل `info.bid` و`info.spread`.
* **البيانات الشاملة:** يحتوي كل كائن `SymbolParameters` على 112 حقلًا تشمل الأسعار والأحجام والهوامش ورسوم التبييت وأوقات الجلسات وغيرها.
* **القيم الصفرية:** قد تكون بعض الحقول صفرًا إذا لم تنطبق على نوع الرمز.

---

## أمثلة الاستخدام

### 1) جلب جميع معلمات رمز واحد (موصى به)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# إنشاء الطلب لرمز واحد
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# جلب جميع معلمات EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"الرمز: {info.name}")
    print(f"الوصف: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"المنازل العشرية: {info.digits}")
    print(f"حجم العقد: {info.trade_contract_size}")
    print(f"قيمة التيك: {info.trade_tick_value}")
    print(f"الحد الأدنى للحجم: {info.volume_min}")
    print(f"الحد الأقصى للحجم: {info.volume_max}")
    print(f"خطوة الحجم: {info.volume_step}")
    print(f"السواب طويل: {info.swap_long}")
    print(f"السواب قصير: {info.swap_short}")
```

### 2) جلب جميع الرموز باستخدام ترقيم الصفحات

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# إنشاء طلب مع ترقيم الصفحات
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# جلب الصفحة الأولى
data = await account.symbol_params_many(request)

print(f"إجمالي الرموز: {data.symbols_total}")
print(f"تم الجلب: {len(data.symbol_infos)} رمز في الصفحة {data.page_number}")
print(f"عدد العناصر في الصفحة: {data.items_per_page}")

# عرض أول 10 رموز
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) استعراض جميع الصفحات

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """استرجاع جميع الرموز باستخدام ترقيم الصفحات"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # إنشاء الطلب للصفحة الحالية
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # جلب الصفحة
        data = await account.symbol_params_many(request)

        # إضافة الرموز إلى القائمة
        all_symbols.extend(data.symbol_infos)

        print(f"الصفحة {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        # التحقق مما إذا جُلبت جميع الرموز
        if len(all_symbols) >= data.symbols_total:
            break

        # التحقق مما إذا كانت الصفحة فارغة
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"إجمالي الرموز المجلوبة: {len(all_symbols)}")
    return all_symbols

# مثال الاستخدام
symbols = await get_all_symbols(account)
```

### 4) مقارنة السبريد بين الرموز

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب جميع الرموز
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# الترتيب حسب السبريد (الأقل أولًا)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("الرموز ذات أدنى الفوارق:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) العثور على رموز قابلة للتداول وفق معايير محددة

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب جميع الرموز
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# التصفية وفق المعايير
tradeable = []
for info in data.symbol_infos:
    # التحقق من استيفاء الرمز لمعايير التداول
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"تم العثور على {len(tradeable)} رمز قابل للتداول:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) إنشاء جدول لمقارنة الرموز

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب رموز محددة
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  قيمة التيك: {info.trade_tick_value}")
        print(f"  حجم العقد: {info.trade_contract_size}")
        print(f"  الحد الأدنى/الأقصى للحجم: {info.volume_min} / {info.volume_max}")
        print(f"  السواب طويل/قصير: {info.swap_long} / {info.swap_short}")
        print(f"  الهامش الأولي: {info.margin_initial}")
```

### 7) جلب الرموز مع تحديد مهلة

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# إنشاء الطلب
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# تحديد الموعد النهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 8) حساب تكاليف التداول من معلمات الرمز

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """حساب تكلفة السبريد ومتطلبات الهامش"""

    # جلب معلمات الرمز
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"الرمز {symbol} غير موجود")
        return

    info = data.symbol_infos[0]

    # حساب تكلفة السبريد
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # متطلبات الهامش
    margin_initial = info.margin_initial

    print(f"\n{symbol} تكاليف التداول (الحجم: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  تكلفة الفارق: ${spread_cost:.2f}")
    print(f"  الهامش الأولي: ${margin_initial:.2f}")
    print(f"  قيمة التيك: ${tick_value:.2f}")
    print(f"  حجم العقد: {info.trade_contract_size}")
    print(f"  العملات: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# مثال الاستخدام
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## انظر أيضًا

* [symbol_info_double](./symbol_info_double.md) - استرجاع خاصية رقمية واحدة
* [symbol_info_integer](./symbol_info_integer.md) - استرجاع خاصية صحيحة واحدة
* [symbol_info_string](./symbol_info_string.md) - استرجاع خاصية نصية واحدة
* [symbol_info_tick](./symbol_info_tick.md) - الحصول على بيانات tick الحالية
* [symbol_name](./symbol_name.md) - الحصول على اسم الرمز حسب الفهرس






