# symbol ပါရာမီတာ အပြည့် ယူခြင်း

> **တောင်းဆိုမှု:** symbol ပါရာမီတာ အားလုံး တစ်ခါတည်း ယူ (property အများ ကို ထိရောက်စွာ ယူဖို့ **အကြံပြု**)။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.symbol_params_many(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `SymbolParamsMany` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ခေါ်မှု တစ်ကြိမ် နဲ့ symbol ပါရာမီတာ အပြည့် ယူတယ် (အကွက် 100+ : ဈေး၊ spread၊ margin၊ swap၊ volume)။
* **ဘာလို့ လိုသလဲ.** symbol property အများ ယူဖို့ အထိရောက်ဆုံး နည်း — `symbol_info_*` အကြိမ်ဆယ်ချီ အစား ခေါ်မှု တစ်ကြိမ်။
* **ဘယ်အချိန် သုံးမလဲ.** symbol အချက် အပြည့် အတွက် ဒါကို သုံးပါ။ property တစ်ခု တိတိ အတွက် ပဲ `symbol_info_*` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

symbol ဒေတာ ကို ထိရောက်စွာ ယူဖို့ သုံးပါ:

* ထိရောက်တဲ့ ခေါ်မှု တစ်ကြိမ် နဲ့ symbol ပါရာမီတာ အားလုံး ယူ
* symbol တစ်ခု သို့မဟုတ် symbol အားလုံး အတွက် ဒေတာ ယူ
* symbol နှိုင်းတဲ့ ဇယား အပြည့် ဆောက်
* အရောင်းအဝယ် ကုန်ကျစရိတ် နဲ့ margin ကို ထိရောက်စွာ တွက်
* စံနှုန်း အမျိုးမျိုး နဲ့ symbol စစ်ပြီး စီ
* symbol စာရင်း ကြီး ကို pagination နဲ့ လှည့်
* symbol တူအတွက် RPC ခေါ်မှု အများ ရှောင်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [symbol_params_many - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**ပြန်စာ:**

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

**SymbolParameters တည်ဆောက်ပုံ:**

`SymbolParameters` စာ မှာ အမျိုးအစား ခွဲထားတဲ့ အကွက် **116** ခု ပါတယ်:

**1. ဈေး ဒေတာ (အကွက် 9)**

- `bid`, `ask`, `last` - လက်ရှိ ဈေး
- `bid_high`, `bid_low` - bid ဈေး အပိုင်းအခြား
- `ask_high`, `ask_low` - ask ဈေး အပိုင်းအခြား
- `last_high`, `last_low` - last ဈေး အပိုင်းအခြား

**2. volume ဒေတာ (အကွက် 10)**

- `volume`, `volume_high`, `volume_low` - lot နဲ့ volume
- `volume_real`, `volume_high_real`, `volume_low_real` - တကယ့် volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - volume ကန့်သတ်

**3. spread နဲ့ တိကျမှု (အကွက် 4)**

- `spread` - point နဲ့ လက်ရှိ spread
- `spread_float` - floating spread အလံ
- `digits` - ဒသမ ဂဏန်း
- `point` - point တန်ဖိုး

**4. စာချုပ် နဲ့ အရောင်းအဝယ် ပါရာမီတာ (အကွက် 10)**

- `trade_contract_size` - စာချုပ် အရွယ်
- `trade_tick_size` - tick အရွယ်
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick တန်ဖိုး

- `trade_accrued_interest` - စုမိတဲ့ အတိုး
- `trade_face_value` - မျက်နှာဖုံး တန်ဖိုး
- `trade_liquidity_rate` - liquidity နှုန်း
- `trade_stops_level`, `trade_freeze_level` - stop အဆင့်

**5. margin လိုအပ်ချက် (အကွက် 4)**

- `margin_initial`, `margin_maintenance` - စတင် နဲ့ ထိန်းထား margin
- `margin_hedged` - hedge margin
- `margin_hedged_use_leg` - hedge margin အတွက် ခြေ သုံး

**6. swap ဒေတာ (အကွက် 11)**

- `swap_long`, `swap_short` - long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - နေ့စဉ် swap
- `swap_mode` - swap တွက်ပုံ
- `swap_rollover_3days` - swap သုံးဆ ရက်

**7. session စာရင်းအင်း (အကွက် 14)**

- `session_volume`, `session_turnover`, `session_interest` - session စုစုပေါင်း
- `session_buy_orders_volume`, `session_sell_orders_volume` - order volume
- `session_open`, `session_close`, `session_aw` - session ဈေး
- `session_price_settlement` - ရှင်းဈေး
- `session_price_limit_min`, `session_price_limit_max` - ဈေး ကန့်သတ်
- `session_deals` - deal အရေအတွက်
- `session_buy_orders`, `session_sell_orders` - order အရေအတွက်

**8. option ဒေတာ (အကွက် 3)**

- `option_strike` - strike ဈေး
- `option_mode` - option ပုံစံ
- `option_right` - option အခွင့် (call/put)

**9. Greeks နဲ့ ဈေးသတ်မှတ် (အကွက် 8)**

- `price_theoretical` - သီအိုရီ ဈေး
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - ဈေး sensitivity

**10. ဈေးကွက် စာရင်းအင်း (အကွက် 2)**

- `price_change` - ဈေး ပြောင်းလဲမှု
- `price_volatility` - volatility

**11. အချိန်တံဆိပ် (အကွက် 8)**

- `time`, `time_msc` - နောက်ဆုံး အပ်ဒိတ် အချိန် (broker server အချိန်ဇုန်)
- `start_time` - အရောင်းအဝယ် စချိန်
- `expiration_time` - သက်တမ်းကုန် အချိန်
- `time_utc`, `time_msc_utc` - UTC နဲ့ နောက်ဆုံး အပ်ဒိတ် အချိန်
- `start_time_utc`, `expiration_time_utc` - UTC နဲ့ အရောင်းအဝယ် စချိန် / သက်တမ်းကုန် အချိန်

**12. အရောင်းအဝယ် ပုံစံ (အကွက် 9)**

- `trade_calc_mode` - တွက်ပုံ
- `trade_mode` - အရောင်းအဝယ် ပုံစံ
- `trade_exe_mode` - အကောင်အထည် ပုံစံ
- `expiration_mode` - order သက်တမ်းကုန် ပုံစံ
- `filling_mode` - order ပြည့်ပုံ
- `order_mode` - order ပုံစံ
- `order_gtc_mode` - GTC ပုံစံ
- `chart_mode` - chart ပုံစံ
- `ticks_book_depth` - စာအုပ် အနက်

**13. မှတ်ပုံ နဲ့ ဖော်ပြချက် (အကွက် 11)**

- `name` - symbol အမည်
- `sym_description` - symbol ဖော်ပြချက် (မှတ်ချက်: အကွက် အမည် က `description` မဟုတ်၊ `sym_description`)
- `path` - symbol လမ်း
- `currency_base`, `currency_profit`, `currency_margin` - ငွေကြေး
- `isin` - ISIN ကုဒ်
- `basis` - အခြေ
- `category` - အမျိုးအစား
- `page` - စာမျက်နှာ
- `formula` - ပုံသေနည်း

**14. အမျိုးအစား ခွဲ (အကွက် 6)**

- `sector`, `sector_name` - ကဏ္ဍ
- `industry`, `industry_name` - လုပ်ငန်း
- `country` - နိုင်ငံ
- `bank` - ဘဏ်

**15. ပြသမှု နဲ့ အခြေအနေ (အကွက် 6)**

- `exist` - symbol ရှိမရှိ
- `select` - symbol ရွေးထားမထား
- `visible` - symbol မြင်ရမရ
- `subscription_delay` - စာရင်းသွင်းမှု နှောင့်နှေး
- `background_color` - နောက်ခံ အရောင်
- `custom` - ကိုယ်ပိုင် ဒေတာ

**16. exchange (အကွက် 1)**

- `exchange` - exchange အမည်

**စုစုပေါင်း: အကွက် 116** — ထိရောက်တဲ့ ခေါ်မှု တစ်ကြိမ် နဲ့ symbol အချက် အပြည့်။

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request` | `SymbolParamsManyRequest` (လိုအပ်) | စစ်ထုတ်/pagination ပါရာမီတာ ပါတဲ့ တောင်းဆိုမှု object |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

### တောင်းဆိုမှု အကွက်:

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name` | `string` (ထည့်စရာ မလို) | symbol အမည် နဲ့ စစ် (မထည့် သို့မဟုတ် ဗလာ ဆို symbol အားလုံး) |
| `sort_type` | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (ထည့်စရာ မလို) | ရလဒ် စီပုံ |
| `page_number` | `int32` (ထည့်စရာ မလို) | pagination အတွက် စာမျက်နှာ နံပါတ် (0 ကနေ စ၊ ပုံမှန် 0) |
| `items_per_page` | `int32` (ထည့်စရာ မလို) | တစ်စာမျက်နှာ အရေအတွက် (0 သို့မဟုတ် မထည့် ဆို အားလုံး) |

---

## ⬆️ ရလဒ်

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | symbol ပါရာမီတာ object စာရင်း |
| `symbols_total` | `int32` | `int` | symbol စုစုပေါင်း အရေအတွက် |
| `page_number` | `int32` (ထည့်စရာ မလို) | `int` | လက်ရှိ စာမျက်နှာ နံပါတ် |
| `items_per_page` | `int32` (ထည့်စရာ မလို) | `int` | တစ်စာမျက်နှာ အရေအတွက် |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က symbol ပါရာမီတာ စာရင်း နဲ့ pagination အချက် ပါတဲ့ `SymbolParamsManyData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

> **မှတ်ချက်:** enum အားလုံး ကို `mt5_term_api_account_helper_pb2` module က ဖတ်တယ်။ ဒီ မက်သဒ် က enum **14** ခု၊ ကိန်းသေ စုစုပေါင်း **231** ခု သုံးတယ်။

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (တောင်းဆိုမှု ပါရာမီတာ)

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | symbol အမည် တက်စဉ် (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | symbol အမည် ဆင်းစဉ် (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL index တက်စဉ် |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL index ဆင်းစဉ် |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (`chart_mode` အကွက် အတွက်)

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | bid ဈေး အပေါ် အခြေခံတဲ့ bar |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | last ဈေး အပေါ် အခြေခံတဲ့ bar |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`filling_mode` အကွက် အတွက်)

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - အပြည့် ပြည့်မရင် ပယ် |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - ရနိုင်တဲ့ volume ပြည့် |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return အကောင်အထည် ပုံစံ |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - စာအုပ် ထဲ order တင် |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (`industry` အကွက် အတွက်)

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | မသတ်မှတ် |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | စိုက်ပျိုး သွင်းအား |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | အလူမီနီယံ |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | ဆောက်လုပ်ရေး ပစ္စည်း |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | ဓာတုပစ္စည်း |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | ချက်ကျောက်မီးသွေး |
| `BMT5_INDUSTRY_COPPER` | 6 | ကြေးနီ |
| `BMT5_INDUSTRY_GOLD` | 7 | ရွှေ |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | သစ် |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | စက်မှု သတ္တု |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | အဖိုးတန် သတ္တု |
| `BMT5_INDUSTRY_PAPER` | 11 | စက္ကူ |
| `BMT5_INDUSTRY_SILVER` | 12 | ငွေ |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | အထူး ဓာတုပစ္စည်း |
| `BMT5_INDUSTRY_STEEL` | 14 | သံမဏိ |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | ကြော်ငြာ |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | အသံလွှင့် |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | ဂိမ်း နဲ့ မာလ်တီမီဒီယာ |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | ဖျော်ဖြေရေး |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | အင်တာနက် အကြောင်းအရာ |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | ထုတ်ဝေ |
| `BMT5_INDUSTRY_TELECOM` | 21 | ဆက်သွယ်ရေး |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | အဝတ်အထည် ထုတ်လုပ် |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | အဝတ်အထည် လက်လီ |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | မော်တော်ကား ထုတ်လုပ် |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | မော်တော်ကား အစိတ်အပိုင်း |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | မော်တော်ကား အရောင်းဆိုင် |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | ကုန်တိုက် |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | ဖိနပ် နဲ့ အသုံးအဆောင် |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | အိမ်ထောင်ပရိဘောဂ |
| `BMT5_INDUSTRY_GAMBLING` | 30 | လောင်းကစား |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | အိမ်ပြုပြင် လက်လီ |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | အင်တာနက် လက်လီ |
| `BMT5_INDUSTRY_LEISURE` | 33 | အပန်းဖြေ |
| `BMT5_INDUSTRY_LODGING` | 34 | တည်းခို |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | ဇိမ်ခံ ကုန် |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | ထုပ်ပိုး နဲ့ ကွန်တိန်နာ |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | တစ်ဦးချင်း ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | အပန်းဖြေ ယာဉ် |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | လူနေ အဆောက်အအုံ |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | အပန်းဖြေစခန်း နဲ့ ကာစီနို |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | စားသောက်ဆိုင် |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | အထူး လက်လီ |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | အထည်အလိပ် ထုတ်လုပ် |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | ခရီးသွား ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | အဖျော်ယမကာ - ဘီယာချက် |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | အဖျော်ယမကာ - အရက်မပါ |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | အဖျော်ယမကာ - ဝိုင်ချက် |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | မုန့်လုပ် |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | လျှော့ဈေး ဆိုင် |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | ပညာရေး နဲ့ လေ့ကျင့် |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | လယ်ယာ ထွက်ကုန် |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | စားသောက်ကုန် ဖြန့် |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | ကုန်စုံဆိုင် |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | အိမ်သုံး ပစ္စည်း |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | ထုပ်ပိုး စားသောက်ကုန် |
| `BMT5_INDUSTRY_TOBACCO` | 56 | ဆေးရွက်ကြီး |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ တူး |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ ရှာဖွေထုတ်လုပ် |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ ကိရိယာ |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ ပေါင်းစပ် |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ အလယ်ပိုင်း |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | ရေနံ နဲ့ သဘာဝဓာတ်ငွေ့ သန့်စင် |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | အပူ ကျောက်မီးသွေး |
| `BMT5_INDUSTRY_URANIUM` | 64 | ယူရေနီယံ |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | Exchange Traded Fund |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | ပိုင်ဆိုင်မှု စီမံ |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | ဘဏ် - စုံ |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | ဘဏ် - ဒေသ |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | အရင်းအနှီး ဈေးကွက် |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | ပိတ်ရန်ပုံငွေ - အကြွေး |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | ပိတ်ရန်ပုံငွေ - ရှယ်ယာ |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | ပိတ်ရန်ပုံငွေ - နိုင်ငံခြား |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | အကြွေး ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | ဘဏ္ဍာရေး လုပ်ငန်းစု |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | ဘဏ္ဍာရေး ဒေတာ နဲ့ exchange |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | အာမခံ ပွဲစား |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | အာမခံ - စုံ |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | အာမခံ - အသက် |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | အာမခံ - ပစ္စည်း နဲ့ ထိခိုက် |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | အာမခံ - ပြန်အာမခံ |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | အာမခံ - အထူး |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | အပေါင် ငွေကြေး |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | အခွံ ကုမ္ပဏီ |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | ဇီဝနည်းပညာ |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | ရောဂါရှာ နဲ့ သုတေသန |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | ဆေး ထုတ်လုပ် - အထွေထွေ |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | ဆေး ထုတ်လုပ် - အထူး |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | ကျန်းမာရေး အစီအစဉ် |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | ကျန်းမာရေး အချက်အလက် ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | ဆေးကု သက်သာရေး နေရာ |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | ဆေးပစ္စည်း |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | ဆေး ဖြန့်ဖြူး |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | ဆေးကိရိယာ နဲ့ ပစ္စည်း |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | ဆေးဝါး လက်လီ |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | လေကြောင်း နဲ့ ကာကွယ်ရေး |
| `BMT5_INDUSTRY_AIRLINES` | 96 | လေကြောင်းလိုင်း |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | လေဆိပ် နဲ့ လေကြောင်း ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | အဆောက်အအုံ ထုတ်ကုန် နဲ့ ကိရိယာ |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | လုပ်ငန်း ကိရိယာ နဲ့ ပစ္စည်း |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | လုပ်ငန်းစု |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | အကြံပေး ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | လျှပ်စစ် ကိရိယာ နဲ့ အစိတ်အပိုင်း |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | အင်ဂျင်နီယာ နဲ့ ဆောက်လုပ်ရေး |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | လယ်ယာ နဲ့ အကြီးစား စက် |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | စက်မှု ဖြန့်ဖြူး |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | အခြေခံအဆောက်အအုံ လည်ပတ် |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | ကုန်စည် နဲ့ ပို့ဆောင် ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | ရေကြောင်း သင်္ဘော |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | သတ္တု ပုံဖော် |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | ညစ်ညမ်းမှု နဲ့ ကုသမှု ထိန်း |
| `BMT5_INDUSTRY_RAILROADS` | 111 | မီးရထား |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | ငှားရမ်း ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | လုံခြုံရေး နဲ့ ကာကွယ် ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | အထူး လုပ်ငန်း ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | အထူး စက်မှု စက် |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | ဝန်ထမ်း နဲ့ အလုပ်အကိုင် ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | ကိရိယာ နဲ့ အသုံးအဆောင် |
| `BMT5_INDUSTRY_TRUCKING` | 118 | ကုန်တင်ကား |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | အမှိုက် စီမံ |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | အိမ်ခြံမြေ - ဖွံ့ဖြိုး |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | အိမ်ခြံမြေ - စုံ |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | အိမ်ခြံမြေ ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - စုံ |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - ကျန်းမာရေး နေရာ |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - ဟိုတယ် နဲ့ မိုတယ် |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - စက်မှု |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - အပေါင် |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - ရုံး |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - လူနေ |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - လက်လီ |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - အထူး |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | ဆက်သွယ်ရေး ကိရိယာ |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | ကွန်ပျူတာ ဟာ့ဒ်ဝဲ |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | စားသုံးသူ အီလက်ထရွန်းနစ် |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | အီလက်ထရွန်းနစ် အစိတ်အပိုင်း |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | အီလက်ထရွန်းနစ် နဲ့ ကွန်ပျူတာ ဖြန့်ဖြူး |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | သတင်းအချက်အလက် နည်းပညာ ဝန်ဆောင်မှု |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | သိပ္ပံ နဲ့ နည်းပညာ ကိရိယာ |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | တစ်ပိုင်းလျှပ်ကူး ကိရိယာ နဲ့ ပစ္စည်း |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | တစ်ပိုင်းလျှပ်ကူး |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | ဆော့ဖ်ဝဲ - အက်ပ် |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | ဆော့ဖ်ဝဲ - အခြေခံ |
| `BMT5_INDUSTRY_SOLAR` | 143 | နေရောင်ခြည် |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | အများသုံးဝန်ဆောင်မှု - စုံ |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | အများသုံးဝန်ဆောင်မှု - လွတ်လပ် လျှပ်စစ် ထုတ် |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | အများသုံးဝန်ဆောင်မှု - ပြန်လည်ပြည့်ဖြိုး |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | အများသုံးဝန်ဆောင်မှု - ထိန်းချုပ် လျှပ်စစ် |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | အများသုံးဝန်ဆောင်မှု - ထိန်းချုပ် ဓာတ်ငွေ့ |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | အများသုံးဝန်ဆောင်မှု - ထိန်းချုပ် ရေ |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | အများသုံးဝန်ဆောင်မှု ပထမ (အပိုင်းအခြား အမှတ်) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | အများသုံးဝန်ဆောင်မှု နောက်ဆုံး (အပိုင်းအခြား အမှတ်) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (`option_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | ဥရောပ option - သက်တမ်းကုန်မှ ပဲ သုံး |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | အမေရိကန် option - အချိန်မရွေး သုံး |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (`option_right` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call option - ဝယ်ခွင့် |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put option - ရောင်းခွင့် |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (`order_gtc_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled order ခွင့်ပြုတယ် |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | နေ့စဉ် order ပဲ |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | နေ့စဉ်၊ stop မပါ |

### `BMT5_ENUM_ORDER_TYPE` (`order_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | ဝယ် market order |
| `BMT5_ORDER_TYPE_SELL` | 1 | ရောင်း market order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | စောင့်နေတဲ့ Buy Limit order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | စောင့်နေတဲ့ Sell Limit order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | စောင့်နေတဲ့ Buy Stop order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | စောင့်နေတဲ့ Sell Stop order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | စောင့်နေတဲ့ Buy Stop Limit order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | စောင့်နေတဲ့ Sell Stop Limit order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By order |

### `BMT5_ENUM_SYMBOL_SECTOR` (`sector` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | မသတ်မှတ်တဲ့ ကဏ္ဍ |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | အခြေခံ ကုန်ကြမ်း |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | ဆက်သွယ်ရေး ဝန်ဆောင်မှု |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | စားသုံးသူ စက်ဝိုင်း |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | စားသုံးသူ ခံနိုင် |
| `BMT5_SECTOR_CURRENCY` | 5 | ငွေကြေး |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | cryptocurrency |
| `BMT5_SECTOR_ENERGY` | 7 | စွမ်းအင် |
| `BMT5_SECTOR_FINANCIAL` | 8 | ဘဏ္ဍာရေး |
| `BMT5_SECTOR_HEALTHCARE` | 9 | ကျန်းမာရေး |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | စက်မှု |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | အိမ်ခြံမြေ |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | နည်းပညာ |
| `BMT5_SECTOR_UTILITIES` | 13 | အများသုံးဝန်ဆောင်မှု |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (`swap_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | swap မရှိ |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | point နဲ့ swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | symbol အခြေ ငွေကြေး နဲ့ swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | margin ငွေကြေး နဲ့ swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | အပ်ငွေ ငွေကြေး နဲ့ swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | အမြတ် ငွေကြေး နဲ့ swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | လက်ရှိ ဈေး ကနေ နှစ်စဉ် အတိုး |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | ဖွင့်ဈေး ကနေ နှစ်စဉ် အတိုး |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | လက်ရှိ ဈေး နဲ့ ပြန်ဖွင့် |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | bid ဈေး နဲ့ ပြန်ဖွင့် |

### `BMT5_ENUM_DAY_OF_WEEK` (`swap_rollover_3days` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | တနင်္ဂနွေ |
| `BMT5_MONDAY` | 1 | တနင်္လာ |
| `BMT5_TUESDAY` | 2 | အင်္ဂါ |
| `BMT5_WEDNESDAY` | 3 | ဗုဒ္ဓဟူး |
| `BMT5_THURSDAY` | 4 | ကြာသပတေး |
| `BMT5_FRIDAY` | 5 | သောကြာ |
| `BMT5_SATURDAY` | 6 | စနေ |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (`trade_calc_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex ပုံစံ |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | Forex၊ leverage မပါ |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | Futures |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD index |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD leverage |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | exchange စတော့ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | exchange futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS futures |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | exchange ဘွန်း |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX စတော့ |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX ဘွန်း |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | ဝန်ဆောင်မှု အာမခံပစ္စည်း |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (`trade_exe_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | တောင်းဆိုမှု နဲ့ အကောင်အထည် |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | ချက်ချင်း အကောင်အထည် |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | market အကောင်အထည် |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | exchange အကောင်အထည် |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (`trade_mode` အကွက် အတွက်)

**Python ကိန်းသေ:**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | အရောင်းအဝယ် ပိတ်ထားတယ် |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | long ပဲ ခွင့်ပြုတယ် |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | short ပဲ ခွင့်ပြုတယ် |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | ပိတ်တာ ပဲ |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | အရောင်းအဝယ် အပြည့် |

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပုံမှန် timeout:** `deadline` က `None` ဆိုရင် မက်သဒ် က အကန့်အသတ် မရှိ စောင့်မယ် (သို့မဟုတ် server timeout အထိ)။
* **အကြံပြု မက်သဒ်:** symbol ဒေတာ ယူဖို့ အထိရောက်ဆုံး နည်း — ခေါ်မှု တစ်ကြိမ် မှာ အကွက် 100+ ပြန်တယ်။
* **မြန်နှုန်း:** ပါရာမီတာ အားလုံး ကို ခေါ်မှု တစ်ကြိမ် ယူတာ က `symbol_info_*` အကြိမ်များ ထက် သိသိသာသာ မြန်တယ်။
* **တောင်းဆိုမှု ဆောက်ပုံ:** `SymbolParamsManyRequest` object ဆောက်ပြီး လိုတဲ့ အကွက် သတ်မှတ်ပါ။
* **symbol တစ်ခု မေး:** symbol သတ်မှတ်ထားတာ အတွက် ဒေတာ ရဖို့ တောင်းဆိုမှု မှာ `symbol_name` ထည့်ပါ။
* **symbol အားလုံး မေး:** symbol အားလုံး ရဖို့ `symbol_name` ကို ဗလာ ထားပါ။
* **pagination:** symbol စာရင်း ကြီး အတွက် payload အရွယ် ထိန်းဖို့ `page_number` နဲ့ `items_per_page` သုံးပါ။
* **စီပုံ:** ရလဒ် အစဉ် (အက္ခရာ သို့မဟုတ် MQL index) ထိန်းဖို့ `sort_type` သုံးပါ။
* **အကွက် ဖတ်ပုံ:** `SymbolParameters` object ကနေ အကွက် ကို တိုက်ရိုက် ဖတ်ပါ (ဥပမာ `info.bid`၊ `info.spread`)။
* **ဒေတာ အပြည့်:** `SymbolParameters` တစ်ခုစီ မှာ ဈေး၊ volume၊ margin၊ swap၊ session အချိန် စသဖြင့် အကွက် 112 ခု ပါတယ်။
* **သုည တန်ဖိုး:** symbol အမျိုးအစား နဲ့ မကိုက်ရင် အကွက် တချို့ က သုည ဖြစ်နိုင်တယ်။

---

## 🔗 ဥပမာ

### 1) symbol တစ်ခု အတွက် ပါရာမီတာ အားလုံး ယူခြင်း (အကြံပြု)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbol တစ်ခု အတွက် တောင်းဆိုမှု ဆောက်
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# EURUSD ပါရာမီတာ အားလုံး ယူ
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"symbol: {info.name}")
    print(f"ဖော်ပြချက်: {info.sym_description}")
    print(f"bid: {info.bid}")
    print(f"ask: {info.ask}")
    print(f"spread: {info.spread} point")
    print(f"ဂဏန်း: {info.digits}")
    print(f"contract အရွယ်: {info.trade_contract_size}")
    print(f"tick တန်ဖိုး: {info.trade_tick_value}")
    print(f"အနည်းဆုံး volume: {info.volume_min}")
    print(f"အများဆုံး volume: {info.volume_max}")
    print(f"volume အဆင့်: {info.volume_step}")
    print(f"swap long: {info.swap_long}")
    print(f"swap short: {info.swap_short}")
```

### 2) pagination နဲ့ symbol အားလုံး ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# pagination ပါတဲ့ တောင်းဆိုမှု ဆောက်
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# ပထမ စာမျက်နှာ ယူ
data = await account.symbol_params_many(request)

print(f"symbol စုစုပေါင်း: {data.symbols_total}")
print(f"ယူပြီး: {len(data.symbol_infos)} စာမျက်နှာ ထဲက symbol {data.page_number}")
print(f"စာမျက်နှာ တစ်ခု မှတ်တမ်း: {data.items_per_page}")

# ပထမ symbol 10 ခု ပြ
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) စာမျက်နှာ အားလုံး လှည့်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """စာမျက်နှာ ခွဲပြီး symbol အားလုံး ယူတယ်။"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # လက်ရှိ စာမျက်နှာ အတွက် တောင်းဆိုမှု ဆောက်
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # စာမျက်နှာ ယူ
        data = await account.symbol_params_many(request)

        # symbol တွေ ကို စာရင်း ထဲ ထည့်
        all_symbols.extend(data.symbol_infos)

        print(f"စာမျက်နှာ {page_number}: ယူပြီး {len(data.symbol_infos)} symbol")

        # symbol အားလုံး ရပြီးပြီလား စစ်
        if len(all_symbols) >= data.symbols_total:
            break

        # ဒီ စာမျက်နှာ ဗလာလား စစ်
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"symbol စုစုပေါင်း ယူပြီး: {len(all_symbols)}")
    return all_symbols

# သုံးပုံ
symbols = await get_all_symbols(account)
```

### 4) symbol အများ အကြား spread နှိုင်းခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbol အားလုံး ယူ
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# spread အလိုက် စီ (အနည်းဆုံး က အရင်)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("spread အနည်းဆုံး symbol တွေ:")
print(f"{'Symbol':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) သတ်မှတ် စံ နဲ့ အရောင်းအဝယ် လုပ်လို့ရတဲ့ symbol ရှာခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbol အားလုံး ယူ
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# စံ အလိုက် စစ်ထုတ်
tradeable = []
for info in data.symbol_infos:
    # symbol က အရောင်းအဝယ် စံ ပြည့်မပြည့် စစ်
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

print(f"အရောင်းအဝယ် လုပ်လို့ရတဲ့ symbol {len(tradeable)} ခု တွေ့တယ်:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"MinVol={symbol['min_volume']}, MaxVol={symbol['max_volume']}")
```

### 6) symbol နှိုင်း ဇယား ဆောက်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# သတ်မှတ် symbol ယူ
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  spread: {info.spread} point")
        print(f"  tick တန်ဖိုး: {info.trade_tick_value}")
        print(f"  contract အရွယ်: {info.trade_contract_size}")
        print(f"  volume အနည်းဆုံး/အများဆုံး: {info.volume_min} / {info.volume_max}")
        print(f"  swap long/short: {info.swap_long} / {info.swap_short}")
        print(f"  Margin initial: {info.margin_initial}")
```

### 7) timeout နဲ့ symbol ယူခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# တောင်းဆိုမှု ဆောက်
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# deadline သတ်မှတ်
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
    print(f"timeout သို့မဟုတ် အမှား: {e}")
```

### 8) symbol ပါရာမီတာ ကနေ အရောင်းအဝယ် ကုန်ကျစရိတ် တွက်ခြင်း

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """spread ကုန်ကျစရိတ် နဲ့ လိုအပ်တဲ့ margin တွက်တယ်။"""

    # symbol ပါရာမီတာ ယူ
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"Symbol {symbol} မတွေ့ဘူး")
        return

    info = data.symbol_infos[0]

    # spread ကုန်ကျစရိတ် တွက်
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # လိုတဲ့ margin
    margin_initial = info.margin_initial

    print(f"\n{symbol} အရောင်းအဝယ် ကုန်ကျစရိတ် (volume: {volume}):")
    print(f"  spread: {spread_points} point")
    print(f"  spread ကုန်ကျစရိတ်: ${spread_cost:.2f}")
    print(f"  initial margin: ${margin_initial:.2f}")
    print(f"  tick တန်ဖိုး: ${tick_value:.2f}")
    print(f"  contract အရွယ်: {info.trade_contract_size}")
    print(f"  ငွေကြေး: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# သုံးပုံ
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [symbol_info_double](./symbol_info_double.md) - double property တစ်ခု ယူခြင်း
* [symbol_info_integer](./symbol_info_integer.md) - ကိန်းပြည့် property တစ်ခု ယူခြင်း
* [symbol_info_string](./symbol_info_string.md) - စာသား property တစ်ခု ယူခြင်း
* [symbol_info_tick](./symbol_info_tick.md) - လက်ရှိ tick ဒေတာ ယူခြင်း
* [symbol_name](./symbol_name.md) - index နဲ့ symbol အမည် ယူခြင်း

