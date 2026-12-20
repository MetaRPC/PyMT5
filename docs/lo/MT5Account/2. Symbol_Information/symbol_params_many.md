# ອ່ານ parameters ທັງໝົດຂອງ symbol

> **Request:** ອ່ານ parameters ທັງໝົດຂອງ symbol ໃນຄັ້ງດຽວ (ແນະນຳເມື່ອຕ້ອງການອ່ານ properties ຫຼາຍລາຍການ).

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `SymbolParamsMany` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານພາຣາມິເຕີຂອງ symbol ໄດ້ຄົບຖ້ວນໃນການເອີ້ນຄັ້ງດຽວ (ຫຼາຍກວ່າ 100 fields ເຊັ່ນ ລາຄາ, spread, margin, swap ແລະ volume).
* **ໃຊ້ເພື່ອຫຍັງ.** ນີ້ແມ່ນວິທີທີ່ໄວທີ່ສຸດໃນການອ່ານ property ຫຼາຍລາຍການຂອງ symbol ໂດຍເອີ້ນຄັ້ງດຽວ ແທນການເອີ້ນ `symbol_info_*` ຫຼາຍສິບຄັ້ງ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເມື່ອຕ້ອງການອ່ານຂໍ້ມູນ symbol ໃຫ້ຄົບຖ້ວນ. ໃຊ້ `symbol_info_*` ເມື່ອຕ້ອງການອ່ານ property ສະເພາະລາຍການດຽວເທົ່ານັ້ນ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານຂໍ້ມູນ symbol ໄດ້ຢ່າງມີປະສິດທິພາບ:

* ອ່ານ parameters ຂອງ symbol ທັງໝົດໃນຄັ້ງດຽວຢ່າງມີປະສິດທິພາບ
* ອ່ານຂໍ້ມູນສຳລັບ symbol ທີ່ລະບຸ ຫຼື symbol ທັງໝົດ
* ສ້າງຕາຕະລາງປຽບທຽບ symbol ແບບຄົບຖ້ວນ
* ຄຳນວນຕົ້ນທຶນການຊື້ຂາຍແລະ margin ໄດ້ຢ່າງມີປະສິດທິພາບ
* ຄັດແລະຈັດລຽງ symbol ຕາມເງື່ອນໄຂຕ່າງໆ
* ແບ່ງລາຍຊື່ symbol ຂະໜາດໃຫຍ່ອອກເປັນໜ້າ
* ຫຼີກລ້ຽງການເອີ້ນ RPC ຫຼາຍຄັ້ງສຳລັບ symbol ດຽວກັນ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_params_many - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**Request:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**Reply:**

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

**ໂຄງສ້າງ SymbolParameters:**

message `SymbolParameters` ມີ **116 fields** ແບ່ງຕາມໝວດດັ່ງນີ້:

**1. ຂໍ້ມູນລາຄາ (9 fields)**

- `bid`, `ask`, `last` - ລາຄາປັດຈຸບັນ
- `bid_high`, `bid_low` - ຊ່ວງລາຄາ Bid
- `ask_high`, `ask_low` - ຊ່ວງລາຄາ Ask
- `last_high`, `last_low` - ຊ່ວງລາຄາລ່າສຸດ

**2. ຂໍ້ມູນ volume (10 fields)**

- `volume`, `volume_high`, `volume_low` - volume ເປັນ lot
- `volume_real`, `volume_high_real`, `volume_low_real` - volume ຈິງ
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - ຂີດຈຳກັດ volume

**3. Spread & Precision (4 fields)**

- `spread` - Spread ປັດຈຸບັນເປັນ points
- `spread_float` - flag ລະບຸວ່າ Spread ປ່ຽນແປງໄດ້
- `digits` - ຈຳນວນຫຼັກທົດສະນິຍົມ
- `point` - ຄ່າ point

**4. parameters ສັນຍາແລະການຊື້ຂາຍ (10 fields)**

- `trade_contract_size` - ຂະໜາດສັນຍາ
- `trade_tick_size` - ຂະໜາດ Tick
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - ຄ່າ Tick

- `trade_accrued_interest` - ດອກເບ້ຍຄ້າງຮັບ
- `trade_face_value` - ມູນຄ່າຕາມໜ້າສັນຍາ
- `trade_liquidity_rate` - ອັດຕາ liquidity
- `trade_stops_level`, `trade_freeze_level` - ລະດັບ stop

**5. margin ທີ່ຕ້ອງໃຊ້ (4 fields)**

- `margin_initial`, `margin_maintenance` - margin ເບື້ອງຕົ້ນ ແລະ margin ສຳລັບຮັກສາ position
- `margin_hedged` - Margin ຂອງ position ທີ່ hedge
- `margin_hedged_use_leg` - ໃຊ້ຂາທີ່ມີມູນຄ່າສູງກວ່າເພື່ອຄຳນວນ margin ຂອງ position ທີ່ hedge

**6. ຂໍ້ມູນ swap (11 fields)**

- `swap_long`, `swap_short` - swap ສຳລັບ position Long ແລະ Short
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - swap ລາຍວັນ
- `swap_mode` - mode ຄຳນວນ swap
- `swap_rollover_3days` - ມື້ຄິດ swap ສາມເທົ່າ

**7. ສະຖິຕິ session (14 fields)**

- `session_volume`, `session_turnover`, `session_interest` - ຍອດລວມຂອງ session
- `session_buy_orders_volume`, `session_sell_orders_volume` - volume ຂອງ order
- `session_open`, `session_close`, `session_aw` - ລາຄາໃນ session
- `session_price_settlement` - ລາຄາຊຳລະ
- `session_price_limit_min`, `session_price_limit_max` - ຂອບເຂດລາຄາ
- `session_deals` - ຈຳນວນ deal
- `session_buy_orders`, `session_sell_orders` - ຈຳນວນ order

**8. ຂໍ້ມູນ options (3 fields)**

- `option_strike` - ລາຄາ strike
- `option_mode` - mode ຂອງ option
- `option_right` - ສິດຂອງ option (call/put)

**9. ຄ່າ Greeks & ລາຄາ (8 fields)**

- `price_theoretical` - ລາຄາທາງທິດສະດີ
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - ຄ່າ Greeks
- `price_sensitivity` - ຄວາມໄວຕໍ່ການປ່ຽນລາຄາ

**10. ສະຖິຕິຕະຫຼາດ (2 fields)**

- `price_change` - ການປ່ຽນແປງລາຄາ
- `price_volatility` - ຄວາມຜັນຜວນ

**11. timestamp (8 fields)**

- `time`, `time_msc` - ເວລາອັບເດດລ່າສຸດ (timezone ຂອງ server ຈາກ broker)
- `start_time` - ເວລາເລີ່ມຊື້ຂາຍ
- `expiration_time` - ເວລາໝົດອາຍຸ
- `time_utc`, `time_msc_utc` - ເວລາອັບເດດລ່າສຸດເປັນ UTC
- `start_time_utc`, `expiration_time_utc` - ເວລາເລີ່ມຊື້ຂາຍ / ໝົດອາຍຸເປັນ UTC

**12. mode ການຊື້ຂາຍ (9 fields)**

- `trade_calc_mode` - mode ຄຳນວນ
- `trade_mode` - mode ຊື້ຂາຍ
- `trade_exe_mode` - mode ປະຕິບັດ order
- `expiration_mode` - mode ການໝົດອາຍຸ order
- `filling_mode` - mode ການ fill order
- `order_mode` - mode ຂອງ order
- `order_gtc_mode` - mode GTC
- `chart_mode` - mode ຂອງ chart
- `ticks_book_depth` - ຄວາມເລິກຂອງ order book

**13. ລະຫັດອ້າງອີງແລະຄຳອະທິບາຍ (11 fields)**

- `name` - ຊື່ symbol
- `sym_description` - ຄຳອະທິບາຍ symbol (note: field name is `sym_description` not `description`)
- `path` - path ຂອງ symbol
- `currency_base`, `currency_profit`, `currency_margin` - ສະກຸນເງິນ
- `isin` - ລະຫັດ ISIN
- `basis` - ສິນຊັບອ້າງອີງ
- `category` - ໝວດໝູ່
- `page` - Page
- `formula` - ສູດຄຳນວນ

**14. ການຈັດປະເພດ (6 fields)**

- `sector`, `sector_name` - ຂະແໜງ
- `industry`, `industry_name` - ອຸດສາຫະກຳ
- `country` - ປະເທດ
- `bank` - ທະນາຄານ

**15. ການສະແດງແລະສະຖານະ (6 fields)**

- `exist` - ມີ symbol ນີ້
- `select` - ເລືອກ symbol ແລ້ວ
- `visible` - ສະແດງ symbol
- `subscription_delay` - ຄວາມລ່າຊ້າຂອງ subscription
- `background_color` - ສີພື້ນຫຼັງ
- `custom` - ຂໍ້ມູນທີ່ກຳນົດເອງ

**16. ຕະຫຼາດຊື້ຂາຍ (1 field)**

- `exchange` - ຊື່ exchange

**ລວມ 116 fields** ທີ່ໃຫ້ຂໍ້ມູນ symbol ຄົບຖ້ວນຜ່ານການເອີ້ນຄັ້ງດຽວຢ່າງມີປະສິດທິພາບ.

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (ຕ້ອງລະບຸ)              | object request ທີ່ມີພາຣາມິເຕີສຳລັບກັ່ນຕອງແລະແບ່ງໜ້າ                |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)                             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ)                 | Event ສຳລັບຢຸດການເຮັດວຽກ                                   |

### field ຂອງ request:

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (ບໍ່ບັງຄັບ)                 | ກັ່ນຕອງຕາມຊື່ symbol (ບໍ່ລະບຸຫຼືປ່ອຍວ່າງ = ເລືອກທຸກ symbol) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ບໍ່ບັງຄັບ) | ລຳດັບການຈັດຜົນລັບ                  |
| `page_number`   | `int32` (ບໍ່ບັງຄັບ)                  | ເລກໜ້າສຳລັບ pagination (ເລີ່ມນັບຈາກ 0, ຄ່າເລີ່ມຕົ້ນ 0)  |
| `items_per_page`| `int32` (ບໍ່ບັງຄັບ)                  | ຈຳນວນລາຍການຕໍ່ໜ້າ (ກຳນົດ 0 ຫຼືບໍ່ລະບຸ = ສົ່ງກັບທຸກລາຍການ)           |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | ລາຍຊື່ object ພາຣາມິເຕີຂອງ symbol         |
| `symbols_total`| `int32`                     | `int`                    | ຈຳນວນ symbol ທັງໝົດ                  |
| `page_number`  | `int32` (ບໍ່ບັງຄັບ)          | `int`                    | ເລກໜ້າປັດຈຸບັນ                      |
| `items_per_page`| `int32` (ບໍ່ບັງຄັບ)         | `int`                    | ຈຳນວນລາຍການຕໍ່ໜ້າ                           |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolParamsManyData` ກັບມາ ເຊິ່ງມີລາຍຊື່ພາຣາມິເຕີຂອງ symbol ແລະຂໍ້ມູນ pagination.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ເຂົ້າເຖິງ enum ທັງໝົດຜ່ານ module `mt5_term_api_account_helper_pb2`. method ນີ້ໃຊ້ enum **14 ລາຍການ** ທີ່ມີ constant ລວມກັນ **231 ລາຍການ**.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ພາຣາມິເຕີ request)

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | ຈັດຊື່ symbol ຈາກ A ໄປ Z |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | ຈັດຊື່ symbol ຈາກ Z ໄປ A |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | ຈັດຕາມ MQL index ຈາກນ້ອຍໄປຫາໃຫຍ່ |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | ຈັດຕາມ MQL index ຈາກໃຫຍ່ໄປຫານ້ອຍ |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (ສຳລັບ field `chart_mode`)

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | ແຖບລາຄາຄຳນວນຈາກລາຄາ Bid |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | ແຖບລາຄາຄຳນວນຈາກລາຄາ Last |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (ສຳລັບ field `filling_mode`)

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - ຕ້ອງ fill ໃຫ້ຄົບ ຖ້າບໍ່ຄົບໃຫ້ຍົກເລີກ |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fill ສ່ວນທີ່ມີ volume ແລ້ວຍົກເລີກສ່ວນທີ່ເຫຼືອ |
| `BMT5_ORDER_FILLING_RETURN` | 2 | mode ການສົ່ງຄືນຄຳສັ່ງທີ່ຍັງ fill ບໍ່ຄົບ |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - ວາງ order ໄວ້ໃນ order book ຫຼືຍົກເລີກ |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (ສຳລັບ field `industry`)

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | ບໍ່ໄດ້ລະບຸ |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | ວັດຖຸປ້ອນເຂົ້າສູ່ການກະສິກຳ |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | ອະລູມິນຽມ |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | ວັດສະດຸກໍ່ສ້າງ |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | ເຄມີພັນ |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | ຖ່ານຫີນສຳລັບຜະລິດໂຄກ |
| `BMT5_INDUSTRY_COPPER` | 6 | ທອງແດງ |
| `BMT5_INDUSTRY_GOLD` | 7 | ຄຳ |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | ໄມ້ແປຮູບແລະໄມ້ |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | ໂລຫະອຸດສາຫະກຳ |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | ໂລຫະມີຄ່າ |
| `BMT5_INDUSTRY_PAPER` | 11 | ເຈ້ຍ |
| `BMT5_INDUSTRY_SILVER` | 12 | ເງິນ |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | ເຄມີພັນສະເພາະທາງ |
| `BMT5_INDUSTRY_STEEL` | 14 | ເຫຼັກກ້າ |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | ການໂຄສະນາ |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | ການກະຈາຍສຽງແລະພາບ |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | ເກມແລະມັນຕິມີເດຍ |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | ບັນເທີງ |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | ເນື້ອຫາອິນເຕີເນັດ |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | ການຈັດພິມ |
| `BMT5_INDUSTRY_TELECOM` | 21 | ໂທລະຄົມມະນາຄົມ |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | ການຜະລິດເຄື່ອງນຸ່ງ |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | ຮ້ານຂາຍເຄື່ອງນຸ່ງປີກຍ່ອຍ |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | ຜູ້ຜະລິດລົດຍົນ |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | ອະໄຫຼ່ລົດຍົນ |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | ຕົວແທນຈຳໜ່າຍລົດ |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | ຫ້າງສັບພະສິນຄ້າ |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | ເກີບແລະເຄື່ອງປະດັບ |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | ເຟີນີເຈີແລະຂອງຕົກແຕ່ງ |
| `BMT5_INDUSTRY_GAMBLING` | 30 | ການພະນັນ |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | ຮ້ານຂາຍປີກສິນຄ້າປັບປຸງເຮືອນ |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | ການຂາຍປີກຜ່ານອິນເຕີເນັດ |
| `BMT5_INDUSTRY_LEISURE` | 33 | ກິດຈະກຳພັກຜ່ອນ |
| `BMT5_INDUSTRY_LODGING` | 34 | ທີ່ພັກ |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | ສິນຄ້າຫຼູຫຼາ |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | ບັນຈຸພັນແລະພາຊະນະ |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | ບໍລິການສ່ວນບຸກຄົນ |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | ພາຫະນະສຳລັບພັກຜ່ອນ |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | ການກໍ່ສ້າງທີ່ຢູ່ອາໄສ |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | ຣີສອດແລະຄາສິໂນ |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | ຮ້ານອາຫານ |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | ຮ້ານຂາຍປີກສິນຄ້າສະເພາະທາງ |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | ການຜະລິດສິ່ງທໍ |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | ບໍລິການທ່ອງທ່ຽວ |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | ເຄື່ອງດື່ມ - ໂຮງເບຍ |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | ເຄື່ອງດື່ມ - ບໍ່ມີແອລກໍຮໍ |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | ເຄື່ອງດື່ມ - ໂຮງເຫຼົ້າແວງ |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | ຜູ້ຜະລິດຂອງຫວານ |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | ຮ້ານຂາຍສິນຄ້າລາຄາປະຢັດ |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | ການສຶກສາແລະຝຶກອົບຮົມ |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | ຜະລິດຕະພັນກະສິກຳ |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | ການຈຳໜ່າຍອາຫານ |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | ຮ້ານຂາຍຂອງຊຳ |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | ສິນຄ້າໃຊ້ໃນຄົວເຮືອນ |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | ອາຫານບັນຈຸຫີບຫໍ່ |
| `BMT5_INDUSTRY_TOBACCO` | 56 | ຢາສູບ |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | ການເຈາະນ້ຳມັນແລະກາຊ |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | ການສຳຫຼວດແລະຜະລິດນ້ຳມັນແລະກາຊ |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | ອຸປະກອນສຳລັບນ້ຳມັນແລະກາຊ |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | ທຸລະກິດນ້ຳມັນແລະກາຊແບບຄົບວົງຈອນ |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | ການຂົນສົ່ງແລະຈັດເກັບນ້ຳມັນແລະກາຊ |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | ການກັ່ນນ້ຳມັນແລະກາຊ |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | ຖ່ານຫີນຄວາມຮ້ອນ |
| `BMT5_INDUSTRY_URANIUM` | 64 | ຢູເຣນຽມ |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | ກອງທຶນທີ່ຊື້ຂາຍໃນຕະຫຼາດຫຼັກຊັບ |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | ການບໍລິຫານຊັບສິນ |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | ທະນາຄານແບບຫຼາກຫຼາຍບໍລິການ |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | ທະນາຄານປະຈຳພາກພື້ນ |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | ຕະຫຼາດທຶນ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | ກອງທຶນປິດ - ຕະຫຼາດຫນີ້ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | ກອງທຶນປິດ - ຕະຫຼາດຫຸ້ນ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | ກອງທຶນປິດ - ການລົງທຶນຕ່າງປະເທດ |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | ບໍລິການສິນເຊື່ອ |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | ກຸ່ມບໍລິສັດການເງິນ |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | ຂໍ້ມູນການເງິນແລະຕະຫຼາດຊື້ຂາຍ |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | ນາຍໜ້າປະກັນໄພ |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | ປະກັນໄພຫຼາຍປະເພດ |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | ປະກັນຊີວິດ |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | ປະກັນໄພຊັບສິນແລະອຸບັດເຫດ |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | ປະກັນໄພຕໍ່ |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | ປະກັນໄພສະເພາະທາງ |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | ການເງິນສິນເຊື່ອທີ່ຢູ່ອາໄສ |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | ບໍລິສັດເປົ່າ |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | ເຕັກໂນໂລຊີຊີວະພາບ |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | ການວິນິດໄສແລະການຄົ້ນຄວ້າ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | ຜູ້ຜະລິດຢາທົ່ວໄປ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | ຜູ້ຜະລິດຢາສະເພາະທາງ |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | ແຜນປະກັນສຸຂະພາບ |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | ບໍລິການຂໍ້ມູນສຸຂະພາບ |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | ສະຖານພະຍາບານ |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | ອຸປະກອນການແພດ |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | ການຈຳໜ່າຍສິນຄ້າການແພດ |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | ເຄື່ອງມືແລະອຸປະກອນທາງການແພດ |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | ຮ້ານຂາຍປີກຢາ |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | ອຸດສາຫະກຳອາວະກາດແລະການປ້ອງກັນປະເທດ |
| `BMT5_INDUSTRY_AIRLINES` | 96 | ສາຍການບິນ |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | ສະໜາມບິນແລະບໍລິການທາງອາກາດ |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | ຜະລິດຕະພັນແລະອຸປະກອນກໍ່ສ້າງ |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | ອຸປະກອນແລະວັດສະດຸສຳລັບທຸລະກິດ |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | ກຸ່ມບໍລິສັດຫຼາຍປະເພດທຸລະກິດ |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | ບໍລິການທີ່ປຶກສາ |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | ອຸປະກອນແລະອະໄຫຼ່ໄຟຟ້າ |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | ວິສະວະກຳແລະກໍ່ສ້າງ |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | ເຄື່ອງຈັກກະສິກຳແລະເຄື່ອງຈັກໜັກ |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | ການຈຳໜ່າຍສິນຄ້າອຸດສາຫະກຳ |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | ການດຳເນີນງານດ້ານໂຄງລ່າງພື້ນຖານ |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | ການຂົນສົ່ງສິນຄ້າແລະໂລຈິສຕິກ |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | ການຂົນສົ່ງທາງທະເລ |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | ການຂຶ້ນຮູບໂລຫະ |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | ການຄວບຄຸມແລະບຳບັດມົນລະພິດ |
| `BMT5_INDUSTRY_RAILROADS` | 111 | ທາງລົດໄຟ |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | ບໍລິການເຊົ່າແລະລີສຊິ່ງ |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | ບໍລິການຮັກສາຄວາມປອດໄພແລະປ້ອງກັນ |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | ບໍລິການທຸລະກິດສະເພາະທາງ |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | ເຄື່ອງຈັກອຸດສາຫະກຳສະເພາະທາງ |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | ການຈັດຫາພະນັກງານແລະການຈ້າງງານ |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | ເຄື່ອງມືແລະອຸປະກອນເສີມ |
| `BMT5_INDUSTRY_TRUCKING` | 118 | ການຂົນສົ່ງດ້ວຍລົດບັນທຸກ |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | ການຈັດການຂີ້ເຫຍື້ອ |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | ອະສັງຫາລິມະຊັບ - ການພັດທະນາ |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | ອະສັງຫາລິມະຊັບ - ຫຼາກຫຼາຍປະເພດ |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | ບໍລິການອະສັງຫາລິມະຊັບ |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - ຫຼາກຫຼາຍປະເພດ |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - ອາຄານການແພດ |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - ໂຮງແຮມແລະໂມເທວ |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - ອຸດສາຫະກຳ |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - ສິນເຊື່ອຈຳນອງ |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - ອາຄານສຳນັກງານ |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - ທີ່ຢູ່ອາໄສ |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - ພາຄຂາຍປີກ |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - ປະເພດສະເພາະທາງ |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | ອຸປະກອນສື່ສານ |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | ຮາດແວຄອມພິວເຕີ |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | ເຄື່ອງໃຊ້ໄຟຟ້າສຳລັບຜູ້ບໍລິໂພກ |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | ຊິ້ນສ່ວນອິເລັກໂທຣນິກ |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | ການຈຳໜ່າຍອຸປະກອນອິເລັກໂທຣນິກແລະຄອມພິວເຕີ |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | ບໍລິການເຕັກໂນໂລຊີສາລະສົນເທດ |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | ເຄື່ອງມືວິທະຍາສາດແລະເຕັກນິກ |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | ອຸປະກອນແລະວັດສະດຸສຳລັບ semiconductor |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | semiconductor |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | ຊອບແວ - ໂປຣແກຣມນຳໃຊ້ |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | ຊອບແວ - ໂຄງລ່າງລະບົບ |
| `BMT5_INDUSTRY_SOLAR` | 143 | ພະລັງງານແສງອາທິດ |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | ສາທາລະນູປະໂພກ - ຫຼາກຫຼາຍປະເພດ |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | ສາທາລະນູປະໂພກ - ຜູ້ຜະລິດໄຟຟ້າເອກະລາດ |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | ສາທາລະນູປະໂພກ - ພະລັງງານທົດແທນ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | ສາທາລະນູປະໂພກ - ໄຟຟ້າພາຍໃຕ້ການກຳກັບ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | ສາທາລະນູປະໂພກ - ກາຊພາຍໃຕ້ການກຳກັບ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | ສາທາລະນູປະໂພກ - ນ້ຳປະປາພາຍໃຕ້ການກຳກັບ |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | ຄ່າທຳອິດຂອງກຸ່ມສາທາລະນູປະໂພກ (ເຄື່ອງໝາຍຂອບເຂດ) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | ຄ່າສຸດທ້າຍຂອງກຸ່ມສາທາລະນູປະໂພກ (ເຄື່ອງໝາຍຂອບເຂດ) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (ສຳລັບ field `option_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | option ແບບເອີຣົບ - ໃຊ້ສິດໄດ້ເມື່ອຄົບກຳນົດເທົ່ານັ້ນ |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | option ແບບອາເມຣິກາ - ໃຊ້ສິດໄດ້ທຸກເວລາ |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (ສຳລັບ field `option_right`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call option - ສິດໃນການຊື້ |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put option - ສິດໃນການຂາຍ |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (ສຳລັບ field `order_gtc_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | ອະນຸຍາດ order ທີ່ມີຜົນຈົນກວ່າຈະຖືກຍົກເລີກ |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | ອະນຸຍາດສະເພາະ order ປະຈຳວັນ |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | order ປະຈຳວັນ ບໍ່ລວມ order ປະເພດ stop |

### `BMT5_ENUM_ORDER_TYPE` (ສຳລັບ field `order_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | order BUY ແບບ MARKET |
| `BMT5_ORDER_TYPE_SELL` | 1 | order SELL ແບບ MARKET |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | pending order ແບບ BUY LIMIT |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | pending order ແບບ SELL LIMIT |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | pending order ແບບ BUY STOP |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | pending order ແບບ SELL STOP |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order ແບບ BUY STOP LIMIT |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order ແບບ SELL STOP LIMIT |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | order ປິດ position ດ້ວຍ order ຝັ່ງກົງກັນຂ້າມ |

### `BMT5_ENUM_SYMBOL_SECTOR` (ສຳລັບ field `sector`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | ບໍ່ໄດ້ລະບຸຂະແໜງການ |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | ວັດຖຸພື້ນຖານ |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | ບໍລິການສື່ສານ |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | ສິນຄ້າອຸປະໂພກທີ່ອ່ອນໄຫວຕາມວົງຈອນເສດຖະກິດ |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | ສິນຄ້າອຸປະໂພກຈຳເປັນ |
| `BMT5_SECTOR_CURRENCY` | 5 | ສະກຸນເງິນ |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | ສະກຸນເງິນດິຈິຕອນ |
| `BMT5_SECTOR_ENERGY` | 7 | ພະລັງງານ |
| `BMT5_SECTOR_FINANCIAL` | 8 | ການເງິນ |
| `BMT5_SECTOR_HEALTHCARE` | 9 | ການບໍລິການສຸຂະພາບ |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | ອຸດສາຫະກຳ |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | ອະສັງຫາລິມະຊັບ |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | ເຕັກໂນໂລຊີ |
| `BMT5_SECTOR_UTILITIES` | 13 | ສາທາລະນູປະໂພກ |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (ສຳລັບ field `swap_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | ບໍ່ຄິດຄ່າ swap |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | ຄິດ swap ເປັນ points |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | ຄິດ swap ເປັນສະກຸນເງິນພື້ນຖານຂອງ symbol |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | ຄິດ swap ເປັນສະກຸນເງິນຂອງ margin |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | ຄິດ swap ເປັນສະກຸນເງິນຝາກ |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | ຄິດ swap ເປັນສະກຸນເງິນກຳໄລ |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | ຄິດດອກເບ້ຍປະຈຳປີຈາກລາຄາປັດຈຸບັນ |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | ຄິດດອກເບ້ຍປະຈຳປີຈາກລາຄາເປີດ |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | ເປີດ position ຄືນຕາມລາຄາປັດຈຸບັນ |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | ເປີດ position ຄືນຕາມລາຄາ Bid |

### `BMT5_ENUM_DAY_OF_WEEK` (ສຳລັບ field `swap_rollover_3days`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | ວັນອາທິດ |
| `BMT5_MONDAY` | 1 | ວັນຈັນ |
| `BMT5_TUESDAY` | 2 | ວັນອັງຄານ |
| `BMT5_WEDNESDAY` | 3 | ວັນພຸດ |
| `BMT5_THURSDAY` | 4 | ວັນພະຫັດ |
| `BMT5_FRIDAY` | 5 | ວັນສຸກ |
| `BMT5_SATURDAY` | 6 | ວັນເສົາ |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (ສຳລັບ field `trade_calc_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | mode Forex |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex ໂດຍບໍ່ໃຊ້ leverage |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD ດັດຊະນີ |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD ທີ່ໃຊ້ leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | ຫຸ້ນໃນຕະຫຼາດຊື້ຂາຍ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | Futures ໃນຕະຫຼາດຊື້ຂາຍ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | Futures ໃນຕະຫຼາດ FORTS |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | ພັນທະບັດໃນຕະຫຼາດຊື້ຂາຍ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | ຫຸ້ນໃນຕະຫຼາດ MOEX |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | ພັນທະບັດໃນຕະຫຼາດ MOEX |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | ຫຼັກປະກັນສຳລັບບໍລິການ |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (ສຳລັບ field `trade_exe_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | ດຳເນີນການຕາມການຮ້ອງຂໍ |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | ດຳເນີນການທັນທີ |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | ດຳເນີນການຕາມລາຄາຕະຫຼາດ |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | ດຳເນີນການຜ່ານຕະຫຼາດຊື້ຂາຍ |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (ສຳລັບ field `trade_mode`)

**ຄ່າຄົງທີ່ໃນ Python:**

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | ປິດການຊື້ຂາຍ |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | ອະນຸຍາດສະເພາະການເປີດ long position |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | ອະນຸຍາດສະເພາະການເປີດ short position |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | ອະນຸຍາດສະເພາະການປິດ position |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | ເປີດໃຊ້ການຊື້ຂາຍຄົບທຸກຮູບແບບ |

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **method ທີ່ແນະນຳ:** ນີ້ແມ່ນວິທີອ່ານຂໍ້ມູນ symbol ທີ່ໄວທີ່ສຸດ ໂດຍເອີ້ນຄັ້ງດຽວແລ້ວໄດ້ຂໍ້ມູນຫຼາຍກວ່າ 100 fields.
* **ປະສິດທິພາບ:** ການອ່ານ parameters ທັງໝົດໃນຄັ້ງດຽວໄວກວ່າການເອີ້ນ `symbol_info_*` ຫຼາຍຄັ້ງຢ່າງຫຼາຍ.
* **ການສ້າງ request:** ສ້າງ object `SymbolParamsManyRequest` ແລ້ວກຳນົດ field ທີ່ຕ້ອງການ.
* **ການອ່ານຂໍ້ມູນຂອງ symbol ລາຍດຽວ:** ກຳນົດ `symbol_name` ໃນ request ເພື່ອອ່ານຂໍ້ມູນຂອງ symbol ລາຍດຽວ.
* **ການອ່ານຂໍ້ມູນຂອງ symbol ທັງໝົດ:** ປ່ອຍ `symbol_name` ໃຫ້ວ່າງໄວ້ ເພື່ອອ່ານຂໍ້ມູນທຸກ symbol.
* **Pagination:** ສຳລັບລາຍຊື່ symbol ຂະໜາດໃຫຍ່ ໃຫ້ໃຊ້ `page_number` ແລະ `items_per_page` ເພື່ອຈຳກັດຂະໜາດ payload.
* **ລຳດັບການຈັດຮຽງ:** ໃຊ້ `sort_type` ເພື່ອກຳນົດລຳດັບຜົນລັບ (ຕາມຕົວອັກສອນ ຫຼືຕາມ MQL index).
* **ການເຂົ້າເຖິງ field:** ເຂົ້າເຖິງ field ຈາກ object `SymbolParameters` ໄດ້ໂດຍກົງ ເຊັ່ນ `info.bid` ແລະ `info.spread`.
* **ຂໍ້ມູນຄົບຖ້ວນ:** `SymbolParameters` ແຕ່ລະ object ມີ 112 fields ລວມທັງລາຄາ, volume, margin, swap ແລະເວລາ session.
* **Zero values:** ບາງ field ອາດມີຄ່າເປັນສູນ ຖ້າບໍ່ກ່ຽວຂ້ອງກັບປະເພດຂອງ symbol.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ parameters ທັງໝົດຂອງ symbol ລາຍດຽວ (ແນະນຳ)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ສ້າງ request ສຳລັບ symbol ລາຍດຽວ
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# ອ່ານ parameters ທັງໝົດຂອງ EURUSD
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"symbol: {info.name}")
    print(f"ຄຳອະທິບາຍ: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"ຈຳນວນຫຼັກ: {info.digits}")
    print(f"ຂະໜາດສັນຍາ: {info.trade_contract_size}")
    print(f"ຄ່າ Tick: {info.trade_tick_value}")
    print(f"Volume ຕ່ຳສຸດ: {info.volume_min}")
    print(f"Volume ສູງສຸດ: {info.volume_max}")
    print(f"ຂັ້ນຂອງ Volume: {info.volume_step}")
    print(f"Swap ຝັ່ງ Long: {info.swap_long}")
    print(f"Swap ຝັ່ງ Short: {info.swap_short}")
```

### 2) ອ່ານ symbol ທັງໝົດໂດຍແບ່ງເປັນໜ້າ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ສ້າງ request ພ້ອມການແບ່ງໜ້າ
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# ອ່ານໜ້າທຳອິດ
data = await account.symbol_params_many(request)

print(f"ຈຳນວນ symbol ທັງໝົດ: {data.symbols_total}")
print(f"ອ່ານແລ້ວ {len(data.symbol_infos)} symbol ໃນໜ້າ {data.page_number}")
print(f"ຈຳນວນລາຍການຕໍ່ໜ້າ: {data.items_per_page}")

# ສະແດງ 10 symbol ລາຍການທຳອິດ
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) ໄລ່ອ່ານທຸກໜ້າ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """ອ່ານ symbol ທັງໝົດໂດຍແບ່ງເປັນໜ້າ"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # ສ້າງ request ສຳລັບໜ້າປັດຈຸບັນ
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # ອ່ານຂໍ້ມູນໜ້ານີ້
        data = await account.symbol_params_many(request)

        # ເພີ່ມ symbol ເຂົ້າໃນລາຍຊື່
        all_symbols.extend(data.symbol_infos)

        print(f"ໜ້າ {page_number}: ອ່ານ symbol ໄດ້ {len(data.symbol_infos)} ລາຍການ")

        # ກວດວ່າໄດ້ອ່ານ symbol ຄົບແລ້ວຫຼືຍັງ
        if len(all_symbols) >= data.symbols_total:
            break

        # ກວດວ່າໜ້ານີ້ບໍ່ມີຂໍ້ມູນຫຼືບໍ່
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"ອ່ານ symbol ໄດ້ທັງໝົດ: {len(all_symbols)} ລາຍການ")
    return all_symbols

# ວິທີໃຊ້
symbols = await get_all_symbols(account)
```

### 4) ປຽບທຽບ Spread ຂອງແຕ່ລະ symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ອ່ານ symbol ທັງໝົດ
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# ຈັດລຽງຕາມ Spread (ຈາກຄ່າຕ່ຳສຸດຂຶ້ນໄປ)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("symbol ທີ່ມີ Spread ຕ່ຳສຸດ:")
print(f"{'symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) ຊອກຫາ symbol ທີ່ຊື້ຂາຍໄດ້ຕາມເງື່ອນໄຂທີ່ລະບຸ

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ອ່ານ symbol ທັງໝົດ
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# ຄັດຕາມເງື່ອນໄຂ
tradeable = []
for info in data.symbol_infos:
    # ກວດວ່າ symbol ຜ່ານເງື່ອນໄຂການຊື້ຂາຍຫຼືບໍ່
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

print(f"ພົບ symbol ທີ່ຊື້ຂາຍໄດ້ {len(tradeable)} ລາຍການ:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) ສ້າງຕາຕະລາງປຽບທຽບ symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ອ່ານຂໍ້ມູນຂອງ symbol ທີ່ລະບຸ
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
    print(f"  Spread: {info.spread} points")
        print(f"  ຄ່າ Tick: {info.trade_tick_value}")
        print(f"  ຂະໜາດສັນຍາ: {info.trade_contract_size}")
        print(f"  Volume ຕ່ຳສຸດ/ສູງສຸດ: {info.volume_min} / {info.volume_max}")
    print(f"  Swap ຝັ່ງ Long/Short: {info.swap_long} / {info.swap_short}")
        print(f"  margin ເບື້ອງຕົ້ນ: {info.margin_initial}")
```

### 7) ອ່ານ symbol ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# ສ້າງ request
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# ກຳນົດ deadline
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
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 8) ຄຳນວນຕົ້ນທຶນຊື້ຂາຍຈາກ parameters ຂອງ symbol

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """ຄຳນວນຄ່າໃຊ້ຈ່າຍຈາກ Spread ແລະ margin ທີ່ຕ້ອງໃຊ້"""

    # ອ່ານ parameters ຂອງ symbol
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"ບໍ່ພົບ symbol {symbol}")
        return

    info = data.symbol_infos[0]

    # ຄຳນວນຄ່າໃຊ້ຈ່າຍຈາກ Spread
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # margin ທີ່ຕ້ອງໃຊ້
    margin_initial = info.margin_initial

    print(f"\n{symbol} ຕົ້ນທຶນການຊື້ຂາຍ (Volume: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  ຄ່າໃຊ້ຈ່າຍຈາກ Spread: ${spread_cost:.2f}")
    print(f"  Margin ເບື້ອງຕົ້ນ: ${margin_initial:.2f}")
    print(f"  ຄ່າ Tick: ${tick_value:.2f}")
    print(f"  ຂະໜາດສັນຍາ: {info.trade_contract_size}")
    print(f"  ສະກຸນເງິນ: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# ວິທີໃຊ້
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property double ລາຍການດຽວ
* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property integer ລາຍການດຽວ
* [symbol_info_string](./symbol_info_string.md) - ອ່ານ property string ລາຍການດຽວ
* [symbol_info_tick](./symbol_info_tick.md) - ອ່ານ tick ປັດຈຸບັນ
* [symbol_name](./symbol_name.md) - ອ່ານຊື່ symbol ຕາມ index
