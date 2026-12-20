# symbol parameter-கள் அனைத்தையும் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டின் பல பண்புகள் தேவைப்பட்டால், அதன் அளவுருக்கள் அனைத்தையும் ஒரே அழைப்பில் பெற இந்தச் செயல்முறையைப் பயன்படுத்துங்கள்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_params_many(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `SymbolParamsMany` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **உருவாக்கப்பட்ட low-level client:** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** விலை, Spread, margin, swap, volume உள்ளிட்ட 100-க்கும் மேற்பட்ட symbol parameter-களை ஒரே call-இல் பெறவும்.
* **எதற்குப் பயன்படும்?** பல symbol property-களைப் பெறுவதற்கான திறமையான வழி இது: பல `symbol_info_*` call-களுக்குப் பதிலாக ஒரே call போதும்.
* **எப்போது பயன்படுத்த வேண்டும்?** symbol-இன் முழுத் தகவலைப் பெற இதைப் பயன்படுத்தவும். ஒரு குறிப்பிட்ட property-க்கு மட்டும் `symbol_info_*`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

symbol data-ஐத் திறமையாகப் பெற இதைப் பயன்படுத்துங்கள்:

* symbol parameter-கள் அனைத்தையும் ஒரே திறமையான call-இல் பெற
* ஒரு குறிப்பிட்ட symbol-க்கோ எல்லா symbol-களுக்கோ data-ஐப் பெற
* symbol-களை விரிவாக ஒப்பிடும் அட்டவணைகளை உருவாக்க
* trading செலவுகள் மற்றும் margin-களைத் திறமையாகக் கணக்கிட
* பல்வேறு அளவுகோல்களின்படி symbol-களை வடிகட்டி வரிசைப்படுத்த
* பெரிய symbol பட்டியல்களைப் பக்கங்களாகப் பெற
* ஒரே symbol-க்காக பல RPC call-களைத் தவிர்க்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_params_many - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

**symbolParameters அமைப்பு:**

`SymbolParameters` message-இல் **116 field-கள்** வகைகளாகப் பிரிக்கப்பட்டுள்ளன:

**1. விலைத் தரவு (9 field-கள்)**

- `bid`, `ask`, `last` - தற்போதைய விலைகள்
- `bid_high`, `bid_low` - Bid விலை வரம்பு
- `ask_high`, `ask_low` - Ask விலை வரம்பு
- `last_high`, `last_low` - கடைசி விலை வரம்பு

**2. Volume தரவு (10 field-கள்)**

- `volume`, `volume_high`, `volume_low` - lot-களில் volume
- `volume_real`, `volume_high_real`, `volume_low_real` - உண்மையான volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - volume வரம்புகள்

**3. Spread மற்றும் துல்லியம் (4 field-கள்)**

- `spread` - தற்போதைய spread, point-களில்
- `spread_float` - மாறும் Spread-ஐக் குறிக்கும் flag
- `digits` - தசம இலக்கங்கள்
- `point` - point மதிப்பு

**4. Contract மற்றும் trade parameter-கள் (10 field-கள்)**

- `trade_contract_size` - contract அளவு
- `trade_tick_size` - tick அளவு
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick மதிப்புகள்

- `trade_accrued_interest` - சேர்ந்துள்ள வட்டி
- `trade_face_value` - முகமதிப்பு
- `trade_liquidity_rate` - liquidity விகிதம்
- `trade_stops_level`, `trade_freeze_level` - stop level-கள்

**5. Margin தேவைகள் (4 field-கள்)**

- `margin_initial`, `margin_maintenance` - ஆரம்ப மற்றும் பராமரிப்பு margin-கள்
- `margin_hedged` - hedge செய்யப்பட்ட margin
- `margin_hedged_use_leg` - hedge margin-க்குப் பயன்படுத்தும் leg

**6. Swap தரவு (11 field-கள்)**

- `swap_long`, `swap_short` - long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - தினசரி swap-கள்
- `swap_mode` - swap கணக்கீட்டு mode
- `swap_rollover_3days` - triple swap நாள்

**7. Session புள்ளிவிவரங்கள் (14 field-கள்)**

- `session_volume`, `session_turnover`, `session_interest` - session மொத்தங்கள்
- `session_buy_orders_volume`, `session_sell_orders_volume` - order volume-கள்
- `session_open`, `session_close`, `session_aw` - session விலைகள்
- `session_price_settlement` - settlement விலை
- `session_price_limit_min`, `session_price_limit_max` - விலை வரம்புகள்
- `session_deals` - deal-களின் எண்ணிக்கை
- `session_buy_orders`, `session_sell_orders` - order எண்ணிக்கைகள்

**8. Option தரவு (3 field-கள்)**

- `option_strike` - strike விலை
- `option_mode` - option mode
- `option_right` - option உரிமை (call/put)

**9. Greeks மற்றும் விலைத் தகவல் (8 field-கள்)**

- `price_theoretical` - கோட்பாட்டு விலை
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - விலை உணர்திறன்

**10. சந்தைப் புள்ளிவிவரங்கள் (2 field-கள்)**

- `price_change` - விலை மாற்றம்
- `price_volatility` - விலை ஏற்ற இறக்கம்

**11. Timestamp-கள் (8 field-கள்)**

- `time`, `time_msc` - கடைசியாக புதுப்பிக்கப்பட்ட நேரம் (broker server நேர மண்டலம்)
- `start_time` - trading தொடக்க நேரம்
- `expiration_time` - காலாவதி நேரம்
- `time_utc`, `time_msc_utc` - UTC-இல் கடைசியாக புதுப்பிக்கப்பட்ட நேரம்
- `start_time_utc`, `expiration_time_utc` - UTC-இல் trading தொடக்க/காலாவதி நேரம்

**12. Trading mode-கள் (9 field-கள்)**

- `trade_calc_mode` - கணக்கீட்டு mode
- `trade_mode` - trading mode
- `trade_exe_mode` - execution mode
- `expiration_mode` - order காலாவதி mode
- `filling_mode` - order filling mode
- `order_mode` - order mode
- `order_gtc_mode` - GTC mode
- `chart_mode` - chart mode
- `ticks_book_depth` - order book ஆழம்

**13. அடையாளங்கள் மற்றும் விளக்கம் (11 field-கள்)**

- `name` - symbol பெயர்
- `sym_description` - symbol விளக்கம் (குறிப்பு: field பெயர் `description` அல்ல, `sym_description`)
- `path` - symbol path
- `currency_base`, `currency_profit`, `currency_margin` - நாணயங்கள்
- `isin` - ISIN குறியீடு
- `basis` - அடிப்படை
- `category` - வகை
- `page` - பக்கம்
- `formula` - formula

**14. வகைப்பாடு (6 field-கள்)**

- `sector`, `sector_name` - துறை
- `industry`, `industry_name` - தொழில்துறை
- `country` - நாடு
- `bank` - வங்கி

**15. காட்சி மற்றும் நிலை (6 field-கள்)**

- `exist` - symbol உள்ளது
- `select` - symbol தேர்ந்தெடுக்கப்பட்டது
- `visible` - symbol காணப்படுகிறது
- `subscription_delay` - subscription தாமதம்
- `background_color` - பின்னணி நிறம்
- `custom` - custom data

**16. Exchange (1 field)**

- `exchange` - exchange பெயர்

**மொத்தம்: 116 field-கள்** ஒரே திறமையான call-இல் symbol குறித்த முழுத் தகவலையும் வழங்குகின்றன.

---

## 🔽 உள்ளீடு

| அளவுரு     | வகை                                              | விளக்கம்                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | filter மற்றும் pagination அளவுருக்களைக் கொண்ட Request object                |
| `deadline`    | `datetime` (optional)                             | gRPC call-க்கான deadline (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional)                 | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                                   |

### Request புலங்கள்:

| புலம்           | வகை                                | விளக்கம்                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | symbol பெயரால் filter செய்யவும் (காலியாக விட்டால் எல்லா symbol-களும்) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | முடிவுகளை வரிசைப்படுத்தும் முறை                  |
| `page_number`   | `int32` (optional)                  | pagination-க்கான பக்க எண் (0-இல் தொடங்கும்; இயல்புநிலை 0)  |
| `items_per_page`| `int32` (optional)                  | ஒரு பக்கத்தில் உள்ள உருப்படிகள் (0 அல்லது விடுபட்டால் அனைத்தும்)           |

---

## ⬆️ வெளியீடு

| புலம்          | வகை                        | Python Type              | விளக்கம்                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | symbol parameter object-களின் பட்டியல்  |
| `symbols_total`| `int32`                     | `int`                    | symbol-களின் மொத்த எண்ணிக்கை                  |
| `page_number`  | `int32` (optional)          | `int`                    | தற்போதைய பக்க எண்                      |
| `items_per_page`| `int32` (optional)         | `int`                    | ஒரு பக்கத்தில் உள்ள உருப்படிகள்                           |

**திரும்பும் மதிப்பு:** இந்த method symbol parameter பட்டியல் மற்றும் pagination தகவலுடன் `SymbolParamsManyData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** அனைத்து enum-களையும் `mt5_term_api_account_helper_pb2` module-இல் அணுகலாம். இந்த method-இல் **14 enum-களும் மொத்தம் 231 constant-களும்** உள்ளன.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (request அளவுரு)

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | symbol பெயர் ascending (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | symbol பெயர் descending (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL index ஏறுவரிசையில் |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL index இறங்குவரிசையில் |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (`chart_mode` புலத்திற்கானது)

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid விலைகளின் அடிப்படையிலான bar-கள் |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last விலைகளின் அடிப்படையிலான bar-கள் |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`filling_mode` புலத்திற்கானது)

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | முழுமையாக நிறைவேற்று; இல்லையெனில் ரத்து செய் |
| `BMT5_ORDER_FILLING_IOC` | 1 | உடனே நிறைவேற்று அல்லது ரத்து செய்; கிடைக்கும் volume-ஐ மட்டும் நிறைவேற்று |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return execution முறை |
| `BMT5_ORDER_FILLING_BOC` | 3 | order book-இல் வை; இல்லையெனில் ரத்து செய் |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (`industry` புலத்திற்கு)

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | வரையறுக்கப்படாதது |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | வேளாண் இடுபொருட்கள் |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | அலுமினியம் |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | கட்டுமானப் பொருட்கள் |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | வேதிப்பொருட்கள் |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | கோக் நிலக்கரி |
| `BMT5_INDUSTRY_COPPER` | 6 | செம்பு |
| `BMT5_INDUSTRY_GOLD` | 7 | தங்கம் |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | மரப்பொருட்கள் |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | தொழில்துறை உலோகங்கள் |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | விலைமதிப்புள்ள உலோகங்கள் |
| `BMT5_INDUSTRY_PAPER` | 11 | காகிதம் |
| `BMT5_INDUSTRY_SILVER` | 12 | வெள்ளி |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | Specialty வேதிப்பொருட்கள் |
| `BMT5_INDUSTRY_STEEL` | 14 | எஃகு |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | விளம்பரம் |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | ஒளிபரப்பு |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | gaming மற்றும் multimedia |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | பொழுதுபோக்கு |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | இணைய உள்ளடக்கம் |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | வெளியீட்டுத் துறை |
| `BMT5_INDUSTRY_TELECOM` | 21 | தொலைத்தொடர்பு |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | ஆடை உற்பத்தி |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | ஆடை சில்லறை விற்பனை |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | வாகன உற்பத்தியாளர்கள் |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | வாகன உதிரிபாகங்கள் |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | வாகன விற்பனையகங்கள் |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | பல்பொருள் அங்காடிகள் |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | காலணிகள் மற்றும் அணிகலன்கள் |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | உள் அலங்காரப் பொருட்கள் |
| `BMT5_INDUSTRY_GAMBLING` | 30 | சூதாட்டம் |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | வீட்டு மேம்பாட்டுப் பொருட்களின் சில்லறை விற்பனை |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | இணைய சில்லறை விற்பனை |
| `BMT5_INDUSTRY_LEISURE` | 33 | ஓய்வுநேரச் சேவைகள் |
| `BMT5_INDUSTRY_LODGING` | 34 | தங்குமிடங்கள் |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | ஆடம்பரப் பொருட்கள் |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | பொதியிடல் மற்றும் கொள்கலன்கள் |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | தனிநபர் சேவைகள் |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | பொழுதுபோக்கு வாகனங்கள் |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | குடியிருப்பு கட்டுமானம் |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | சுற்றுலா விடுதிகள் மற்றும் casino-கள் |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | உணவகங்கள் |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | சிறப்புப் பொருட்களின் சில்லறை விற்பனை |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | துணி உற்பத்தி |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | பயணச் சேவைகள் |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | பானங்கள் - மதுபான உற்பத்தி |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | மது இல்லாத பானங்கள் |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | மது உற்பத்தி |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | இனிப்புப் பொருள் உற்பத்தி |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | தள்ளுபடி அங்காடிகள் |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | கல்வி மற்றும் பயிற்சி |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | விவசாயப் பொருட்கள் |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | உணவுப் பொருள் விநியோகம் |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | மளிகைக் கடைகள் |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | வீட்டுப் பயன்பாட்டுப் பொருட்கள் |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | பொதியிடப்பட்ட உணவுகள் |
| `BMT5_INDUSTRY_TOBACCO` | 56 | புகையிலை |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | எண்ணெய் மற்றும் எரிவாயு துளையிடுதல் |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | எண்ணெய் மற்றும் எரிவாயு ஆய்வு, உற்பத்தி |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | எண்ணெய் மற்றும் எரிவாயு உபகரணங்கள் |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | ஒருங்கிணைந்த எண்ணெய் மற்றும் எரிவாயு |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | எண்ணெய் மற்றும் எரிவாயு நடுநிலைச் சேவைகள் |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | எண்ணெய் மற்றும் எரிவாயு சுத்திகரிப்பு |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | அனல் நிலக்கரி |
| `BMT5_INDUSTRY_URANIUM` | 64 | யுரேனியம் |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | பரிவர்த்தனை வர்த்தக நிதி (ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | சொத்து மேலாண்மை |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | பல்துறை வங்கிகள் |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | பிராந்திய வங்கிகள் |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | மூலதனச் சந்தைகள் |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | மூடப்பட்ட கடன் நிதி |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | மூடப்பட்ட பங்கு நிதி |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | மூடப்பட்ட வெளிநாட்டு நிதி |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | கடன் சேவைகள் |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | நிதி குழுமம் |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | நிதித் தரவு மற்றும் பரிவர்த்தனைகள் |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | காப்பீட்டு முகவர்கள் |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | பல்துறை காப்பீடு |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | ஆயுள் காப்பீடு |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | சொத்து மற்றும் விபத்துக் காப்பீடு |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | மறுகாப்பீடு |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | சிறப்புக் காப்பீடு |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | அடமான நிதிச் சேவைகள் |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | செயல்பாடற்ற நிறுவனங்கள் |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | உயிரித் தொழில்நுட்பம் |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | நோயறிதல் மற்றும் ஆராய்ச்சி |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | மருந்து உற்பத்தியாளர்கள் - பொதுவகை |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | மருந்து உற்பத்தியாளர்கள் - சிறப்புவகை |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | சுகாதாரக் காப்பீட்டுத் திட்டங்கள் |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | சுகாதாரத் தகவல் சேவைகள் |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | மருத்துவப் பராமரிப்பு நிலையங்கள் |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | மருத்துவ சாதனங்கள் |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | மருத்துவப் பொருள் விநியோகம் |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | மருத்துவக் கருவிகள் மற்றும் பொருட்கள் |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | மருந்தகங்கள் |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | விண்வெளி மற்றும் பாதுகாப்புத் துறை |
| `BMT5_INDUSTRY_AIRLINES` | 96 | விமான நிறுவனங்கள் |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | விமான நிலையங்கள் மற்றும் விமானச் சேவைகள் |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | கட்டுமானப் பொருட்கள் மற்றும் உபகரணங்கள் |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | வணிக உபகரணங்கள் மற்றும் பொருட்கள் |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | பல்வகைத் தொழில் குழுமங்கள் |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | ஆலோசனைச் சேவைகள் |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | மின் உபகரணங்கள் மற்றும் பாகங்கள் |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | பொறியியல் மற்றும் கட்டுமானம் |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | விவசாய மற்றும் கனரக இயந்திரங்கள் |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | தொழில்துறை விநியோகம் |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | உள்கட்டமைப்பு செயல்பாடுகள் |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | சரக்கு போக்குவரத்து மற்றும் தளவாடச் சேவைகள் |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | கடல் சரக்குப் போக்குவரத்து |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | உலோகப் புனைவு |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | மாசுக் கட்டுப்பாடு மற்றும் சுத்திகரிப்பு உபகரணங்கள் |
| `BMT5_INDUSTRY_RAILROADS` | 111 | ரயில்வே |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | வாடகை மற்றும் குத்தகைச் சேவைகள் |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | பாதுகாப்புச் சேவைகள் |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | சிறப்பு வணிகச் சேவைகள் |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | சிறப்பு தொழில்துறை இயந்திரங்கள் |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | பணியாளர் மற்றும் வேலைவாய்ப்புச் சேவைகள் |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | கருவிகள் மற்றும் துணைப் பொருட்கள் |
| `BMT5_INDUSTRY_TRUCKING` | 118 | சாலை சரக்குப் போக்குவரத்து |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | கழிவு மேலாண்மை |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | ரியல் எஸ்டேட் - Development |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | ரியல் எஸ்டேட் - Diversified |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | ரியல் எஸ்டேட் Services |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | பல்துறை REIT |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | சுகாதார நிலைய REIT |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | விடுதி REIT |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | தொழில்துறை REIT |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | அடமான REIT |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | அலுவலக REIT |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | குடியிருப்பு REIT |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | சில்லறை விற்பனை REIT |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | சிறப்பு REIT |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | தொடர்புத் தகவல் சாதனங்கள் |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | கணினி வன்பொருள் |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | நுகர்வோர் மின்னணுவியல் |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | மின்னணுக் கூறுகள் |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | மின்னணு மற்றும் கணினி சாதன விநியோகம் |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | தகவல் தொழில்நுட்பச் சேவைகள் |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | அறிவியல் மற்றும் தொழில்நுட்பக் கருவிகள் |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | குறைக்கடத்தி உபகரணங்கள் மற்றும் பொருட்கள் |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | குறைக்கடத்திகள் |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | மென்பொருள் - பயன்பாடுகள் |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | மென்பொருள் - உள்கட்டமைப்பு |
| `BMT5_INDUSTRY_SOLAR` | 143 | சூரிய ஆற்றல் |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | பல்துறை பயன்பாட்டுச் சேவைகள் |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | சுயாதீன மின்சார உற்பத்தியாளர்கள் |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | புதுப்பிக்கத்தக்க ஆற்றல் பயன்பாட்டுச் சேவைகள் |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | ஒழுங்குபடுத்தப்பட்ட மின்சாரச் சேவைகள் |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | ஒழுங்குபடுத்தப்பட்ட எரிவாயுச் சேவைகள் |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | ஒழுங்குபடுத்தப்பட்ட நீர்ச் சேவைகள் |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | பயன்பாட்டுச் சேவைகளின் தொடக்க வரம்புக் குறியீடு |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | பயன்பாட்டுச் சேவைகளின் இறுதி வரம்புக் குறியீடு |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (`option_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | European option - காலாவதியாகும்போது மட்டுமே பயன்படுத்தலாம் |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | American option - எந்த நேரத்திலும் பயன்படுத்தலாம் |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (`option_right` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call option - வாங்குவதற்கான உரிமை |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put option - விற்பதற்கான உரிமை |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (`order_gtc_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | ரத்து செய்யும் வரை செல்லுபடியாகும் (GTC) order-கள் அனுமதிக்கப்படும் |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | அன்றைய தினத்திற்கான order-கள் மட்டுமே |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | Stop order-களைத் தவிர, அன்றைய தினத்திற்கானவை |

### `BMT5_ENUM_ORDER_TYPE` (`order_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY) |
| `BMT5_ORDER_TYPE_SELL` | 1 | சந்தை விலையில் விற்கும் ஆர்டர் (SELL) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | நிலுவையில் உள்ள BUY LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | நிலுவையில் உள்ள SELL LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | நிலுவையில் உள்ள BUY STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | நிலுவையில் உள்ள SELL STOP ஆர்டர் |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | நிலுவையில் உள்ள BUY STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | நிலுவையில் உள்ள SELL STOP LIMIT ஆர்டர் |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | எதிர்த் திசை நிலையைப் பயன்படுத்தி மூடும் ஆர்டர் (Close By) |

### `BMT5_ENUM_SYMBOL_SECTOR` (`sector` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | வரையறுக்கப்படாதது sector |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | அடிப்படைப் பொருட்கள் |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | தகவல் தொடர்புச் சேவைகள் |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | சுழற்சி சார்ந்த நுகர்வோர் பொருட்கள் |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | அத்தியாவசிய நுகர்வோர் பொருட்கள் |
| `BMT5_SECTOR_CURRENCY` | 5 | நாணயம் |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | கிரிப்டோ நாணயம் |
| `BMT5_SECTOR_ENERGY` | 7 | ஆற்றல் |
| `BMT5_SECTOR_FINANCIAL` | 8 | நிதி |
| `BMT5_SECTOR_HEALTHCARE` | 9 | சுகாதாரம் |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | தொழில்துறை |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | ரியல் எஸ்டேட் |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | தொழில்நுட்பம் |
| `BMT5_SECTOR_UTILITIES` | 13 | பொதுப் பயன்பாட்டுச் சேவைகள் |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (`swap_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | swap இல்லை |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | point-களில் swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | symbol-இன் அடிப்படை நாணயத்தில் swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | margin நாணயத்தில் swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | வைப்பு நாணயத்தில் swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | லாப நாணயத்தில் swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | தற்போதைய விலையின் அடிப்படையில் வருடாந்திர வட்டி |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | தொடக்க விலையின் அடிப்படையில் வருடாந்திர வட்டி |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | தற்போதைய விலையில் மீண்டும் திறத்தல் |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid விலையில் மீண்டும் திறத்தல் |

### `BMT5_ENUM_DAY_OF_WEEK` (`swap_rollover_3days` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | ஞாயிறு |
| `BMT5_MONDAY` | 1 | திங்கள் |
| `BMT5_TUESDAY` | 2 | செவ்வாய் |
| `BMT5_WEDNESDAY` | 3 | புதன் |
| `BMT5_THURSDAY` | 4 | வியாழன் |
| `BMT5_FRIDAY` | 5 | வெள்ளி |
| `BMT5_SATURDAY` | 6 | சனி |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (`trade_calc_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | அந்நியச் செலாவணி முறை |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | leverage இல்லாத Forex |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | குறியீட்டுக்கான CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | leverage உடன் CFD |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | பரிவர்த்தனைப் பங்குகள் |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | பரிவர்த்தனை Futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS Futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | பரிவர்த்தனைப் பத்திரங்கள் |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX பங்குகள் |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX பத்திரங்கள் |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | சேவை collateral |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (`trade_exe_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | request அடிப்படையிலான execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | உடனடி execution |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | சந்தை விலையில் நிறைவேற்றுதல் |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | பரிவர்த்தனை execution |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (`trade_mode` புலத்திற்கு)

**Python constant-கள்:**

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | trading முடக்கப்பட்டுள்ளது |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | long position மட்டும் அனுமதிக்கப்படும் |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | short position மட்டும் அனுமதிக்கப்படும் |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | close செய்வது மட்டும் அனுமதிக்கப்படும் |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | முழுமையான trading mode |

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **பரிந்துரைக்கப்படும் method:** symbol data-ஐப் பெற மிகத் திறமையான வழி இது; ஒரே call-இல் 100-க்கும் மேற்பட்ட field-கள் கிடைக்கும்.
* **செயல்திறன்:** பல `symbol_info_*` call-களைவிட parameter-கள் அனைத்தையும் ஒரே call-இல் பெறுவது மிகவும் வேகமானது.
* **Request உருவாக்குதல்:** `SymbolParamsManyRequest` object-ஐ உருவாக்கி தேவையான field-களை அமைக்கவும்.
* **ஒரு symbol-ஐ மட்டும் பெறுதல்:** குறிப்பிட்ட symbol-இன் data-ஐப் பெற request-இல் `symbol_name` அமைக்கவும்.
* **எல்லா symbol-களையும் பெறுதல்:** symbols அனைத்தையும் பெற `symbol_name`-ஐ காலியாக விடவும்.
* **Pagination:** பெரிய symbol பட்டியல்களில் payload அளவைக் கட்டுப்படுத்த `page_number` மற்றும் `items_per_page` பயன்படுத்துங்கள்.
* **வரிசைப்படுத்தல்:** முடிவுகளை அகர வரிசையிலோ MQL index அடிப்படையிலோ அமைக்க `sort_type` பயன்படுத்துங்கள்.
* **Field அணுகல்:** `SymbolParameters` object-களிலிருந்து field-களை நேரடியாக அணுகுங்கள் (எ.கா., `info.bid`, `info.spread`).
* **விரிவான தரவு:** ஒவ்வொரு `SymbolParameters`-இலும் விலைகள், volume-கள், margin-கள், swap-கள், session நேரங்கள் உள்ளிட்ட 112 field-கள் உள்ளன.
* **பூஜ்ஜிய மதிப்புகள்:** symbol வகைக்குப் பொருந்தாத சில field-களின் மதிப்பு பூஜ்ஜியமாக இருக்கலாம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) ஒரு symbol-க்கான parameter-கள் அனைத்தையும் பெறுதல் (பரிந்துரைக்கப்படுகிறது)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ஒரு symbol-க்கான request-ஐ உருவாக்கவும்
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# EURUSD-இன் அனைத்து parameter-களையும் பெறுதல்
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"வர்த்தகக் குறியீடு: {info.name}")
    print(f"விளக்கம்: {info.sym_description}")
    print(f"விற்பனை விலை (BID): {info.bid}")
    print(f"வாங்கும் விலை (ASK): {info.ask}")
    print(f"விலை இடைவெளி: {info.spread} point-கள்")
    print(f"தசம இலக்கங்கள்: {info.digits}")
    print(f"contract அளவு: {info.trade_contract_size}")
    print(f"tick மதிப்பு: {info.trade_tick_value}")
    print(f"குறைந்தபட்ச volume: {info.volume_min}")
    print(f"அதிகபட்ச volume: {info.volume_max}")
    print(f"volume படி அளவு: {info.volume_step}")
    print(f"Long swap: {info.swap_long}")
    print(f"Short swap: {info.swap_short}")
```

### 2) pagination மூலம் symbols அனைத்தையும் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pagination உடன் request-ஐ உருவாக்கவும்
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# முதல் பக்கத்தைப் பெறவும்
data = await account.symbol_params_many(request)

print(f"மொத்த symbols: {data.symbols_total}")
print(f"Retrieved: {len(data.symbol_infos)} symbols on page {data.page_number}")
print(f"ஒரு பக்கத்தில் உள்ள உருப்படிகள்: {data.items_per_page}")

# முதல் 10 symbols-ஐக் காட்டவும்
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) பக்கங்கள் அனைத்திலும் வரிசையாகச் செல்லுதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Pagination மூலம் அனைத்து symbols-ஐயும் பெறவும்"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # தற்போதைய பக்கத்திற்கான request-ஐ உருவாக்கவும்
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # பக்கத்தைப் பெறவும்
        data = await account.symbol_params_many(request)

        # symbol-ஐச் சேர்த்தல்s to list
        all_symbols.extend(data.symbol_infos)

        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        # அனைத்து symbols-உம் கிடைத்தனவா எனச் சரிபார்க்கவும்
        if len(all_symbols) >= data.symbols_total:
            break

        # இந்தப் பக்கம் காலியாக இருந்ததா எனச் சரிபார்க்கவும்
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"பெறப்பட்ட symbols எண்ணிக்கை: {len(all_symbols)}")
    return all_symbols

# பயன்பாடு
symbols = await get_all_symbols(account)
```

### 4) symbol-களுக்கிடையிலான spread-களை ஒப்பிடுதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbols அனைத்தையும் பெறுதல்
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Spread அடிப்படையில் ஏறுவரிசையில் வரிசைப்படுத்தவும்
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("குறைந்த Spread கொண்ட symbols:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) குறிப்பிட்ட அளவுகோல்களுக்குப் பொருந்தும் trading symbol-களைக் கண்டறிதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbols அனைத்தையும் பெறுதல்
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filter by criteria
tradeable = []
for info in data.symbol_infos:
    # Symbol வர்த்தக நிபந்தனைகளைப் பூர்த்தி செய்கிறதா எனச் சரிபார்க்கவும்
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

print(f"வர்த்தகத்திற்குரிய symbols எண்ணிக்கை: {len(tradeable)}")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) symbol ஒப்பீட்டு அட்டவணையை உருவாக்குதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# குறிப்பிட்ட symbols-ஐப் பெறவும்
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  விலை இடைவெளி: {info.spread} point-கள்")
        print(f"  tick மதிப்பு: {info.trade_tick_value}")
        print(f"  contract அளவு: {info.trade_contract_size}")
        print(f"  Min/அதிகபட்ச volume: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Initial: {info.margin_initial}")
```

### 7) timeout உடன் symbol-களைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Request-ஐ உருவாக்கவும்
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# deadline அமைக்கவும்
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
    print(f"timeout அல்லது பிழை: {e}")
```

### 8) symbol parameter-களிலிருந்து trading செலவுகளைக் கணக்கிடுதல்

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Spread செலவையும் தேவையான margin-ஐயும் கணக்கிடவும்"""

    # symbol-ஐப் பெறுதல் parameters
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"symbol {symbol} கிடைக்கவில்லை")
        return

    info = data.symbol_infos[0]

    # Spread-ஐக் கணக்கிடுதல் cost
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # தேவையான margin
    margin_initial = info.margin_initial

    print(f"\n{symbol} வர்த்தகச் செலவுகள் (Volume: {volume}):")
    print(f"  விலை இடைவெளி: {spread_points} points")
    print(f"  Spread செலவு: ${spread_cost:.2f}")
    print(f"  Initial margin: ${margin_initial:.2f}")
    print(f"  tick மதிப்பு: ${tick_value:.2f}")
    print(f"  contract அளவு: {info.trade_contract_size}")
    print(f"  நாணயம்: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# பயன்பாடு
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_double](./symbol_info_double.md) - ஒரு double property-ஐப் பெற
* [symbol_info_integer](./symbol_info_integer.md) - ஒரு integer property-ஐப் பெற
* [symbol_info_string](./symbol_info_string.md) - ஒரு string property-ஐப் பெற
* [symbol_info_tick](./symbol_info_tick.md) - தற்போதைய tick data-ஐப் பெற
* [symbol_name](./symbol_name.md) - index மூலம் symbol பெயரைப் பெற
