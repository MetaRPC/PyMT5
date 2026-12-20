# Отримання повних параметрів символу

> **Запит:** отримати всі параметри символу одразу (РЕКОМЕНДОВАНО для ефективного отримання кількох властивостей).

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_params_many(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.AccountHelper`
* **Визначення Proto:** `SymbolParamsMany` (визначено в `mt5-term-api-account-helper.proto`)

### RPC

* **Сервіс:** `mt5_term_api.AccountHelper`
* **Метод:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Клієнт низького рівня (згенерований):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Отримати повні параметри символу в одному виклику (100+ полів: ціни, spread, маржа, swap, обсяги).
* **Навіщо це потрібно.** Найефективніший метод отримати кілька властивостей символу — один виклик замість десятків викликів `symbol_info_*`.
* **Коли використовувати.** Використовуйте для отримання повної інформації про символ. Використовуйте `symbol_info_*` лише для окремих конкретних властивостей.

---

## 🎯 Призначення

Використовуйте його для ефективного отримання даних символу:

* Отримати всі параметри символу в одному ефективному виклику
* Отримати дані для одного конкретного символу або всіх символів
* Будувати повні таблиці порівняння символів
* Ефективно розраховувати торгові витрати та маржу
* Фільтрувати та сортувати символи за різними критеріями
* Гортати великі списки символів
* Уникати кількох викликів RPC для одного символу

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_params_many - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Повідомлення запиту:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Повідомлення відповіді:**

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

**Структура SymbolParameters:**

Повідомлення `SymbolParameters` містить **116 полів**, згрупованих за категоріями:

**1. Дані цін (9 полів)**

- `bid`, `ask`, `last` - Поточні ціни
- `bid_high`, `bid_low` - Діапазон цін Bid
- `ask_high`, `ask_low` - Діапазон цін Ask
- `last_high`, `last_low` - Діапазон цін Last

**2. Дані обсягу (10 полів)**

- `volume`, `volume_high`, `volume_low` - Обсяг у lots
- `volume_real`, `volume_high_real`, `volume_low_real` - Реальний обсяг
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - Обмеження обсягу

**3. Spread та точність (4 поля)**

- `spread` - Поточний spread у points
- `spread_float` - Прапорець плаваючого spread
- `digits` - Десяткові знаки
- `point` - Значення point

**4. Параметри контракту та торгівлі (10 полів)**

- `trade_contract_size` - Розмір контракту
- `trade_tick_size` - Розмір tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - Значення tick

- `trade_accrued_interest` - Нарахований відсоток
- `trade_face_value` - Номінальна вартість
- `trade_liquidity_rate` - Коефіцієнт ліквідності
- `trade_stops_level`, `trade_freeze_level` - Рівні stop

**5. Вимоги до маржі (4 поля)**

- `margin_initial`, `margin_maintenance` - Початкова та підтримувальна маржа
- `margin_hedged` - Хеджована маржа
- `margin_hedged_use_leg` - Використання leg для хеджованої маржі

**6. Дані swap (11 полів)**

- `swap_long`, `swap_short` - Swap для long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - Щоденні swap
- `swap_mode` - Режим розрахунку swap
- `swap_rollover_3days` - День потрійного swap

**7. Статистика сесії (14 полів)**

- `session_volume`, `session_turnover`, `session_interest` - Підсумки сесії
- `session_buy_orders_volume`, `session_sell_orders_volume` - Обсяги ордерів
- `session_open`, `session_close`, `session_aw` - Ціни сесії
- `session_price_settlement` - Розрахункова ціна
- `session_price_limit_min`, `session_price_limit_max` - Цінові ліміти
- `session_deals` - Кількість угод
- `session_buy_orders`, `session_sell_orders` - Кількість ордерів

**8. Дані опціонів (3 поля)**

- `option_strike` - Ціна страйку
- `option_mode` - Режим опціону
- `option_right` - Право опціону (call/put)

**9. Греки та ціноутворення (8 полів)**

- `price_theoretical` - Теоретична ціна
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Греки
- `price_sensitivity` - Чутливість ціни

**10. Ринкова статистика (2 поля)**

- `price_change` - Зміна ціни
- `price_volatility` - Волатильність

**11. Часові мітки (8 полів)**

- `time`, `time_msc` - Час останнього оновлення (часовий пояс сервера брокера)
- `start_time` - Час початку торгівлі
- `expiration_time` - Час закінчення терміну
- `time_utc`, `time_msc_utc` - Час останнього оновлення в UTC
- `start_time_utc`, `expiration_time_utc` - Час початку торгівлі / закінчення терміну в UTC

**12. Торгові режими (9 полів)**

- `trade_calc_mode` - Режим розрахунку
- `trade_mode` - Торговий режим
- `trade_exe_mode` - Режим виконання
- `expiration_mode` - Режим закінчення терміну ордера
- `filling_mode` - Режим заповнення ордера
- `order_mode` - Режим ордера
- `order_gtc_mode` - Режим GTC
- `chart_mode` - Режим графіка
- `ticks_book_depth` - Глибина книги

**13. Ідентифікатори та опис (11 полів)**

- `name` - Ім'я символу
- `sym_description` - Опис символу (зверніть увагу: ім'я поля `sym_description`, а не `description`)
- `path` - Шлях символу
- `currency_base`, `currency_profit`, `currency_margin` - Валюти
- `isin` - Код ISIN
- `basis` - Основа
- `category` - Категорія
- `page` - Сторінка
- `formula` - Формула

**14. Класифікація (6 полів)**

- `sector`, `sector_name` - Сектор
- `industry`, `industry_name` - Галузь
- `country` - Країна
- `bank` - Банк

**15. Відображення та статус (6 полів)**

- `exist` - Символ існує
- `select` - Символ вибрано
- `visible` - Символ видимий
- `subscription_delay` - Затримка підписки
- `background_color` - Колір фону
- `custom` - Власні дані

**16. Біржа (1 поле)**

- `exchange` - Назва біржі

**Разом: 116 полів**, що надають повну інформацію про символ в одному ефективному виклику.

---

## 🔽 Вхідні дані

| Параметр     | Тип                                               | Опис                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | Об'єкт запиту з параметрами фільтрації/пагінації                |
| `deadline`    | `datetime` (optional)                             | Крайній термін для виклику gRPC (дата й час UTC)                       |
| `cancellation_event` | `asyncio.Event` (optional)                 | Подія для скасування операції                                   |

### Поля запиту:

| Поле            | Тип                                 | Опис                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | Фільтр за ім'ям символу (пропустіть або порожнє = усі символи) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | Порядок сортування результатів                  |
| `page_number`   | `int32` (optional)                  | Номер сторінки для пагінації (з нуля, типово 0)  |
| `items_per_page`| `int32` (optional)                  | Елементів на сторінці (0 або пропустити = усі елементи)           |

---

## ⬆️ Вихідні дані

| Поле           | Тип                         | Тип Python               | Опис                                     |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | Список об'єктів параметрів символу        |
| `symbols_total`| `int32`                     | `int`                    | Загальна кількість символів               |
| `page_number`  | `int32` (optional)          | `int`                    | Поточний номер сторінки                   |
| `items_per_page`| `int32` (optional)         | `int`                    | Елементів на сторінці                     |

**Повертане значення:** метод повертає об'єкт `SymbolParamsManyData` зі списком параметрів символу та інформацією про пагінацію.

---

## 🧱 Пов'язані enum (з proto)

> **Примітка:** усі enum доступні з модуля `mt5_term_api_account_helper_pb2`. Цей метод використовує **14 enum** із **231 константою загалом**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (параметр запиту)

| Константа | Значення | Опис |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | Ім'я символу за зростанням (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | Ім'я символу за спаданням (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | Індекс MQL за зростанням |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | Індекс MQL за спаданням |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (для поля `chart_mode`)

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Бари на основі цін Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Бари на основі цін Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (для поля `filling_mode`)

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - виконати повністю або скасувати |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - виконати доступний обсяг |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Режим виконання Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - розмістити ордер у книзі |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (для поля `industry`)

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | Невизначено |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | Сільськогосподарські ресурси |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | Алюміній |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | Будівельні матеріали |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | Хімічна продукція |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | Коксівне вугілля |
| `BMT5_INDUSTRY_COPPER` | 6 | Мідь |
| `BMT5_INDUSTRY_GOLD` | 7 | Золото |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | Пиломатеріали та деревина |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | Промислові метали |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | Дорогоцінні метали |
| `BMT5_INDUSTRY_PAPER` | 11 | Папір |
| `BMT5_INDUSTRY_SILVER` | 12 | Срібло |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Спеціальна хімія |
| `BMT5_INDUSTRY_STEEL` | 14 | Сталь |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | Реклама |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | Мовлення |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | Ігри та мультимедіа |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | Розваги |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | Інтернет-контент |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | Видавнича справа |
| `BMT5_INDUSTRY_TELECOM` | 21 | Телекомунікації |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | Виробництво одягу |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | Роздрібна торгівля одягом |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | Виробники автомобілів |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | Автозапчастини |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | Автодилери |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | Універмаги |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | Взуття та аксесуари |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | Меблі та оздоблення |
| `BMT5_INDUSTRY_GAMBLING` | 30 | Азартні ігри |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | Роздрібна торгівля товарами для дому |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | Інтернет-торгівля |
| `BMT5_INDUSTRY_LEISURE` | 33 | Дозвілля |
| `BMT5_INDUSTRY_LODGING` | 34 | Готельний бізнес |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | Предмети розкоші |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | Упаковка та тара |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | Персональні послуги |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | Транспорт для відпочинку |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | Житлове будівництво |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | Курорти та казино |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | Ресторани |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | Спеціалізована роздрібна торгівля |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | Текстильне виробництво |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | Туристичні послуги |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | Напої - пивовари |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | Напої - безалкогольні |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | Напої - винороби |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | Кондитери |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | Дискаунтери |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | Освіта та навчання |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | Сільськогосподарська продукція |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | Дистрибуція продуктів харчування |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | Продуктові магазини |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | Побутові товари |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | Фасовані продукти |
| `BMT5_INDUSTRY_TOBACCO` | 56 | Тютюн |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | Нафтогазове буріння |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | Нафта і газ - розвідка та видобуток |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | Нафтогазове обладнання |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | Інтегровані нафтогазові компанії |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | Нафтогазовий мідстрім |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | Нафтопереробка |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | Енергетичне вугілля |
| `BMT5_INDUSTRY_URANIUM` | 64 | Уран |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Біржовий фонд |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | Управління активами |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | Банки - диверсифіковані |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | Банки - регіональні |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | Ринки капіталу |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Закритий фонд - борговий |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Закритий фонд - акціонерний |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Закритий фонд - іноземний |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | Кредитні послуги |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | Фінансовий конгломерат |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | Фінансові дані та біржі |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | Страхові брокери |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | Страхування - диверсифіковане |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | Страхування - життя |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | Страхування - майнове та від нещасних випадків |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | Страхування - перестрахування |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | Страхування - спеціалізоване |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | Іпотечне фінансування |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Компанії-оболонки |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | Біотехнології |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | Діагностика та дослідження |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | Виробники ліків - загальні |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | Виробники ліків - спеціалізовані |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | Плани медичного страхування |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | Послуги медичної інформації |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | Медичні заклади |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | Медичні пристрої |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | Медична дистрибуція |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | Медичні інструменти та матеріали |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | Аптечні мережі |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | Аерокосмічна та оборонна галузь |
| `BMT5_INDUSTRY_AIRLINES` | 96 | Авіакомпанії |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | Аеропорти та авіапослуги |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | Будівельні вироби та обладнання |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | Офісне обладнання та матеріали |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | Конгломерати |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | Консалтингові послуги |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | Електрообладнання та комплектуючі |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | Інжиніринг та будівництво |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | Сільськогосподарська та важка техніка |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | Промислова дистрибуція |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | Експлуатація інфраструктури |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | Вантажні та логістичні послуги |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | Морські перевезення |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | Металообробка |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | Контроль забруднення та очищення |
| `BMT5_INDUSTRY_RAILROADS` | 111 | Залізниці |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | Оренда та лізинг |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | Послуги безпеки та охорони |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | Спеціалізовані бізнес-послуги |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | Спеціалізоване промислове обладнання |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | Послуги з підбору персоналу |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | Інструменти та аксесуари |
| `BMT5_INDUSTRY_TRUCKING` | 118 | Вантажні автоперевезення |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | Управління відходами |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | Нерухомість - девелопмент |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | Нерухомість - диверсифікована |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | Послуги з нерухомості |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - диверсифікований |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - медичні заклади |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - готелі та мотелі |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - промисловий |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - іпотечний |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - офісний |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - житловий |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - роздрібний |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - спеціалізований |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | Комунікаційне обладнання |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | Комп'ютерне апаратне забезпечення |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | Побутова електроніка |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | Електронні компоненти |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | Дистрибуція електроніки та комп'ютерів |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | Послуги інформаційних технологій |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | Науково-технічні прилади |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | Обладнання та матеріали для напівпровідників |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | Напівпровідники |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | Програмне забезпечення - прикладне |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | Програмне забезпечення - інфраструктурне |
| `BMT5_INDUSTRY_SOLAR` | 143 | Сонячна енергетика |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | Комунальні послуги - диверсифіковані |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | Комунальні послуги - незалежні виробники електроенергії |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | Комунальні послуги - відновлювані |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | Комунальні послуги - регульована електроенергетика |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | Комунальні послуги - регульований газ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | Комунальні послуги - регульоване водопостачання |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Комунальні послуги - перший (маркер діапазону) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Комунальні послуги - останній (маркер діапазону) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (для поля `option_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | Європейський опціон - виконання лише при закінченні терміну |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | Американський опціон - виконання будь-коли |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (для поля `option_right`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Опціон Call - право купити |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Опціон Put - право продати |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (для поля `order_gtc_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Дозволені ордери Good Till Cancelled |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | Лише денні ордери |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Денні, крім stops |

### `BMT5_ENUM_ORDER_TYPE` (для поля `order_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ринковий ордер Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ринковий ордер Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Відкладений ордер Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Відкладений ордер Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Відкладений ордер Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Відкладений ордер Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Відкладений ордер Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Відкладений ордер Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ордер Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (для поля `sector`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | Невизначений сектор |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | Базові матеріали |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | Комунікаційні послуги |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | Циклічні споживчі товари |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | Захисні споживчі товари |
| `BMT5_SECTOR_CURRENCY` | 5 | Валюта |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | Криптовалюта |
| `BMT5_SECTOR_ENERGY` | 7 | Енергетика |
| `BMT5_SECTOR_FINANCIAL` | 8 | Фінанси |
| `BMT5_SECTOR_HEALTHCARE` | 9 | Охорона здоров'я |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | Промисловість |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | Нерухомість |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | Технології |
| `BMT5_SECTOR_UTILITIES` | 13 | Комунальні послуги |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (для поля `swap_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | Без swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | Swap у points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | Swap у базовій валюті символу |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | Swap у валюті маржі |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | Swap у валюті депозиту |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | Swap у валюті прибутку |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | Річний відсоток від поточної ціни |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | Річний відсоток від ціни відкриття |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | Переоткриття за поточною ціною |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Переоткриття за ціною Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (для поля `swap_rollover_3days`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | Неділя |
| `BMT5_MONDAY` | 1 | Понеділок |
| `BMT5_TUESDAY` | 2 | Вівторок |
| `BMT5_WEDNESDAY` | 3 | Середа |
| `BMT5_THURSDAY` | 4 | Четвер |
| `BMT5_FRIDAY` | 5 | П'ятниця |
| `BMT5_SATURDAY` | 6 | Субота |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (для поля `trade_calc_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Режим Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex без кредитного плеча |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Ф'ючерси |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD на індекс |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD з кредитним плечем |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | Біржові акції |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Біржові ф'ючерси |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Ф'ючерси FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | Біржові облігації |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | Акції MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | Облігації MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | Службова застава |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (для поля `trade_exe_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Виконання за запитом |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | Миттєве виконання |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | Ринкове виконання |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | Біржове виконання |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (для поля `trade_mode`)

**Константи Python:**

| Константа | Значення | Опис |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | Торгівлю вимкнено |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | Дозволено лише long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | Дозволено лише short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | Лише закриття |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | Повний торговий режим |

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC з автоматичним перепідключенням через `execute_with_reconnect`.
* **Типовий тайм-аут:** якщо `deadline` дорівнює `None`, метод чекатиме нескінченно (або до тайм-ауту сервера).
* **РЕКОМЕНДОВАНИЙ метод:** це найефективніший спосіб отримати дані символу — один виклик повертає 100+ полів.
* **Продуктивність:** отримання всіх параметрів в одному виклику значно швидше, ніж кілька викликів `symbol_info_*`.
* **Побудова запиту:** створіть об'єкт `SymbolParamsManyRequest` і встановіть потрібні поля.
* **Запит одного символу:** встановіть `symbol_name` у запиті, щоб отримати дані для одного конкретного символу.
* **Запит усіх символів:** залиште `symbol_name` порожнім, щоб отримати всі символи.
* **Пагінація:** використовуйте `page_number` та `items_per_page` для великих списків символів, щоб контролювати розмір корисного навантаження.
* **Порядок сортування:** використовуйте `sort_type`, щоб контролювати порядок результатів (за алфавітом або за індексом MQL).
* **Доступ до полів:** отримуйте доступ до полів безпосередньо з об'єктів `SymbolParameters` (напр., `info.bid`, `info.spread`).
* **Повні дані:** кожен `SymbolParameters` містить 112 полів, включно з цінами, обсягами, маржею, swap, часом сесій тощо.
* **Нульові значення:** деякі поля можуть бути нульовими, якщо вони не застосовні до типу символу.

---

## 🔗 Приклади використання

### 1) Отримати всі параметри для одного символу (РЕКОМЕНДОВАНО)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Створити запит для одного символу
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Отримати всі параметри EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Символ: {info.name}")
    print(f"Опис: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Знаки: {info.digits}")
    print(f"Розмір контракту: {info.trade_contract_size}")
    print(f"Значення tick: {info.trade_tick_value}")
    print(f"Мін. обсяг: {info.volume_min}")
    print(f"Макс. обсяг: {info.volume_max}")
    print(f"Крок обсягу: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) Отримати всі символи з пагінацією

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Створити запит з пагінацією
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Отримати першу сторінку
data = await account.symbol_params_many(request)

print(f"Усього символів: {data.symbols_total}")
print(f"Отримано: {len(data.symbol_infos)} символів на сторінці {data.page_number}")
print(f"Елементів на сторінці: {data.items_per_page}")

# Показати перші 10 символів
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) Перебрати всі сторінки

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Отримати всі символи за допомогою пагінації"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Створити запит для поточної сторінки
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Отримати сторінку
        data = await account.symbol_params_many(request)

        # Додати символи до списку
        all_symbols.extend(data.symbol_infos)

        print(f"Сторінка {page_number}: отримано {len(data.symbol_infos)} символів")

        # Перевірити, чи отримали всі символи
        if len(all_symbols) >= data.symbols_total:
            break

        # Перевірити, чи ця сторінка порожня
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Усього отримано символів: {len(all_symbols)}")
    return all_symbols

# Використання
symbols = await get_all_symbols(account)
```

### 4) Порівняти spread між символами

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати всі символи
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Сортувати за spread (спочатку найнижчий)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Символи з найнижчими spread:")
print(f"{'Символ':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) Знайти символи для торгівлі за конкретними критеріями

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати всі символи
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Фільтрувати за критеріями
tradeable = []
for info in data.symbol_infos:
    # Перевірити, чи символ відповідає торговим критеріям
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

print(f"Знайдено {len(tradeable)} символів для торгівлі:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) Побудувати таблицю порівняння символів

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати конкретні символи
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Значення tick: {info.trade_tick_value}")
        print(f"  Розмір контракту: {info.trade_contract_size}")
        print(f"  Мін./Макс. обсяг: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Початкова маржа: {info.margin_initial}")
```

### 7) Отримати символи з тайм-аутом

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Створити запит
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Встановити крайній термін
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
    print(f"Тайм-аут або помилка: {e}")
```

### 8) Обчислити торгові витрати з параметрів символу

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Обчислити вартість spread та вимогу до маржі"""

    # Отримати параметри символу
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Символ {symbol} не знайдено")
        return

    info = data.symbol_infos[0]

    # Обчислити вартість spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Вимога до маржі
    margin_initial = info.margin_initial

    print(f"\nТоргові витрати {symbol} (Обсяг: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Вартість spread: ${spread_cost:.2f}")
    print(f"  Початкова маржа: ${margin_initial:.2f}")
    print(f"  Значення tick: ${tick_value:.2f}")
    print(f"  Розмір контракту: {info.trade_contract_size}")
    print(f"  Валюта: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Використання
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 Дивіться також

* [symbol_info_double](./symbol_info_double.md) - Отримати одну властивість типу double
* [symbol_info_integer](./symbol_info_integer.md) - Отримати одну властивість типу integer
* [symbol_info_string](./symbol_info_string.md) - Отримати одну властивість типу string
* [symbol_info_tick](./symbol_info_tick.md) - Отримати дані поточного tick
* [symbol_name](./symbol_name.md) - Отримати ім'я символу за індексом
