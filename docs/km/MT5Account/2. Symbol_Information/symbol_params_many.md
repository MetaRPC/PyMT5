# យកប៉ារ៉ាម៉ែត្រ Symbol ពេញ

> **សំណើ៖** យកប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ (ណែនាំ បើយកលក្ខណៈច្រើនឱ្យសន្សំ)។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_params_many(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `SymbolParamsMany` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកប៉ារ៉ាម៉ែត្រ symbol ពេញក្នុងការហៅតែម្តង (វាល 100+៖ តម្លៃ, spread, margin, swap, volume)។
* **ហេតុអ្វីត្រូវការ។** វិធីសន្សំបំផុតដើម្បីយកលក្ខណៈ symbol ច្រើន។ ការហៅតែម្តង ជំនួសការហៅ `symbol_info_*` រាប់សិបដង។
* **ពេលណាគួរប្រើ។** ប្រើវិធីនេះ បើចង់បានព័ត៌មាន symbol ពេញ។ ប្រើ `symbol_info_*` តែពេលត្រូវការលក្ខណៈជាក់លាក់មួយ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកទិន្នន័យ symbol ឱ្យសន្សំ៖

* យកប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងការហៅតែម្តង
* យកទិន្នន័យសម្រាប់ symbol មួយ ឬ symbol ទាំងអស់
* សរសេរតារាងប្រៀប symbol ពេញ
* គណនាថ្លៃជួញដូរ និង margin ឱ្យសន្សំ
* ច្រោះ និងតម្រៀប symbol តាមលក្ខខណ្ឌ
* ទាញបញ្ជី symbol ធំតាមទំព័រ
* ជៀសវាងការហៅ RPC ច្រើនសម្រាប់ symbol តែមួយ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_params_many - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**សារស្នើ៖**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**សារឆ្លើយ៖**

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

**រចនាសម្ព័ន្ធ `SymbolParameters`៖**

សារ `SymbolParameters` មាន **116 វាល** ចែកតាមក្រុម៖

**1. ទិន្នន័យតម្លៃ (9 វាល)**

- `bid`, `ask`, `last` - តម្លៃបច្ចុប្បន្ន
- `bid_high`, `bid_low` - ជួរតម្លៃ Bid
- `ask_high`, `ask_low` - ជួរតម្លៃ Ask
- `last_high`, `last_low` - ជួរតម្លៃ Last

**2. ទិន្នន័យ Volume (10 វាល)**

- `volume`, `volume_high`, `volume_low` - volume គិតជា lot
- `volume_real`, `volume_high_real`, `volume_low_real` - volume ពិត
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - ដែនកំណត់ volume

**3. Spread និងភាពច្បាស់ (4 វាល)**

- `spread` - spread បច្ចុប្បន្នគិតជា point
- `spread_float` - ទង់ spread អណ្តែត
- `digits` - ខ្ទង់ទសភាគ
- `point` - តម្លៃ point

**4. កិច្ចសន្យា និងប៉ារ៉ាម៉ែត្រជួញដូរ (10 វាល)**

- `trade_contract_size` - ទំហំកិច្ចសន្យា
- `trade_tick_size` - ទំហំ tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - តម្លៃ tick

- `trade_accrued_interest` - ការប្រាក់បង្គរ
- `trade_face_value` - តម្លៃមុខ
- `trade_liquidity_rate` - អត្រាបរិមាណជួញដូរ
- `trade_stops_level`, `trade_freeze_level` - កម្រិត stop

**5. តម្រូវការ Margin (4 វាល)**

- `margin_initial`, `margin_maintenance` - margin ដើម និង margin ថែទាំ
- `margin_hedged` - margin hedged
- `margin_hedged_use_leg` - ប្រើជើងសម្រាប់ margin hedged

**6. ទិន្នន័យ Swap (11 វាល)**

- `swap_long`, `swap_short` - swap long/short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - swap ប្រចាំថ្ងៃ
- `swap_mode` - របៀបគណនា swap
- `swap_rollover_3days` - ថ្ងៃ swap បីដង

**7. ស្ថិតិ Session (14 វាល)**

- `session_volume`, `session_turnover`, `session_interest` - សរុប session
- `session_buy_orders_volume`, `session_sell_orders_volume` - volume order
- `session_open`, `session_close`, `session_aw` - តម្លៃ session
- `session_price_settlement` - តម្លៃទូទាត់
- `session_price_limit_min`, `session_price_limit_max` - ដែនកំណត់តម្លៃ
- `session_deals` - ចំនួន deal
- `session_buy_orders`, `session_sell_orders` - ចំនួន order

**8. ទិន្នន័យ Option (3 វាល)**

- `option_strike` - តម្លៃ strike
- `option_mode` - របៀប option
- `option_right` - សិទ្ធិ option (call/put)

**9. Greeks និងតម្លៃ (8 វាល)**

- `price_theoretical` - តម្លៃទ្រឹស្តី
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - sensitivity តម្លៃ

**10. ស្ថិតិទីផ្សារ (2 វាល)**

- `price_change` - ការប្តូរតម្លៃ
- `price_volatility` - ការប្រែប្រួល

**11. Timestamp (8 វាល)**

- `time`, `time_msc` - ពេលបន្ទាន់សម័យចុងក្រោយ (ល្វែងម៉ោង server របស់ broker)
- `start_time` - ពេលចាប់ផ្តើមជួញដូរ
- `expiration_time` - ពេលផុតកំណត់
- `time_utc`, `time_msc_utc` - ពេលបន្ទាន់សម័យចុងក្រោយជា UTC
- `start_time_utc`, `expiration_time_utc` - ពេលចាប់ផ្តើមជួញដូរ / ផុតកំណត់ជា UTC

**12. របៀបជួញដូរ (9 វាល)**

- `trade_calc_mode` - របៀបគណនា
- `trade_mode` - របៀបជួញដូរ
- `trade_exe_mode` - របៀបប្រតិបត្តិ
- `expiration_mode` - របៀបផុតកំណត់ order
- `filling_mode` - របៀប filling order
- `order_mode` - របៀប order
- `order_gtc_mode` - របៀប GTC
- `chart_mode` - របៀប chart
- `ticks_book_depth` - ជម្រៅសៀវភៅ

**13. អត្តសញ្ញាណ និងការពិពណ៌នា (11 វាល)**

- `name` - ឈ្មោះ symbol
- `sym_description` - ការពិពណ៌នា symbol (ចំណាំ៖ ឈ្មោះវាលគឺ `sym_description` មិនមែន `description`)
- `path` - ផ្លូវ symbol
- `currency_base`, `currency_profit`, `currency_margin` - រូបិយប័ណ្ណ
- `isin` - កូដ ISIN
- `basis` - basis
- `category` - ប្រភេទ
- `page` - ទំព័រ
- `formula` - រូបមន្ត

**14. ចំណាត់ថ្នាក់ (6 វាល)**

- `sector`, `sector_name` - វិស័យ
- `industry`, `industry_name` - ឧស្សាហកម្ម
- `country` - ប្រទេស
- `bank` - ធនាគារ

**15. ការបង្ហាញ និងស្ថានភាព (6 វាល)**

- `exist` - symbol មាន
- `select` - symbol ត្រូវបានជ្រើស
- `visible` - symbol ឃើញ
- `subscription_delay` - ការពន្យាពេលជាវ
- `background_color` - ពណ៌ផ្ទៃខាងក្រោយ
- `custom` - ទិន្នន័យ custom

**16. Exchange (1 វាល)**

- `exchange` - ឈ្មោះ exchange

**សរុប៖ 116 វាល** ផ្តល់ព័ត៌មាន symbol ពេញក្នុងការហៅតែម្តងដែលសន្សំ។

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request` | `SymbolParamsManyRequest` (ចាំបាច់) | object សំណើ ជាមួយប៉ារ៉ាម៉ែត្រច្រោះ និងទាញតាមទំព័រ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

### វាលសំណើ៖

| វាល | ប្រភេទ | ការពិពណ៌នា |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (ស្រេចចិត្ត) | ច្រោះតាមឈ្មោះ symbol (មិនដាក់ ឬទទេ = symbol ទាំងអស់) |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ស្រេចចិត្ត) | លំដាប់តម្រៀបលទ្ធផល |
| `page_number` | `int32` (ស្រេចចិត្ត) | លេខទំព័រពេលទាញតាមទំព័រ (ចាប់ពី 0, លំនាំដើម 0) |
| `items_per_page` | `int32` (ស្រេចចិត្ត) | ចំនួនក្នុងមួយទំព័រ (0 ឬមិនដាក់ = ទាំងអស់) |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | បញ្ជី object ប៉ារ៉ាម៉ែត្រ symbol |
| `symbols_total` | `int32` | `int` | ចំនួន symbol សរុប |
| `page_number` | `int32` (ស្រេចចិត្ត) | `int` | លេខទំព័របច្ចុប្បន្ន |
| `items_per_page` | `int32` (ស្រេចចិត្ត) | `int` | ចំនួនក្នុងមួយទំព័រ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolParamsManyData` ជាមួយបញ្ជីប៉ារ៉ាម៉ែត្រ symbol និងព័ត៌មានទំព័រ។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** enum ទាំងអស់យកពីម៉ូឌុល `mt5_term_api_account_helper_pb2`។ វិធីនេះប្រើ **14 enum** ជាមួយ **ថេរ 231**។

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ប៉ារ៉ាម៉ែត្រសំណើ)

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | ឈ្មោះ symbol ឡើង (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | ឈ្មោះ symbol ចុះ (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | index MQL ឡើង |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | index MQL ចុះ |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (សម្រាប់វាល `chart_mode`)

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | បារគិតពីតម្លៃ Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | បារគិតពីតម្លៃ Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (សម្រាប់វាល `filling_mode`)

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - បំពេញអស់ ឬបោះបង់ |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - បំពេញ volume ដែលមាន |
| `BMT5_ORDER_FILLING_RETURN` | 2 | របៀបប្រតិបត្តិ Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - ដាក់ order ក្នុងសៀវភៅ |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (សម្រាប់វាល `industry`)

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | មិនកំណត់ |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | ធាតុចូលកសិកម្ម |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | អាលុយមីញ៉ូម |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | សម្ភារៈសំណង់ |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | សារធាតុគីមី |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | ធ្យូងថ្ម coking |
| `BMT5_INDUSTRY_COPPER` | 6 | ទង់ដែង |
| `BMT5_INDUSTRY_GOLD` | 7 | មាស |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | ឈើ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | លោហៈឧស្សាហកម្ម |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | លោហៈមានតម្លៃ |
| `BMT5_INDUSTRY_PAPER` | 11 | ក្រដាស |
| `BMT5_INDUSTRY_SILVER` | 12 | ប្រាក់ |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | សារធាតុគីមីពិសេស |
| `BMT5_INDUSTRY_STEEL` | 14 | ដែកថែប |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | ការផ្សាយពាណិជ្ជកម្ម |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | ការផ្សាយ |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | ហ្គេម និងពហុមេឌា |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | កម្សាន្ត |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | មាតិកាអ៊ីនធឺណិត |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | ការបោះពុម្ព |
| `BMT5_INDUSTRY_TELECOM` | 21 | ទូរគមនាគមន៍ |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | ផលិតសម្លៀកបំពាក់ |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | លក់រាយសម្លៀកបំពាក់ |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | រោងចក្ររថយន្ត |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | គ្រឿងបន្លាស់រថយន្ត |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | ហាងលក់រថយន្ត |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | ផ្សារទំនិញធំ |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | ស្បែកជើង និងគ្រឿងលម្អ |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | គ្រឿងសង្ហារឹម |
| `BMT5_INDUSTRY_GAMBLING` | 30 | ល្បែងស៊ីសង |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | លក់រាយសម្ភារៈផ្ទះ |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | លក់រាយតាមអ៊ីនធឺណិត |
| `BMT5_INDUSTRY_LEISURE` | 33 | ការលំហែ |
| `BMT5_INDUSTRY_LODGING` | 34 | កន្លែងស្នាក់នៅ |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | ទំនិញប្រណីត |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | ការវេចខ្ចប់ និងធុង |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | សេវាផ្ទាល់ខ្លួន |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | យានកម្សាន្ត |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | សំណង់លំនៅឋាន |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | រមណីយដ្ឋាន និងកាស៊ីណូ |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | ភោជនីយដ្ឋាន |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | លក់រាយពិសេស |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | ផលិតវាយនភណ្ឌ |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | សេវាធ្វើដំណើរ |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | ភេសជ្ជៈ - រោងចក្រស្រាបៀរ |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | ភេសជ្ជៈគ្មានជាតិអាល់កុល |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | ភេសជ្ជៈ - រោងចក្រស្រា |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | រោងចក្របង្អែម |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | ហាងបញ្ចុះតម្លៃ |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | ការអប់រំ និងបណ្តុះបណ្តាល |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | ផលិតផលកសិដ្ឋាន |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | ចែកចាយអាហារ |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | ហាងគ្រឿងទេស |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | ផលិតផលគ្រួសារ |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | អាហារវេចខ្ចប់ |
| `BMT5_INDUSTRY_TOBACCO` | 56 | ថ្នាំជក់ |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | ខួងប្រេង និងឧស្ម័ន |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | ប្រេង និងឧស្ម័ន E&P |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | ឧបករណ៍ប្រេង និងឧស្ម័ន |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | ប្រេង និងឧស្ម័នរួម |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | ប្រេង និងឧស្ម័ន midstream |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | ចម្រាញ់ប្រេង និងឧស្ម័ន |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | ធ្យូងថ្មកម្ដៅ |
| `BMT5_INDUSTRY_URANIUM` | 64 | អ៊ុយរ៉ាញ៉ូម |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | មូលនិធិ ETF |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | គ្រប់គ្រងទ្រព្យ |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | ធនាគារ - ចម្រុះ |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | ធនាគារ - តំបន់ |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | ទីផ្សារមូលធន |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | មូលនិធិបិទ - បំណុល |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | មូលនិធិបិទ - ភាគហ៊ុន |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | មូលនិធិបិទ - បរទេស |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | សេវាឥណទាន |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | សាជីវកម្មហិរញ្ញវត្ថុ |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | ទិន្នន័យហិរញ្ញវត្ថុ និង exchange |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | broker ធានារ៉ាប់រង |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | ធានារ៉ាប់រង - ចម្រុះ |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | ធានារ៉ាប់រងអាយុជីវិត |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | ធានារ៉ាប់រងទ្រព្យ និងគ្រោះថ្នាក់ |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | ការធានារ៉ាប់រងឡើងវិញ |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | ធានារ៉ាប់រងពិសេស |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | ហិរញ្ញវត្ថុបញ្ចាំ |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | ក្រុមហ៊ុនសំបក |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | ជីវបច្ចេកវិទ្យា |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | វិនិច្ឆ័យ និងស្រាវជ្រាវ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | ផលិតឱសថ - ទូទៅ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | ផលិតឱសថ - ពិសេស |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | គម្រោងថែទាំសុខភាព |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | សេវាព័ត៌មានសុខភាព |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | មណ្ឌលព្យាបាល |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | ឧបករណ៍វេជ្ជសាស្ត្រ |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | ចែកចាយវេជ្ជសាស្ត្រ |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | ឧបករណ៍ និងសម្ភារៈវេជ្ជសាស្ត្រ |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | លក់រាយឱសថ |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | អវកាស និងការពារជាតិ |
| `BMT5_INDUSTRY_AIRLINES` | 96 | ក្រុមហ៊ុនអាកាសចរណ៍ |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | អាកាសយានដ្ឋាន និងសេវាអាកាស |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | ផលិតផល និងឧបករណ៍សំណង់ |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | ឧបករណ៍ និងសម្ភារៈអាជីវកម្ម |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | សាជីវកម្មចម្រុះ |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | សេវាប្រឹក្សា |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | ឧបករណ៍ និងគ្រឿងអគ្គិសនី |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | វិស្វកម្ម និងសំណង់ |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | គ្រឿងចក្រកសិកម្ម និងធុនធ្ងន់ |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | ចែកចាយឧស្សាហកម្ម |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | ប្រតិបត្តិការហេដ្ឋារចនាសម្ព័ន្ធ |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | សេវាដឹកជញ្ជូន និងឡូជីស្ទិក |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | នាវាដឹកទំនិញ |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | ផលិតលោហៈ |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | ការគ្រប់គ្រងការបំពុល និងការព្យាបាល |
| `BMT5_INDUSTRY_RAILROADS` | 111 | ផ្លូវដែក |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | សេវាជួល |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | សេវាសន្តិសុខ និងការពារ |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | សេវាអាជីវកម្មពិសេស |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | គ្រឿងចក្រឧស្សាហកម្មពិសេស |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | សេវាបុគ្គលិក និងការងារ |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | ឧបករណ៍ និងគ្រឿងបន្ថែម |
| `BMT5_INDUSTRY_TRUCKING` | 118 | ការដឹកតាមរថយន្ត |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | គ្រប់គ្រងកាកសំណល់ |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | អចលនទ្រព្យ - អភិវឌ្ឍ |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | អចលនទ្រព្យ - ចម្រុះ |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | សេវាអចលនទ្រព្យ |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - ចម្រុះ |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - មណ្ឌលសុខភាព |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - សណ្ឋាគារ |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - ឧស្សាហកម្ម |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - បញ្ចាំ |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - ការិយាល័យ |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - លំនៅឋាន |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - លក់រាយ |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - ពិសេស |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | ឧបករណ៍ទំនាក់ទំនង |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | ផ្នែករឹងកុំព្យូទ័រ |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | គ្រឿងអេឡិចត្រូនិកអ្នកប្រើ |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | គ្រឿងអេឡិចត្រូនិក |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | ចែកចាយអេឡិចត្រូនិក និងកុំព្យូទ័រ |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | សេវាបច្ចេកវិទ្យាព័ត៌មាន |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | ឧបករណ៍វិទ្យាសាស្ត្រ និងបច្ចេកទេស |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | ឧបករណ៍ និងសម្ភារៈ semiconductor |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | semiconductor |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | កម្មវិធី - application |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | កម្មវិធី - ហេដ្ឋារចនាសម្ព័ន្ធ |
| `BMT5_INDUSTRY_SOLAR` | 143 | ថាមពលព្រះអាទិត្យ |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | សេវាសាធារណៈ - ចម្រុះ |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | សេវាសាធារណៈ - អ្នកផលិតថាមពលឯករាជ្យ |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | សេវាសាធារណៈ - ថាមពលកកើតឡើងវិញ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | សេវាសាធារណៈ - អគ្គិសនីគ្រប់គ្រង |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | សេវាសាធារណៈ - ឧស្ម័នគ្រប់គ្រង |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | សេវាសាធារណៈ - ទឹកគ្រប់គ្រង |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | Utilities ដំបូង (សញ្ញាជួរ) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | Utilities ចុងក្រោយ (សញ្ញាជួរ) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (សម្រាប់វាល `option_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | option អឺរ៉ុប - ប្រើសិទ្ធិតែពេលផុតកំណត់ |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | option អាមេរិក - ប្រើសិទ្ធិពេលណាក៏បាន |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (សម្រាប់វាល `option_right`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | option Call - សិទ្ធិទិញ |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | option Put - សិទ្ធិលក់ |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (សម្រាប់វាល `order_gtc_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | order Good Till Cancelled ត្រូវបានអនុញ្ញាត |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | តែ order ប្រចាំថ្ងៃ |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | ប្រចាំថ្ងៃ លើកលែង stop |

### `BMT5_ENUM_ORDER_TYPE` (សម្រាប់វាល `order_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | order BUY តាមទីផ្សារ |
| `BMT5_ORDER_TYPE_SELL` | 1 | order SELL តាមទីផ្សារ |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | order BUY LIMIT រង់ចាំ |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | order SELL LIMIT រង់ចាំ |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | order BUY STOP រង់ចាំ |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | order SELL STOP រង់ចាំ |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order BUY STOP LIMIT រង់ចាំ |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order SELL STOP LIMIT រង់ចាំ |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | order Close By |

### `BMT5_ENUM_SYMBOL_SECTOR` (សម្រាប់វាល `sector`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | វិស័យមិនកំណត់ |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | សម្ភារៈមូលដ្ឋាន |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | សេវាទំនាក់ទំនង |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | អ្នកប្រើតាមវដ្ត |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | អ្នកប្រើការពារ |
| `BMT5_SECTOR_CURRENCY` | 5 | រូបិយប័ណ្ណ |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | រូបិយប័ណ្ណគ្រីបតូ |
| `BMT5_SECTOR_ENERGY` | 7 | ថាមពល |
| `BMT5_SECTOR_FINANCIAL` | 8 | ហិរញ្ញវត្ថុ |
| `BMT5_SECTOR_HEALTHCARE` | 9 | សុខភាព |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | ឧស្សាហកម្ម |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | អចលនទ្រព្យ |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | បច្ចេកវិទ្យា |
| `BMT5_SECTOR_UTILITIES` | 13 | សេវាសាធារណៈ |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (សម្រាប់វាល `swap_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | គ្មាន swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | swap គិតជា point |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | swap ជារូបិយប័ណ្ណ base របស់ symbol |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | swap ជារូបិយប័ណ្ណ margin |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | swap ជារូបិយប័ណ្ណដាក់ប្រាក់ |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | swap ជារូបិយប័ណ្ណ profit |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | ការប្រាក់ប្រចាំឆ្នាំពីតម្លៃបច្ចុប្បន្ន |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | ការប្រាក់ប្រចាំឆ្នាំពីតម្លៃបើក |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | បើកឡើងវិញតាមតម្លៃបច្ចុប្បន្ន |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | បើកឡើងវិញតាមតម្លៃ Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (សម្រាប់វាល `swap_rollover_3days`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | ថ្ងៃអាទិត្យ |
| `BMT5_MONDAY` | 1 | ថ្ងៃចន្ទ |
| `BMT5_TUESDAY` | 2 | ថ្ងៃអង្គារ |
| `BMT5_WEDNESDAY` | 3 | ថ្ងៃពុធ |
| `BMT5_THURSDAY` | 4 | ថ្ងៃព្រហស្បតិ៍ |
| `BMT5_FRIDAY` | 5 | ថ្ងៃសុក្រ |
| `BMT5_SATURDAY` | 6 | ថ្ងៃសៅរ៍ |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (សម្រាប់វាល `trade_calc_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | របៀប Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex គ្មាន leverage |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | សន្ទស្សន៍ CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | ភាគហ៊ុន exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | futures exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | futures FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | សញ្ញាប័ណ្ណ exchange |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | ភាគហ៊ុន MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | សញ្ញាប័ណ្ណ MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | ទ្រព្យធានាសេវា |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (សម្រាប់វាល `trade_exe_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | ប្រតិបត្តិតាមសំណើ |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | ប្រតិបត្តិភ្លាម |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | ប្រតិបត្តិតាមទីផ្សារ |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | ប្រតិបត្តិតាម exchange |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (សម្រាប់វាល `trade_mode`)

**ថេរ Python៖**

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | បិទការជួញដូរ |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | អនុញ្ញាតតែ long |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | អនុញ្ញាតតែ short |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | បិទតែប៉ុណ្ណោះ |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | របៀបជួញដូរពេញ |

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **វិធីណែនាំ៖** នេះជាវិធីសន្សំបំផុតដើម្បីយកទិន្នន័យ symbol។ ការហៅតែម្តងត្រឡប់វាល 100+។
* **ល្បឿន៖** យកប៉ារ៉ាម៉ែត្រទាំងអស់ក្នុងការហៅតែម្តងលឿនជាងការហៅ `symbol_info_*` ច្រើនដង។
* **សំណើ៖** បង្កើត object `SymbolParamsManyRequest` រួចកំណត់វាលដែលចង់បាន។
* **សួរ symbol មួយ៖** កំណត់ `symbol_name` ក្នុងសំណើ ដើម្បីយកទិន្នន័យ symbol ជាក់លាក់មួយ។
* **សួរ symbol ទាំងអស់៖** ទុក `symbol_name` ទទេ ដើម្បីយក symbol ទាំងអស់។
* **ទាញតាមទំព័រ៖** ប្រើ `page_number` និង `items_per_page` សម្រាប់បញ្ជី symbol ធំ ដើម្បីគ្រប់គ្រងទំហំទិន្នន័យ។
* **លំដាប់តម្រៀប៖** ប្រើ `sort_type` ដើម្បីកំណត់លំដាប់លទ្ធផល (តាមអក្សរ ឬតាម index MQL)។
* **យកវាល៖** យកវាលផ្ទាល់ពី object `SymbolParameters` (ឧ. `info.bid`, `info.spread`)។
* **ទិន្នន័យពេញ៖** `SymbolParameters` នីមួយៗមាន 112 វាល រួមទាំងតម្លៃ volume margin swap ម៉ោង session ។ល។
* **តម្លៃសូន្យ៖** វាលខ្លះអាចជាសូន្យ បើមិនអនុវត្តចំពោះប្រភេទ symbol នោះ។

---

## 🔗 ឧទាហរណ៍

### 1) យកប៉ារ៉ាម៉ែត្រទាំងអស់សម្រាប់ symbol មួយ (ណែនាំ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Create request for single symbol
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Get all EURUSD parameters
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"Symbol: {info.name}")
    print(f"Description: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
    print(f"Tick Value: {info.trade_tick_value}")
    print(f"Min Volume: {info.volume_min}")
    print(f"Max Volume: {info.volume_max}")
    print(f"Volume Step: {info.volume_step}")
    print(f"Swap Long: {info.swap_long}")
    print(f"Swap Short: {info.swap_short}")
```

### 2) យក symbol ទាំងអស់ជាមួយការទាញតាមទំព័រ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Create request with pagination
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# Get first page
data = await account.symbol_params_many(request)

print(f"Total symbols: {data.symbols_total}")
print(f"Retrieved: {len(data.symbol_infos)} symbols on page {data.page_number}")
print(f"Items per page: {data.items_per_page}")

# Display first 10 symbols
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) ដើរតាមទំព័រទាំងអស់

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """Retrieve all symbols using pagination"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # Create request for current page
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # Get page
        data = await account.symbol_params_many(request)

        # Add symbols to list
        all_symbols.extend(data.symbol_infos)

        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        # Check if we got all symbols
        if len(all_symbols) >= data.symbols_total:
            break

        # Check if this page was empty
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total symbols retrieved: {len(all_symbols)}")
    return all_symbols

# Usage
symbols = await get_all_symbols(account)
```

### 4) ប្រៀប spread រវាង symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Sort by spread (lowest first)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("Symbols with lowest spreads:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) រក symbol ដែលជួញដូរបាន តាមលក្ខខណ្ឌ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get all symbols
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# Filter by criteria
tradeable = []
for info in data.symbol_infos:
    # Check if symbol meets trading criteria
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

print(f"Found {len(tradeable)} tradeable symbols:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) សរសេរតារាងប្រៀប symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get specific symbols
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick Value: {info.trade_tick_value}")
        print(f"  Contract Size: {info.trade_contract_size}")
        print(f"  Min/Max Volume: {info.volume_min} / {info.volume_max}")
        print(f"  Swap Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin Initial: {info.margin_initial}")
```

### 7) យក symbol ជាមួយ timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# Create request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# Set deadline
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
    print(f"Timeout or error: {e}")
```

### 8) គណនាថ្លៃជួញដូរពីប៉ារ៉ាម៉ែត្រ symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """Calculate spread cost and margin requirement"""

    # Get symbol parameters
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} not found")
        return

    info = data.symbol_infos[0]

    # Calculate spread cost
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # Margin requirement
    margin_initial = info.margin_initial

    print(f"\n{symbol} Trading Costs (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread Cost: ${spread_cost:.2f}")
    print(f"  Initial Margin: ${margin_initial:.2f}")
    print(f"  Tick Value: ${tick_value:.2f}")
    print(f"  Contract Size: {info.trade_contract_size}")
    print(f"  Currency: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# Usage
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 មើលផងដែរ

* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double មួយ
* [symbol_info_integer](./symbol_info_integer.md) - យកលក្ខណៈ integer មួយ
* [symbol_info_string](./symbol_info_string.md) - យកលក្ខណៈ string មួយ
* [symbol_info_tick](./symbol_info_tick.md) - យកទិន្នន័យ tick បច្ចុប្បន្ន
* [symbol_name](./symbol_name.md) - យកឈ្មោះ symbol តាម index
