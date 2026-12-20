# একবারে symbol-এর সব parameter নিন

> **Request:** এক call-এ symbol-এর সব parameter সংগ্রহ করুন। একাধিক property পড়ার ক্ষেত্রে এটিই সুপারিশকৃত পদ্ধতি।

**API information:**

* **low-level API:** `MT5Account.symbol_params_many(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto সংজ্ঞা:** `SymbolParamsMany` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **method:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **জেনারেট করা low-level client:** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** এক call-এ symbol-এর 100-এর বেশি parameter দেয়, যেমন price, Spread, margin, swap ও volume।
* **কেন দরকার।** কয়েক ডজন `symbol_info_*` call করার বদলে একবারেই একাধিক property পাওয়া যায়।
* **কখন ব্যবহার করবেন।** symbol-এর সম্পূর্ণ data দরকার হলে এই method নিন। শুধু একটি property চাইলে `symbol_info_*` ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

কম call-এ symbol-এর data সংগ্রহ করতে এই method ব্যবহার করুন। যেমন:

* এক call-এ symbol-এর সব parameter নেওয়া
* নির্দিষ্ট একটি symbol বা সব symbol-এর data নেওয়া
* symbol-গুলোর তুলনামূলক table তৈরি করা
* trading cost ও margin হিসাব করা
* বিভিন্ন শর্তে symbol filter ও sort করা
* বড় symbol তালিকা pagination করে প্রক্রিয়া করা
* একই symbol-এর জন্য বারবার RPC call এড়ানো

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_params_many - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## Method signature

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Request message:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Reply message:**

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

**`SymbolParameters` message-এর গঠন:**

`SymbolParameters` message-এ **116টি field** আছে। এগুলো নিচের category-গুলোতে সাজানো:

**1. Price data (9টি field)**

- `bid`, `ask`, `last` - বর্তমান মূল্য
- `bid_high`, `bid_low` — Bid price-এর সীমা
- `ask_high`, `ask_low` — Ask price-এর সীমা
- `last_high`, `last_low` — সর্বশেষ price-এর সীমা

**2. Volume data (10টি field)**

- `volume`, `volume_high`, `volume_low` — lot-এ প্রকাশিত volume
- `volume_real`, `volume_high_real`, `volume_low_real` - প্রকৃত volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` — volume-এর সীমা

**3. Spread ও নির্ভুলতা (4টি field)**

- `spread` — points-এ বর্তমান Spread
- `spread_float` — পরিবর্তনশীল Spread-এর flag
- `digits` — দশমিকের পরের ঘরের সংখ্যা
- `point` — এক point-এর মান

**4. Contract ও trading parameter (10টি field)**

- `trade_contract_size` — contract size
- `trade_tick_size` — tick size
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` — tick-এর value
- `trade_accrued_interest` — accrued interest
- `trade_face_value` — face value
- `trade_liquidity_rate` — liquidity rate
- `trade_stops_level`, `trade_freeze_level` — Stop level

**5. Margin requirement (4টি field)**

- `margin_initial`, `margin_maintenance` — initial ও maintenance margin
- `margin_hedged` - Hedged margin
- `margin_hedged_use_leg` — hedged margin হিসাব করতে leg ব্যবহার করা

**6. Swap data (11টি field)**

- `swap_long`, `swap_short` - Long/Short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - দৈনিক swap
- `swap_mode` — swap গণনার mode
- `swap_rollover_3days` - তিনগুণ swap প্রয়োগের দিন

**7. Session statistics (14টি field)**

- `session_volume`, `session_turnover`, `session_interest` — session-এর মোট পরিমাণ
- `session_buy_orders_volume`, `session_sell_orders_volume` - order-এর volume
- `session_open`, `session_close`, `session_aw` — session-এর price
- `session_price_settlement` - নিষ্পত্তির মূল্য
- `session_price_limit_min`, `session_price_limit_max` - মূল্যের সীমা
- `session_deals` — deal-এর সংখ্যা
- `session_buy_orders`, `session_sell_orders` - order-এর সংখ্যা

**8. Options data (3টি field)**

- `option_strike` - Strike মূল্য
- `option_mode` — option mode
- `option_right` - Option-এর অধিকার (call/put)

**9. Greeks ও pricing (8টি field)**

- `price_theoretical` - তাত্ত্বিক মূল্য
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - মূল্যের সংবেদনশীলতা

**10. Market statistics (2টি field)**

- `price_change` - মূল্যের পরিবর্তন
- `price_volatility` - অস্থিরতা

**11. Timestamps (8টি field)**

- `time`, `time_msc` - সর্বশেষ আপডেটের সময় (broker-এর server-এর timezone)
- `start_time` - trading শুরুর সময়
- `expiration_time` - মেয়াদ শেষ হওয়ার সময়
- `time_utc`, `time_msc_utc` - UTC-তে সর্বশেষ আপডেটের সময়
- `start_time_utc`, `expiration_time_utc` - UTC-তে trading শুরু / মেয়াদ শেষ হওয়ার সময়

**12. Trading mode (9টি field)**

- `trade_calc_mode` — calculation mode
- `trade_mode` — trading mode
- `trade_exe_mode` — execution mode
- `expiration_mode` — order expiration mode
- `filling_mode` — order filling mode
- `order_mode` — order mode
- `order_gtc_mode` — GTC mode
- `chart_mode` — chart mode
- `ticks_book_depth` — order book depth

**13. Identifier ও description (11টি field)**

- `name` - symbol-এর নাম
- `sym_description` — symbol-এর description (field-এর নাম `sym_description`, `description` নয়)
- `path` - symbol-এর path
- `currency_base`, `currency_profit`, `currency_margin` - currency
- `isin` - ISIN কোড
- `basis` - basis
- `category` - category
- `page` - page
- `formula` - সূত্র

**14. শ্রেণিবিন্যাস (6টি field)**

- `sector`, `sector_name` - খাত
- `industry`, `industry_name` - শিল্প
- `country` - দেশ
- `bank` - ব্যাংক

**15. Display ও status (6টি field)**

- `exist` - symbol বিদ্যমান
- `select` - symbol নির্বাচিত
- `visible` - symbol দৃশ্যমান
- `subscription_delay` - Subscription-এর বিলম্ব
- `background_color` - ব্যাকগ্রাউন্ডের রং
- `custom` - কাস্টম data

**16. exchange (1টি field)**

- `exchange` - exchange-ের নাম

**মোট: 116টি field** — এক call-এই symbol-এর সম্পূর্ণ তথ্য পাওয়া যায়।

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request` | `SymbolParamsManyRequest` (আবশ্যক) | filter ও pagination parameter-সহ request object |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | operation বাতিল করার event |

### Request-এর field-গুলো

| Field | Type | বিবরণ |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (ঐচ্ছিক) | symbol-এর নাম দিয়ে filter করুন (না দিলে বা খালি রাখলে সব symbol ফেরত আসে) |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ঐচ্ছিক) | ফলাফল সাজানোর ক্রম |
| `page_number` | `int32` (ঐচ্ছিক) | pagination-এর page number (0-based, default 0) |
| `items_per_page` | `int32` (ঐচ্ছিক) | প্রতি page-এ item-এর সংখ্যা (0 বা না দিলে সব item ফেরত আসে) |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | symbol-এর parameter object-গুলোর তালিকা |
| `symbols_total` | `int32` | `int` | মোট symbol-এর সংখ্যা |
| `page_number` | `int32` (ঐচ্ছিক) | `int` | বর্তমান page number |
| `items_per_page` | `int32` (ঐচ্ছিক) | `int` | প্রতি page-এ item-এর সংখ্যা |

**Return value:** method-টি `SymbolParamsManyData` object ফেরত দেয়। এতে symbol-এর parameter-গুলোর তালিকা ও pagination-এর তথ্য থাকে।

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

> **Note:** সব enum `mt5_term_api_account_helper_pb2` module থেকে পাওয়া যায়। এই method-এ **14টি enum** ও মোট **231টি constant** আছে।

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (request parameter)

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | symbol-এর নাম ঊর্ধ্বক্রমে (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | symbol-এর নাম নিম্নক্রমে (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL index ঊর্ধ্বক্রমে |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL index নিম্নক্রমে |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (`chart_mode` field-এর জন্য)

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid মূল্যের ওপর ভিত্তি করে বার |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last মূল্যের ওপর ভিত্তি করে বার |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`filling_mode` field-এর জন্য)

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - সম্পূর্ণ পূরণ করুন অথবা বাতিল করুন |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - উপলব্ধ volume পূরণ করুন |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return execution mode |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - order বুকে order রাখুন |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (`industry` field-এর জন্য)

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | অসংজ্ঞায়িত |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | কৃষি উপকরণ |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | অ্যালুমিনিয়াম |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | নির্মাণসামগ্রী |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | রাসায়নিক পদার্থ |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | কোকিং কয়লা |
| `BMT5_INDUSTRY_COPPER` | 6 | তামা |
| `BMT5_INDUSTRY_GOLD` | 7 | স্বর্ণ |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | কাঠ ও কাঠজাত উপকরণ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | শিল্পে ব্যবহৃত ধাতু |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | মূল্যবান ধাতু |
| `BMT5_INDUSTRY_PAPER` | 11 | কাগজ |
| `BMT5_INDUSTRY_SILVER` | 12 | রুপা |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | বিশেষায়িত রাসায়নিক পদার্থ |
| `BMT5_INDUSTRY_STEEL` | 14 | ইস্পাত |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | বিজ্ঞাপন |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | সম্প্রচার |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | গেমিং ও মাল্টিমিডিয়া |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | বিনোদন |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | ইন্টারনেট কনটেন্ট |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | প্রকাশনা |
| `BMT5_INDUSTRY_TELECOM` | 21 | টেলিযোগাযোগ |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | পোশাক উৎপাদন |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | পোশাকের খুচরা বিক্রয় |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | মোটরযান উৎপাদনকারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | মোটরযানের যন্ত্রাংশ |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | মোটরযান বিক্রয়কারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | ডিপার্টমেন্ট স্টোর |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | জুতা ও আনুষঙ্গিক সামগ্রী |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | গৃহসজ্জার সামগ্রী |
| `BMT5_INDUSTRY_GAMBLING` | 30 | জুয়া |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | গৃহ উন্নয়নসামগ্রীর খুচরা বিক্রয় |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | অনলাইন খুচরা বিক্রয় |
| `BMT5_INDUSTRY_LEISURE` | 33 | অবসর বিনোদন |
| `BMT5_INDUSTRY_LODGING` | 34 | আবাসন সেবা |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | বিলাসবহুল পণ্য |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | প্যাকেজিং ও কনটেইনার |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | ব্যক্তিগত সেবা |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | বিনোদনমূলক যানবাহন |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | আবাসিক ভবন নির্মাণ |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | রিসোর্ট ও ক্যাসিনো |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | রেস্তোরাঁ |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | বিশেষায়িত খুচরা বিক্রয় |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | বস্ত্র উৎপাদন |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | ভ্রমণ সেবা |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | পানীয় - বিয়ার উৎপাদনকারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | পানীয় - অ্যালকোহলমুক্ত |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | পানীয় - ওয়াইন উৎপাদনকারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | মিষ্টান্ন উৎপাদনকারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | ছাড়মূল্যের দোকান |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | শিক্ষা ও প্রশিক্ষণ |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | কৃষিপণ্য |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | খাদ্য বিতরণ |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | মুদি দোকান |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | গৃহস্থালি পণ্য |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | প্যাকেটজাত খাদ্য |
| `BMT5_INDUSTRY_TOBACCO` | 56 | তামাক |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | তেল ও গ্যাসের কূপ খনন |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | তেল ও গ্যাস অনুসন্ধান ও উৎপাদন |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | তেল ও গ্যাসের সরঞ্জাম |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | সমন্বিত তেল ও গ্যাস শিল্প |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | তেল ও গ্যাস পরিবহন ও সংরক্ষণ |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | তেল ও গ্যাস পরিশোধন |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | তাপ উৎপাদনের কয়লা |
| `BMT5_INDUSTRY_URANIUM` | 64 | ইউরেনিয়াম |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | exchange-ে লেনদেনযোগ্য ফান্ড |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | সম্পদ ব্যবস্থাপনা |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | ব্যাংক - বহুমুখী |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | ব্যাংক - আঞ্চলিক |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | পুঁজিবাজার |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | Closed-End Fund - ঋণ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | Closed-End Fund - ইকুইটি |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | Closed-End Fund - বিদেশি |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | ঋণ সেবা |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | আর্থিক শিল্পগোষ্ঠী |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | আর্থিক data ও exchange |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | বীমা broker |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | বীমা - বহুমুখী |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | বীমা - জীবন |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | বীমা - সম্পত্তি ও দুর্ঘটনা |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | বীমা - পুনর্বীমা |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | বীমা - বিশেষায়িত |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | বন্ধকি ঋণের অর্থায়ন |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | Shell কোম্পানি |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | জীবপ্রযুক্তি |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | রোগ নির্ণয় ও গবেষণা |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | ওষুধ উৎপাদনকারী প্রতিষ্ঠান - সাধারণ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | ওষুধ উৎপাদনকারী প্রতিষ্ঠান - বিশেষায়িত |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | স্বাস্থ্যসেবা পরিকল্পনা |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | স্বাস্থ্য তথ্যসেবা |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | চিকিৎসাসেবা প্রতিষ্ঠান |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | চিকিৎসা ডিভাইস |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | চিকিৎসাসামগ্রী বিতরণ |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | চিকিৎসা যন্ত্রপাতি ও সরবরাহসামগ্রী |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | ওষুধের খুচরা বিক্রেতা |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | মহাকাশ, বিমান ও প্রতিরক্ষা শিল্প |
| `BMT5_INDUSTRY_AIRLINES` | 96 | বিমান পরিবহন সংস্থা |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | বিমানবন্দর ও বিমান চলাচল সেবা |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | নির্মাণপণ্য ও সরঞ্জাম |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | ব্যবসায়িক সরঞ্জাম ও সরবরাহসামগ্রী |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | বহুমুখী শিল্পগোষ্ঠী |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | পরামর্শ সেবা |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | বৈদ্যুতিক সরঞ্জাম ও যন্ত্রাংশ |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | প্রকৌশল ও নির্মাণ |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | কৃষি ও ভারী যন্ত্রপাতি |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | শিল্পপণ্য বিতরণ |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | অবকাঠামো পরিচালনা |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | freight ও logistics service |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | সমুদ্রপথে পণ্য পরিবহন |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | ধাতব পণ্য তৈরি |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | দূষণ নিয়ন্ত্রণ ও পরিশোধন ব্যবস্থা |
| `BMT5_INDUSTRY_RAILROADS` | 111 | রেলপথ |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | ভাড়া ও লিজিং সেবা |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | নিরাপত্তা ও সুরক্ষা সেবা |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | বিশেষায়িত ব্যবসায়িক সেবা |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | বিশেষায়িত শিল্প যন্ত্রপাতি |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | কর্মী নিয়োগ ও কর্মসংস্থান সেবা |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | যন্ত্রপাতি ও আনুষঙ্গিক সামগ্রী |
| `BMT5_INDUSTRY_TRUCKING` | 118 | ট্রাকে পণ্য পরিবহন |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | বর্জ্য ব্যবস্থাপনা |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | রিয়েল এস্টেট - উন্নয়ন |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | রিয়েল এস্টেট - বহুমুখী |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | রিয়েল এস্টেট সেবা |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - বহুমুখী |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - স্বাস্থ্যসেবা প্রতিষ্ঠান |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - হোটেল ও মোটেল |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - শিল্প |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - বন্ধকি ঋণ |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - অফিস |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - আবাসিক |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - খুচরা বিক্রয় |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - বিশেষায়িত |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | যোগাযোগ সরঞ্জাম |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | কম্পিউটার হার্ডওয়্যার |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | ভোক্তা ইলেকট্রনিকস |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | ইলেকট্রনিক যন্ত্রাংশ |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | ইলেকট্রনিকস ও কম্পিউটার বিতরণ |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | তথ্যপ্রযুক্তি সেবা |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | বৈজ্ঞানিক ও প্রযুক্তিগত যন্ত্রপাতি |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | সেমিকন্ডাক্টর সরঞ্জাম ও উপকরণ |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | সেমিকন্ডাক্টর |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | সফটওয়্যার - অ্যাপ্লিকেশন |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | সফটওয়্যার - অবকাঠামো |
| `BMT5_INDUSTRY_SOLAR` | 143 | সৌরশক্তি |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | জনপরিষেবা - বহুমুখী |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | জনপরিষেবা - স্বাধীন বিদ্যুৎ উৎপাদনকারী প্রতিষ্ঠান |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | জনপরিষেবা - নবায়নযোগ্য শক্তি |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | জনপরিষেবা - নিয়ন্ত্রিত বিদ্যুৎ সরবরাহ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | জনপরিষেবা - নিয়ন্ত্রিত গ্যাস সরবরাহ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | জনপরিষেবা - নিয়ন্ত্রিত পানি সরবরাহ |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | জনপরিষেবার প্রথম মান (range marker) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | জনপরিষেবার শেষ মান (range marker) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (`option_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | ইউরোপীয় Option - শুধু মেয়াদ শেষ হওয়ার সময় অধিকার প্রয়োগ করা যায় |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | আমেরিকান Option - যেকোনো সময় অধিকার প্রয়োগ করা যায় |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (`option_right` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call Option - কেনার অধিকার |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put Option - বিক্রির অধিকার |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (`order_gtc_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled order অনুমোদিত |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | শুধু দৈনিক order |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Stop বাদ দিয়ে দৈনিক order |

### `BMT5_ENUM_ORDER_TYPE` (`order_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | MARKET BUY order |
| `BMT5_ORDER_TYPE_SELL` | 1 | MARKET SELL order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP পেন্ডিং order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP পেন্ডিং order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT পেন্ডিং order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT পেন্ডিং order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By order |

### `BMT5_ENUM_SYMBOL_SECTOR` (`sector` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | অসংজ্ঞায়িত খাত |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | মৌলিক উপকরণ |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | যোগাযোগ সেবা |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | অর্থনৈতিক চক্রনির্ভর ভোক্তাপণ্য |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | অর্থনৈতিক চক্রের প্রভাবমুক্ত ভোক্তাপণ্য |
| `BMT5_SECTOR_CURRENCY` | 5 | currency |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | cryptocurrency |
| `BMT5_SECTOR_ENERGY` | 7 | জ্বালানি |
| `BMT5_SECTOR_FINANCIAL` | 8 | আর্থিক খাত |
| `BMT5_SECTOR_HEALTHCARE` | 9 | স্বাস্থ্যসেবা |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | শিল্প খাত |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | রিয়েল এস্টেট |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | প্রযুক্তি |
| `BMT5_SECTOR_UTILITIES` | 13 | জনপরিষেবা |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (`swap_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | কোনো swap নেই |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | points-এ swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | symbol-এর বেস currency-তে swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | margin currency-তে swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | ডিপোজিট currency-তে swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | প্রফিট currency-তে swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | বর্তমান মূল্যের ওপর বার্ষিক সুদ |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | ওপেন মূল্যের ওপর বার্ষিক সুদ |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | বর্তমান মূল্যে পুনরায় খোলা |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid মূল্যে পুনরায় খোলা |

### `BMT5_ENUM_DAY_OF_WEEK` (`swap_rollover_3days` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | রবিবার |
| `BMT5_MONDAY` | 1 | সোমবার |
| `BMT5_TUESDAY` | 2 | মঙ্গলবার |
| `BMT5_WEDNESDAY` | 3 | বুধবার |
| `BMT5_THURSDAY` | 4 | বৃহস্পতিবার |
| `BMT5_FRIDAY` | 5 | শুক্রবার |
| `BMT5_SATURDAY` | 6 | শনিবার |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (`trade_calc_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex mode |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | লিভারেজ ছাড়া Forex |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | ফিউচারস |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | লিভারেজসহ CFD |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | exchange-ের শেয়ার |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | exchange-ের ফিউচারস |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS ফিউচারস |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | exchange-ের বন্ড |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX শেয়ার |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX বন্ড |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | সেবার জামানত |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (`trade_exe_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | Request অনুযায়ী execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | তাৎক্ষণিক execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | MARKET execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | exchange execution |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (`trade_mode` field-এর জন্য)

**Python constant:**

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | trading নিষ্ক্রিয় |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | শুধু Long অনুমোদিত |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | শুধু Short অনুমোদিত |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | শুধু position বন্ধ করা |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | সম্পূর্ণ trading mode |

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **সুপারিশকৃত method:** একবারে 100-এর বেশি field ফেরত দেয় বলে symbol-এর data পেতে এটি কার্যকর উপায়।
* **Performance:** অনেকগুলো `symbol_info_*` call করার চেয়ে একবারে সব parameter নেওয়া অনেক দ্রুত।
* **Request তৈরি:** `SymbolParamsManyRequest` object তৈরি করে প্রয়োজনীয় field নির্ধারণ করুন।
* **একটি symbol-এর query:** নির্দিষ্ট symbol-এর data পেতে request-এ `symbol_name` দিন।
* **সব symbol-এর query:** সব symbol পেতে `symbol_name` খালি রাখুন।
* **Pagination:** বড় symbol তালিকার payload নিয়ন্ত্রণ করতে `page_number` ও `items_per_page` ব্যবহার করুন।
* **Sort order:** alphabetically বা MQL index অনুযায়ী ফলাফলের ক্রম ঠিক করতে `sort_type` ব্যবহার করুন।
* **Field access:** `SymbolParameters` object-এর field সরাসরি পড়ুন (যেমন `info.bid`, `info.spread`)।
* **সম্পূর্ণ data:** প্রতিটি `SymbolParameters`-এ price, volume, margin, swap ও session time-সহ 112টি field আছে।
* **শূন্য value:** কোনো symbol type-এর জন্য প্রযোজ্য না হলে কিছু field শূন্য থাকতে পারে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) একটি symbol-এর সব parameter পান (সুপারিশকৃত)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# একটি symbol-এর জন্য request তৈরি করুন
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# EURUSD-এর সব parameter পান
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"symbol: {info.name}")
    print(f"বিবরণ: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"দশমিক ঘরের সংখ্যা: {info.digits}")
    print(f"চুক্তির আকার: {info.trade_contract_size}")
    print(f"tick-এর মান: {info.trade_tick_value}")
    print(f"সর্বনিম্ন volume: {info.volume_min}")
    print(f"সর্বোচ্চ volume: {info.volume_max}")
    print(f"volume-এর ধাপ: {info.volume_step}")
    print(f"Long swap: {info.swap_long}")
    print(f"Short swap: {info.swap_short}")
```

### 2) Pagination করে সব symbol নিন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pagination-এর request তৈরি করুন
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# প্রথম page নিন
data = await account.symbol_params_many(request)

print(f"মোট symbol: {data.symbols_total}")
print(f"পাওয়া গেছে: {len(data.symbol_infos)}টি symbol, page {data.page_number}-এ")
print(f"প্রতি page-এ item: {data.items_per_page}")

# প্রথম 10টি symbol দেখান
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) সব page iterate করুন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Pagination ব্যবহার করে সব symbol পান"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # বর্তমান page-এর request তৈরি করুন
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # page নিন
        data = await account.symbol_params_many(request)

        # তালিকায় symbol যোগ করুন
        all_symbols.extend(data.symbol_infos)

        print(f"Page {page_number}: {len(data.symbol_infos)}টি symbol পাওয়া গেছে")

        # সব symbol পাওয়া গেছে কি না পরীক্ষা করুন
        if len(all_symbols) >= data.symbols_total:
            break

        # page-টি খালি কি না যাচাই করুন
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"পাওয়া মোট symbol: {len(all_symbols)}")
    return all_symbols

# ব্যবহার
symbols = await get_all_symbols(account)
```

### 4) বিভিন্ন symbol-এর Spread তুলনা করুন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# সব symbol পান
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Spread অনুযায়ী sort করুন (সর্বনিম্নটি প্রথমে)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("সর্বনিম্ন Spread-যুক্ত symbol-সমূহ:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) নির্দিষ্ট মানদণ্ড অনুযায়ী ট্রেডযোগ্য symbol খুঁজুন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# সব symbol পান
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# মানদণ্ড অনুযায়ী filter করুন
tradeable = []
for info in data.symbol_infos:
    # symbol-টি trading-এর মানদণ্ড পূরণ করে কি না পরীক্ষা করুন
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

print(f"{len(tradeable)}টি ট্রেডযোগ্য symbol পাওয়া গেছে:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"সর্বনিম্ন volume={symbol['min_volume']}, সর্বোচ্চ volume={symbol['max_volume']}")
```

### 6) symbol-এর তুলনামূলক টেবিল তৈরি করুন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# নির্দিষ্ট symbol পান
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  tick-এর মান: {info.trade_tick_value}")
        print(f"  চুক্তির আকার: {info.trade_contract_size}")
        print(f"  সর্বনিম্ন/সর্বোচ্চ volume: {info.volume_min} / {info.volume_max}")
        print(f"  Long/Short swap: {info.swap_long} / {info.swap_short}")
        print(f"  প্রাথমিক margin: {info.margin_initial}")
```

### 7) timeout সহ symbol পান

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Request তৈরি করুন
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# deadline নির্ধারণ করুন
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
    print(f"Timeout অথবা error: {e}")
```

### 8) symbol-এর parameter থেকে trading খরচ গণনা করুন

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Spread-এর খরচ এবং margin-ের প্রয়োজনীয়তা গণনা করুন"""

    # symbol-এর parameter পান
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"symbol {symbol} পাওয়া যায়নি")
        return

    info = data.symbol_infos[0]

    # Spread-এর খরচ গণনা করুন
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # margin-ের প্রয়োজনীয়তা
    margin_initial = info.margin_initial

    print(f"\n{symbol} trading খরচ (volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread-এর খরচ: ${spread_cost:.2f}")
    print(f"  প্রাথমিক margin: ${margin_initial:.2f}")
    print(f"  tick-এর মান: ${tick_value:.2f}")
    print(f"  চুক্তির আকার: {info.trade_contract_size}")
    print(f"  currency: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# ব্যবহার
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 আরও দেখুন

* [symbol_info_double](./symbol_info_double.md) - একটি double property পান
* [symbol_info_integer](./symbol_info_integer.md) - একটি integer property পান
* [symbol_info_string](./symbol_info_string.md) - একটি string property পান
* [symbol_info_tick](./symbol_info_tick.md) - বর্তমান tick data পান
* [symbol_name](./symbol_name.md) - Index অনুযায়ী symbol-এর নাম পান
