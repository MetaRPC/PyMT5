# دریافت پارامترهای جامع نماد

> **درخواست:** بازیابی تمام پارامترهای نماد به‌یکباره (توصیه‌شده برای دریافت کارآمد چند ویژگی).

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_params_many(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `SymbolParamsMany` (تعریف‌شده در `mt5-term-api-account-helper.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **کلاینت سطح‌پایین (تولیدشده):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** دریافت پارامترهای جامع نماد در یک فراخوانی (100+ فیلد: قیمت‌ها، spread ها، مارجین‌ها، swap ها، حجم‌ها).
* **چرا به آن نیاز دارید.** کارآمدترین روش برای دریافت چند ویژگی نماد - یک فراخوانی به جای ده‌ها فراخوانی `symbol_info_*`.
* **چه زمانی استفاده کنید.** از این برای دریافت اطلاعات کامل نماد استفاده کنید. `symbol_info_*` را فقط برای ویژگی‌های خاص تکی به کار ببرید.

---

## 🎯 هدف

از آن برای بازیابی کارآمد داده نماد استفاده کنید:

* دریافت تمام پارامترهای نماد در یک فراخوانی کارآمد واحد
* بازیابی داده برای یک نماد خاص یا تمام نمادها
* ساخت جدول‌های جامع مقایسه نماد
* محاسبه کارآمد هزینه‌های معامله و مارجین‌ها
* فیلتر و مرتب‌سازی نمادها بر اساس معیارهای مختلف
* صفحه‌بندی در فهرست‌های بزرگ نماد
* اجتناب از چند فراخوانی RPC برای یک نماد

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_params_many - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## امضای متد

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**پیام درخواست:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**پیام پاسخ:**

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

**ساختار SymbolParameters:**

پیام `SymbolParameters` شامل **116 فیلد** گروه‌بندی‌شده بر اساس دسته است:

**1. داده قیمت (9 فیلد)**

- `bid`, `ask`, `last` - قیمت‌های فعلی
- `bid_high`, `bid_low` - بازه قیمت Bid
- `ask_high`, `ask_low` - بازه قیمت Ask
- `last_high`, `last_low` - بازه قیمت Last

**2. داده حجم (10 فیلد)**

- `volume`, `volume_high`, `volume_low` - حجم به lots
- `volume_real`, `volume_high_real`, `volume_low_real` - حجم واقعی
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - محدودیت‌های حجم

**3. Spread و دقت (4 فیلد)**

- `spread` - spread فعلی به points
- `spread_float` - پرچم spread شناور
- `digits` - ارقام اعشاری
- `point` - مقدار point

**4. پارامترهای قرارداد و معامله (10 فیلد)**

- `trade_contract_size` - اندازه قرارداد
- `trade_tick_size` - اندازه tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - مقادیر tick

- `trade_accrued_interest` - بهره تعلق‌گرفته
- `trade_face_value` - ارزش اسمی
- `trade_liquidity_rate` - نرخ نقدشوندگی
- `trade_stops_level`, `trade_freeze_level` - سطوح stop

**5. الزامات مارجین (4 فیلد)**

- `margin_initial`, `margin_maintenance` - مارجین اولیه و نگهداری
- `margin_hedged` - مارجین hedged
- `margin_hedged_use_leg` - استفاده از leg برای مارجین hedged

**6. داده Swap (11 فیلد)**

- `swap_long`, `swap_short` - swap لانگ/شورت
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - swap های روزانه
- `swap_mode` - حالت محاسبه swap
- `swap_rollover_3days` - روز swap سه‌برابری

**7. آمار نشست (14 فیلد)**

- `session_volume`, `session_turnover`, `session_interest` - مجموع‌های نشست
- `session_buy_orders_volume`, `session_sell_orders_volume` - حجم سفارش‌ها
- `session_open`, `session_close`, `session_aw` - قیمت‌های نشست
- `session_price_settlement` - قیمت تسویه
- `session_price_limit_min`, `session_price_limit_max` - محدودیت‌های قیمت
- `session_deals` - تعداد معاملات
- `session_buy_orders`, `session_sell_orders` - تعداد سفارش‌ها

**8. داده اختیار معامله (3 فیلد)**

- `option_strike` - قیمت اعمال
- `option_mode` - حالت اختیار معامله
- `option_right` - حق اختیار معامله (call/put)

**9. Greeks و قیمت‌گذاری (8 فیلد)**

- `price_theoretical` - قیمت نظری
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - حساسیت قیمت

**10. آمار بازار (2 فیلد)**

- `price_change` - تغییر قیمت
- `price_volatility` - نوسان

**11. Timestamp ها (8 فیلد)**

- `time`, `time_msc` - زمان آخرین به‌روزرسانی (منطقه زمانی سرور کارگزار)
- `start_time` - زمان شروع معامله
- `expiration_time` - زمان انقضا
- `time_utc`, `time_msc_utc` - زمان آخرین به‌روزرسانی به UTC
- `start_time_utc`, `expiration_time_utc` - زمان شروع معامله / انقضا به UTC

**12. حالت‌های معاملاتی (9 فیلد)**

- `trade_calc_mode` - حالت محاسبه
- `trade_mode` - حالت معاملاتی
- `trade_exe_mode` - حالت اجرا
- `expiration_mode` - حالت انقضای سفارش
- `filling_mode` - حالت filling سفارش
- `order_mode` - حالت سفارش
- `order_gtc_mode` - حالت GTC
- `chart_mode` - حالت نمودار
- `ticks_book_depth` - عمق book

**13. شناسه‌ها و توضیحات (11 فیلد)**

- `name` - نام نماد
- `sym_description` - توضیحات نماد (توجه: نام فیلد `sym_description` است نه `description`)
- `path` - مسیر نماد
- `currency_base`, `currency_profit`, `currency_margin` - ارزها
- `isin` - کد ISIN
- `basis` - مبنا
- `category` - دسته‌بندی
- `page` - صفحه
- `formula` - فرمول

**14. طبقه‌بندی (6 فیلد)**

- `sector`, `sector_name` - بخش
- `industry`, `industry_name` - صنعت
- `country` - کشور
- `bank` - بانک

**15. نمایش و وضعیت (6 فیلد)**

- `exist` - نماد وجود دارد
- `select` - نماد انتخاب‌شده
- `visible` - نماد قابل مشاهده
- `subscription_delay` - تأخیر اشتراک
- `background_color` - رنگ پس‌زمینه
- `custom` - داده سفارشی

**16. بورس (1 فیلد)**

- `exchange` - نام بورس

**مجموع: 116 فیلد** که اطلاعات جامع نماد را در یک فراخوانی کارآمد واحد فراهم می‌کنند.

---

## 🔽 ورودی

| پارامتر     | نوع                                              | توضیحات                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (الزامی)              | شیء درخواست با پارامترهای فیلتر/صفحه‌بندی                |
| `deadline`    | `datetime` (اختیاری)                             | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)                       |
| `cancellation_event` | `asyncio.Event` (اختیاری)                 | رویداد برای لغو عملیات                                   |

### فیلدهای درخواست:

| فیلد           | نوع                                | توضیحات                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (اختیاری)                 | فیلتر بر اساس نام نماد (حذف یا خالی = تمام نمادها) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (اختیاری) | ترتیب مرتب‌سازی نتایج                  |
| `page_number`   | `int32` (اختیاری)                  | شماره صفحه برای صفحه‌بندی (شروع از 0، پیش‌فرض 0)  |
| `items_per_page`| `int32` (اختیاری)                  | موارد در هر صفحه (0 یا حذف = تمام موارد)           |

---

## ⬆️ خروجی

| فیلد          | نوع                        | نوع پایتون              | توضیحات                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | فهرستی از اشیاء پارامتر نماد         |
| `symbols_total`| `int32`                     | `int`                    | تعداد کل نمادها                  |
| `page_number`  | `int32` (اختیاری)          | `int`                    | شماره صفحه فعلی                      |
| `items_per_page`| `int32` (اختیاری)         | `int`                    | موارد در هر صفحه                           |

**مقدار بازگشتی:** این متد شیء `SymbolParamsManyData` را با فهرست پارامترهای نماد و اطلاعات صفحه‌بندی برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** تمام enum ها از ماژول `mt5_term_api_account_helper_pb2` قابل دسترسی‌اند. این متد از **14 enum** با **231 ثابت کل** استفاده می‌کند.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (پارامتر درخواست)

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | نام نماد صعودی (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | نام نماد نزولی (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | اندیس MQL صعودی |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | اندیس MQL نزولی |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (برای فیلد `chart_mode`)

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | میله‌ها بر اساس قیمت‌های Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | میله‌ها بر اساس قیمت‌های Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (برای فیلد `filling_mode`)

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - اجرای کامل یا لغو |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - اجرای حجم موجود |
| `BMT5_ORDER_FILLING_RETURN` | 2 | حالت اجرای Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - ثبت سفارش در book |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (برای فیلد `industry`)

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | تعریف‌نشده |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | نهاده‌های کشاورزی |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | آلومینیوم |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | مصالح ساختمانی |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | مواد شیمیایی |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | زغال‌سنگ کک‌شو |
| `BMT5_INDUSTRY_COPPER` | 6 | مس |
| `BMT5_INDUSTRY_GOLD` | 7 | طلا |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | الوار و چوب |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | فلزات صنعتی |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | فلزات گران‌بها |
| `BMT5_INDUSTRY_PAPER` | 11 | کاغذ |
| `BMT5_INDUSTRY_SILVER` | 12 | نقره |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | مواد شیمیایی تخصصی |
| `BMT5_INDUSTRY_STEEL` | 14 | فولاد |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | تبلیغات |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | پخش رسانه‌ای |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | بازی و چندرسانه‌ای |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | سرگرمی |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | محتوای اینترنتی |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | نشر |
| `BMT5_INDUSTRY_TELECOM` | 21 | مخابرات |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | تولید پوشاک |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | خرده‌فروشی پوشاک |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | خودروسازان |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | قطعات خودرو |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | نمایندگی‌های خودرو |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | فروشگاه‌های زنجیره‌ای |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | کفش و لوازم جانبی |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | مبلمان و اثاثیه |
| `BMT5_INDUSTRY_GAMBLING` | 30 | قمار |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | خرده‌فروشی لوازم بهسازی خانه |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | خرده‌فروشی اینترنتی |
| `BMT5_INDUSTRY_LEISURE` | 33 | اوقات فراغت |
| `BMT5_INDUSTRY_LODGING` | 34 | اقامتگاه |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | کالاهای لوکس |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | بسته‌بندی و کانتینر |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | خدمات شخصی |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | وسایل نقلیه تفریحی |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | ساخت‌وساز مسکونی |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | تفریحگاه‌ها و کازینوها |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | رستوران‌ها |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | خرده‌فروشی تخصصی |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | تولید منسوجات |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | خدمات مسافرتی |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | نوشیدنی‌ها - آبجوسازان |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | نوشیدنی‌ها - بدون الکل |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | نوشیدنی‌ها - شراب‌سازی‌ها |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | شیرینی‌سازان |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | فروشگاه‌های تخفیفی |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | آموزش و پرورش |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | محصولات کشاورزی |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | توزیع مواد غذایی |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | خواربارفروشی‌ها |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | محصولات خانگی |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | غذاهای بسته‌بندی‌شده |
| `BMT5_INDUSTRY_TOBACCO` | 56 | دخانیات |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | حفاری نفت و گاز |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | اکتشاف و تولید نفت و گاز |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | تجهیزات نفت و گاز |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | نفت و گاز یکپارچه |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | نفت و گاز میان‌دستی |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | پالایش نفت و گاز |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | زغال‌سنگ حرارتی |
| `BMT5_INDUSTRY_URANIUM` | 64 | اورانیوم |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | صندوق قابل معامله در بورس |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | مدیریت دارایی |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | بانک‌ها - متنوع |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | بانک‌ها - منطقه‌ای |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | بازارهای سرمایه |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | صندوق بسته - بدهی |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | صندوق بسته - سهام |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | صندوق بسته - خارجی |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | خدمات اعتباری |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | مجتمع مالی |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | داده‌های مالی و بورس‌ها |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | کارگزاران بیمه |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | بیمه - متنوع |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | بیمه - عمر |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | بیمه - اموال و حوادث |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | بیمه - اتکایی |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | بیمه - تخصصی |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | تأمین مالی رهنی |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | شرکت‌های پوسته‌ای |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | زیست‌فناوری |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | تشخیص و پژوهش |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | داروسازان - عمومی |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | داروسازان - تخصصی |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | طرح‌های مراقبت سلامت |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | خدمات اطلاعات سلامت |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | مراکز مراقبت پزشکی |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | تجهیزات پزشکی |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | توزیع پزشکی |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | ابزار و ملزومات پزشکی |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | خرده‌فروشان دارویی |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | هوافضا و دفاع |
| `BMT5_INDUSTRY_AIRLINES` | 96 | خطوط هوایی |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | فرودگاه‌ها و خدمات هوایی |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | محصولات و تجهیزات ساختمانی |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | تجهیزات و ملزومات کسب‌وکار |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | مجتمع‌های صنعتی |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | خدمات مشاوره |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | تجهیزات و قطعات برقی |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | مهندسی و ساخت‌وساز |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | ماشین‌آلات کشاورزی و سنگین |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | توزیع صنعتی |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | عملیات زیرساخت |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | خدمات باربری و لجستیک |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | حمل‌ونقل دریایی |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | ساخت فلز |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | کنترل آلودگی و تصفیه |
| `BMT5_INDUSTRY_RAILROADS` | 111 | راه‌آهن |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | خدمات اجاره و لیزینگ |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | خدمات امنیتی و حفاظتی |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | خدمات تخصصی کسب‌وکار |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | ماشین‌آلات صنعتی تخصصی |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | خدمات کاریابی و استخدام |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | ابزار و لوازم جانبی |
| `BMT5_INDUSTRY_TRUCKING` | 118 | حمل‌ونقل جاده‌ای |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | مدیریت پسماند |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | املاک - توسعه |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | املاک - متنوع |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | خدمات املاک |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - متنوع |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - مراکز بهداشتی |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - هتل و متل |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - صنعتی |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - رهنی |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - اداری |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - مسکونی |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - خرده‌فروشی |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - تخصصی |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | تجهیزات ارتباطی |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | سخت‌افزار رایانه |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | لوازم الکترونیکی مصرفی |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | قطعات الکترونیکی |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | توزیع الکترونیک و رایانه |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | خدمات فناوری اطلاعات |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | ابزارهای علمی و فنی |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | تجهیزات و مواد نیمه‌هادی |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | نیمه‌هادی‌ها |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | نرم‌افزار - کاربردی |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | نرم‌افزار - زیرساخت |
| `BMT5_INDUSTRY_SOLAR` | 143 | خورشیدی |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | خدمات عمومی - متنوع |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | خدمات عمومی - تولیدکنندگان مستقل برق |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | خدمات عمومی - تجدیدپذیر |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | خدمات عمومی - برق تنظیم‌شده |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | خدمات عمومی - گاز تنظیم‌شده |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | خدمات عمومی - آب تنظیم‌شده |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | خدمات عمومی نخست (نشانگر بازه) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | خدمات عمومی آخر (نشانگر بازه) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (برای فیلد `option_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | اختیار معامله اروپایی - اعمال فقط در زمان انقضا |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | اختیار معامله آمریکایی - اعمال در هر زمان |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (برای فیلد `option_right`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | اختیار معامله Call - حق خرید |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | اختیار معامله Put - حق فروش |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (برای فیلد `order_gtc_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | سفارش‌های Good Till Cancelled مجاز |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | فقط سفارش‌های روزانه |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | روزانه به‌جز stops |

### `BMT5_ENUM_ORDER_TYPE` (برای فیلد `order_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | سفارش Buy بازار |
| `BMT5_ORDER_TYPE_SELL` | 1 | سفارش Sell بازار |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | سفارش معلق Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | سفارش معلق Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | سفارش معلق Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | سفارش معلق Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سفارش معلق Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سفارش معلق Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | سفارش Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (برای فیلد `sector`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | بخش تعریف‌نشده |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | مواد پایه |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | خدمات ارتباطی |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | مصرفی ادواری |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | مصرفی تدافعی |
| `BMT5_SECTOR_CURRENCY` | 5 | ارز |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | رمزارز |
| `BMT5_SECTOR_ENERGY` | 7 | انرژی |
| `BMT5_SECTOR_FINANCIAL` | 8 | مالی |
| `BMT5_SECTOR_HEALTHCARE` | 9 | مراقبت سلامت |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | صنایع |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | املاک |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | فناوری |
| `BMT5_SECTOR_UTILITIES` | 13 | خدمات عمومی |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (برای فیلد `swap_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | بدون swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | swap به points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | swap به ارز پایه نماد |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | swap به ارز مارجین |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | swap به ارز واریز |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | swap به ارز سود |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | بهره سالانه از قیمت فعلی |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | بهره سالانه از قیمت باز شدن |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | بازگشایی بر اساس قیمت فعلی |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | بازگشایی بر اساس قیمت Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (برای فیلد `swap_rollover_3days`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | یکشنبه |
| `BMT5_MONDAY` | 1 | دوشنبه |
| `BMT5_TUESDAY` | 2 | سه‌شنبه |
| `BMT5_WEDNESDAY` | 3 | چهارشنبه |
| `BMT5_THURSDAY` | 4 | پنجشنبه |
| `BMT5_FRIDAY` | 5 | جمعه |
| `BMT5_SATURDAY` | 6 | شنبه |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (برای فیلد `trade_calc_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | حالت Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex بدون اهرم |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD شاخص |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD اهرمی |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | سهام بورس |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures بورس |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | اوراق قرضه بورس |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | سهام MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | اوراق قرضه MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | وثیقه خدماتی |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (برای فیلد `trade_exe_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | اجرا بر اساس درخواست |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | اجرای فوری |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | اجرای بازار |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | اجرای بورس |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (برای فیلد `trade_mode`)

**ثابت‌های پایتون:**

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | معامله غیرفعال |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | فقط لانگ مجاز |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | فقط شورت مجاز |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | فقط بستن |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | حالت معامله کامل |

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **متد توصیه‌شده:** این کارآمدترین روش برای دریافت داده نماد است - یک فراخوانی 100+ فیلد برمی‌گرداند.
* **کارایی:** دریافت تمام پارامترها در یک فراخوانی به‌طور قابل‌توجهی سریع‌تر از چند فراخوانی `symbol_info_*` است.
* **ساخت درخواست:** شیء `SymbolParamsManyRequest` را ایجاد و فیلدهای موردنظر را تنظیم کنید.
* **کوئری نماد تکی:** `symbol_name` را در درخواست تنظیم کنید تا داده یک نماد خاص را دریافت کنید.
* **کوئری تمام نمادها:** `symbol_name` را خالی بگذارید تا تمام نمادها را دریافت کنید.
* **صفحه‌بندی:** برای فهرست‌های بزرگ نماد از `page_number` و `items_per_page` برای کنترل اندازه payload استفاده کنید.
* **ترتیب مرتب‌سازی:** از `sort_type` برای کنترل ترتیب نتایج (الفبایی یا بر اساس اندیس MQL) استفاده کنید.
* **دسترسی به فیلد:** فیلدها را مستقیماً از اشیاء `SymbolParameters` دریافت کنید (مثلاً `info.bid`، `info.spread`).
* **داده جامع:** هر `SymbolParameters` شامل 112 فیلد است از جمله قیمت‌ها، حجم‌ها، مارجین‌ها، swap ها، زمان‌های نشست، و غیره.
* **مقادیر صفر:** برخی فیلدها ممکن است در صورت عدم کاربرد برای نوع نماد، صفر باشند.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت تمام پارامترها برای یک نماد (توصیه‌شده)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ایجاد درخواست برای نماد تکی
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# دریافت تمام پارامترهای EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"نماد: {info.name}")
    print(f"توضیحات: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"ارقام: {info.digits}")
    print(f"اندازه قرارداد: {info.trade_contract_size}")
    print(f"ارزش tick: {info.trade_tick_value}")
    print(f"حداقل حجم: {info.volume_min}")
    print(f"حداکثر حجم: {info.volume_max}")
    print(f"گام حجم: {info.volume_step}")
    print(f"Swap لانگ: {info.swap_long}")
    print(f"Swap شورت: {info.swap_short}")
```

### 2) دریافت تمام نمادها با صفحه‌بندی

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ایجاد درخواست با صفحه‌بندی
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# دریافت صفحه اول
data = await account.symbol_params_many(request)

print(f"مجموع نمادها: {data.symbols_total}")
print(f"دریافت‌شده: {len(data.symbol_infos)} نماد در صفحه {data.page_number}")
print(f"موارد در هر صفحه: {data.items_per_page}")

# نمایش 10 نماد اول
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) پیمایش تمام صفحه‌ها

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """بازیابی تمام نمادها با استفاده از صفحه‌بندی"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # ایجاد درخواست برای صفحه فعلی
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # دریافت صفحه
        data = await account.symbol_params_many(request)

        # افزودن نمادها به فهرست
        all_symbols.extend(data.symbol_infos)

        print(f"صفحه {page_number}: {len(data.symbol_infos)} نماد دریافت شد")

        # بررسی اینکه آیا تمام نمادها دریافت شدند
        if len(all_symbols) >= data.symbols_total:
            break

        # بررسی اینکه آیا این صفحه خالی بود
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"مجموع نمادهای دریافت‌شده: {len(all_symbols)}")
    return all_symbols

# استفاده
symbols = await get_all_symbols(account)
```

### 4) مقایسه spread ها میان نمادها

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت تمام نمادها
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# مرتب‌سازی بر اساس spread (کمترین اول)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("نمادها با کمترین spread:")
print(f"{'نماد':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) یافتن نمادهای قابل معامله با معیارهای خاص

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت تمام نمادها
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# فیلتر بر اساس معیارها
tradeable = []
for info in data.symbol_infos:
    # بررسی اینکه نماد معیارهای معاملاتی را برآورده می‌کند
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

print(f"{len(tradeable)} نماد قابل معامله یافت شد:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) ساخت جدول مقایسه نماد

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت نمادهای خاص
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  ارزش tick: {info.trade_tick_value}")
        print(f"  اندازه قرارداد: {info.trade_contract_size}")
        print(f"  حداقل/حداکثر حجم: {info.volume_min} / {info.volume_max}")
        print(f"  Swap لانگ/شورت: {info.swap_long} / {info.swap_short}")
        print(f"  مارجین اولیه: {info.margin_initial}")
```

### 7) دریافت نمادها با timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# ایجاد درخواست
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# تنظیم مهلت زمانی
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
    print(f"timeout یا خطا: {e}")
```

### 8) محاسبه هزینه‌های معامله از پارامترهای نماد

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """محاسبه هزینه spread و الزام مارجین"""

    # دریافت پارامترهای نماد
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"نماد {symbol} یافت نشد")
        return

    info = data.symbol_infos[0]

    # محاسبه هزینه spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # الزام مارجین
    margin_initial = info.margin_initial

    print(f"\nهزینه‌های معاملاتی {symbol} (حجم: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  هزینه Spread: ${spread_cost:.2f}")
    print(f"  مارجین اولیه: ${margin_initial:.2f}")
    print(f"  ارزش tick: ${tick_value:.2f}")
    print(f"  اندازه قرارداد: {info.trade_contract_size}")
    print(f"  ارز: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# استفاده
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 همچنین ببینید

* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی double تکی
* [symbol_info_integer](./symbol_info_integer.md) - دریافت ویژگی integer تکی
* [symbol_info_string](./symbol_info_string.md) - دریافت ویژگی string تکی
* [symbol_info_tick](./symbol_info_tick.md) - دریافت داده tick فعلی
* [symbol_name](./symbol_name.md) - دریافت نام نماد بر اساس اندیس
