# ENUM အသုံး ကိုးကားချက် - MT5Account (Python)

> MT5Account အနိမ့်အဆင့် မက်သဒ် အားလုံး အတွက် ENUM ပါမပါ ရှာတဲ့ ဇယား

---

## ✅ အနှစ်ချုပ် စာရင်း

| မက်သဒ် အုပ်စု | ENUM ပါတဲ့ | စုစုပေါင်း | ရာခိုင်နှုန်း |
|--------------|------------|-------|------------|
| **အကောင့် အချက်အလက်** | 4 | 4 | 100% |
| **symbol အချက်အလက်** | 7 | 13 | 54% |
| **position နဲ့ order** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **အရောင်းအဝယ် လုပ်ဆောင်ချက်** | 6 | 6 | 100% |
| **stream မက်သဒ်** | 3 | 5 | 60% |
| **စုစုပေါင်း** | **24** | **37** | **65%** |

---

## 👤 1. အကောင့် အချက်အလက် (မက်သဒ် 4)

### မက်သဒ် 4/4 က ENUM သုံးပါတယ် (100%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[ထည့်: 0, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 3) | အကောင့် ဒေတာ အားလုံး ကို ခေါ်ဆိုမှု တစ်ခုတည်းနဲ့ ယူပါ (အကြံပြု) | - | `MrpcEnumAccountTradeMode` (တန်ဖိုး 3) - အကောင့် အမျိုးအစား: DEMO, CONTEST, REAL |
| **account_info_double** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 14) | double ဂုဏ်သတ္တိ ယူပါ (Balance, Equity, Margin စသည်) | `AccountInfoDoublePropertyType` (တန်ဖိုး 14): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 11) | ကိန်းပြည့် ဂုဏ်သတ္တိ ယူပါ (Login, Leverage စသည်) | `AccountInfoIntegerPropertyType` (တန်ဖိုး 11): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 4) | စာကြောင်း ဂုဏ်သတ္တိ ယူပါ (Currency, Company စသည်) | `AccountInfoStringPropertyType` (တန်ဖိုး 4): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. symbol အချက်အလက် (မက်သဒ် 13)

### မက်သဒ် 7/13 က ENUM သုံးပါတယ် (54%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | symbol စုစုပေါင်း / ရွေးထားတာ ကို ရေတွက်ပါ | - | - |
| **symbol_exist** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | symbol ရှိမရှိ စစ်ပါ | - | - |
| **symbol_name** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | အညွှန်း နဲ့ symbol အမည် ယူပါ | - | - |
| **symbol_select** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | Market Watch ထဲ symbol ထည့်/ဖယ်ပါ | - | - |
| **symbol_is_synchronized** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | server နဲ့ sync အခြေအနေ စစ်ပါ | - | - |
| **symbol_info_double** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 60) | double ဂုဏ်သတ္တိ ယူပါ (Bid, Ask, Point စသည်) | `SymbolInfoDoubleProperty` (တန်ဖိုး 60) - ဂုဏ်သတ္တိ ရွေးသူ | - |
| **symbol_info_integer** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 37) | ကိန်းပြည့် ဂုဏ်သတ္တိ ယူပါ (Digits, Spread စသည်) | `SymbolInfoIntegerProperty` (တန်ဖိုး 37) - ဂုဏ်သတ္တိ ရွေးသူ | - |
| **symbol_info_string** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 15) | စာကြောင်း ဂုဏ်သတ္တိ ယူပါ (Description စသည်) | `SymbolInfoStringProperty` (တန်ဖိုး 15) - ဂုဏ်သတ္တိ ရွေးသူ | - |
| **symbol_info_margin_rate** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 9) | order အမျိုးအစား အလိုက် margin လိုအပ်ချက် ယူပါ | `ENUM_ORDER_TYPE` (တန်ဖိုး 9) - order အမျိုးအစား | - |
| **symbol_info_tick** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | နောက်ဆုံး tick ဒေတာ ကို အချိန်တံဆိပ် နဲ့ ယူပါ | - | - |
| **symbol_info_session_quote** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 7) | ဈေးပြော session အချိန် ယူပါ | `BMT5_ENUM_DAY_OF_WEEK` (တန်ဖိုး 7) - သီတင်းပတ် နေ့ | - |
| **symbol_info_session_trade** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 7) | အရောင်းအဝယ် session အချိန် ယူပါ | `BMT5_ENUM_DAY_OF_WEEK` (တန်ဖိုး 7) - သီတင်းပတ် နေ့ | - |
| **symbol_params_many** | **[ထည့်: 1, ထွက်: 13]**<br>စုစုပေါင်း: ENUM 14 ခု | symbol အများအပြား အတွက် အသေးစိတ် ပါရာမီတာ ယူပါ | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (တန်ဖိုး 4) - စီပုံ | **SymbolParameters ထဲက ENUM 13 ခု:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. position နဲ့ order အချက်အလက် (မက်သဒ် 6)

### မက်သဒ် 3/6 က ENUM သုံးပါတယ် (50%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | ဖွင့်ထားတဲ့ position ရေတွက်ပါ | - | - |
| **opened_orders** | **[ထည့်: 1, ထွက်: 6]**<br>စုစုပေါင်း: ENUM 7 ခု | ဖွင့်ထားတဲ့ order နဲ့ position အားလုံး ယူပါ | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (တန်ဖိုး 4) - စီပုံ | **ENUM 6 ခု:**<br>**PositionInfo ထဲ:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo ထဲ:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | ticket နံပါတ် ပဲ ယူပါ (ပေါ့ပါး) | - | - |
| **order_history** | **[ထည့်: 1, ထွက်: 7]**<br>စုစုပေါင်း: ENUM 8 ခု | အရင် order တွေ ကို စာမျက်နှာလိုက် ဆွဲယူပါ | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (တန်ဖိုး 6) - စီပုံ | **ENUM 7 ခု:**<br>**OrderHistoryData ထဲ:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData ထဲ:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[ထည့်: 1, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 2 ခု | အရင် position တွေ ကို အမြတ်/အရှုံး နဲ့ ယူပါ | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (တန်ဖိုး 4) - စီပုံ | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (တန်ဖိုး 9) - order အမျိုးအစား |
| **tick_value_with_size** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | symbol အတွက် tick တန်ဖိုး နဲ့ အရွယ် ယူပါ | - | - |

---

## 📚 4. Market Depth / DOM (မက်သဒ် 3)

### မက်သဒ် 1/3 က ENUM သုံးပါတယ် (33%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | Depth of Market အပ်ဒိတ် ကို subscribe လုပ်ပါ | - | - |
| **market_book_release** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | DOM ကနေ unsubscribe လုပ်ပါ | - | - |
| **market_book_get** | **[ထည့်: 0, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 4) | လက်ရှိ market depth အခြေအနေ ယူပါ | - | `BookType` (တန်ဖိုး 4) - order book ထဲက order အမျိုးအစား: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. အရောင်းအဝယ် လုပ်ဆောင်ချက် (မက်သဒ် 6)

### မက်သဒ် 6/6 က ENUM သုံးပါတယ် (100%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[ထည့်: 2, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 2 ခု (တန်ဖိုး 13) | market သို့ pending order ပို့ပါ | **ENUM 2 ခု:**<br>`TMT5_ENUM_ORDER_TYPE` (တန်ဖိုး 9) - order အမျိုးအစား<br>`TMT5_ENUM_ORDER_TYPE_TIME` (တန်ဖိုး 4) - order သက်တမ်း | - |
| **order_modify** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 4) | ရှိပြီးသား order ပါရာမီတာ ပြင်ပါ | `TMT5_ENUM_ORDER_TYPE_TIME` (တန်ဖိုး 4) - order သက်တမ်း | - |
| **order_close** | **[ထည့်: 0, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 3) | market သို့ pending order ပိတ်ပါ | - | `MRPC_ORDER_CLOSE_MODE` (တန်ဖိုး 3): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[ထည့်: 4, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 4 ခု (တန်ဖိုး 23) | မပို့ခင် order ကို စစ်ပါ | **MrpcMqlTradeRequest ထဲက ENUM 4 ခု:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (တန်ဖိုး 6) - အရောင်းအဝယ် လုပ်ဆောင်ချက် အမျိုးအစား<br>`ENUM_ORDER_TYPE_TF` (တန်ဖိုး 9) - order အမျိုးအစား<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (တန်ဖိုး 4) - order ဖြည့်မူ<br>`MRPC_ENUM_ORDER_TYPE_TIME` (တန်ဖိုး 4) - order သက်တမ်း | - |
| **order_calc_margin** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 9) | လိုအပ်တဲ့ margin တွက်ပါ | `ENUM_ORDER_TYPE_TF` (တန်ဖိုး 9) - order အမျိုးအစား | - |
| **order_calc_profit** | **[ထည့်: 1, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 9) | ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်ပါ | `ENUM_ORDER_TYPE_TF` (တန်ဖိုး 9) - order အမျိုးအစား | - |

---

## 📡 6. stream မက်သဒ် (မက်သဒ် 5)

### မက်သဒ် 3/5 က ENUM သုံးပါတယ် (60%)

| မက်သဒ် | ENUM အရေအတွက် | ဖော်ပြချက် | ထည့်သွင်း ENUM | ထွက်ရှိ ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | tick ဒေတာ stream (Bid/Ask အပ်ဒိတ်) | - | - |
| **on_trade** | **[ထည့်: 0, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 11 ခု (တန်ဖိုး 75) | အရောင်းအဝယ် ဖြစ်ရပ် stream | - | **တိုက်ရိုက် 1 + အတွင်း ဖွဲ့စည်းပုံ 10:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (တန်ဖိုး 2) - OnTradeData.type<br>2-11. **event_data အတွင်း ဖွဲ့စည်းပုံ ထဲ:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[ထည့်: 0, ထွက်: 1]**<br>စုစုပေါင်း: ENUM 1 ခု (တန်ဖိုး 2) | position အမြတ်/အရှုံး အပ်ဒိတ် stream | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (တန်ဖိုး 2) - OnPositionProfitData.type field ထဲက ဖြစ်ရပ် အမျိုးအစား |
| **on_positions_and_pending_orders_tickets** | **[ထည့်: 0, ထွက်: 0]**<br>စုစုပေါင်း: ENUM 0 | ticket ပြောင်းလဲမှု stream | - | - |
| **on_trade_transaction** | **[ထည့်: 0, ထွက်: 9]**<br>စုစုပေါင်း: ENUM 9 ခု (တန်ဖိုး 107) | အရောင်းအဝယ် လုပ်ငန်း ဖြစ်ရပ် stream | - | **ENUM အမျိုးအစား 9 ခု ကနေ field 11 ခု:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (တန်ဖိုး 2) - OnTradeTransactionData.type<br>2-6. **MqlTradeTransaction ထဲ:** SUB_ENUM_TRADE_TRANSACTION_TYPE (တန်ဖိုး 11), SUB_ENUM_ORDER_TYPE (တန်ဖိုး 9), SUB_ENUM_ORDER_STATE (တန်ဖိုး 10), SUB_ENUM_DEAL_TYPE (တန်ဖိုး 18), SUB_ENUM_ORDER_TYPE_TIME (တန်ဖိုး 4)<br>7-10. **MqlTradeRequest ထဲ:** SUB_ENUM_TRADE_REQUEST_ACTIONS (တန်ဖိုး 7), SUB_ENUM_ORDER_TYPE (တန်ဖိုး 9), SUB_ENUM_ORDER_TYPE_FILLING (တန်ဖိုး 4), SUB_ENUM_ORDER_TYPE_TIME (တန်ဖိုး 4)<br>11. **MqlTradeResult ထဲ:** MqlErrorTradeCode (တန်ဖိုး 42) |

---

## အရေးကြီး မှတ်ချက်

### Python ENUM ခေါ်ပုံ

Python က ENUM ကို protobuf module ကနေ ခေါ်ပါတယ်။

**မှန်:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM သုံး
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**မှား:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### အထူး ကိစ္စ

**1. AccountInfoInteger နဲ့ SymbolInfoInteger:**

- ဂုဏ်သတ္တိ တချို့က ENUM ကို ကိုယ်စားပြုတဲ့ တန်ဖိုး ပြန်ပေးပေမယ့် `int64` အဖြစ် ပြန်လာပါတယ်

- ဒါတွေက အမျိုးအစား သတ်မှတ်ထားတဲ့ ENUM မဟုတ်ပါ။ ကိန်း ပဲ ပါ။

**2. ReturnedCode:**

- အရောင်းအဝယ် လုပ်ဆောင်ချက် ထဲက ReturnedCode field က ENUM မဟုတ်ပါ

- သာမန် uint32 လုပ်ဆောင်ချက် return code ပါ

---

## နောက်ထပ် ကြည့်ရန်

- [MT5Account — ပင်မ အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md) — အနိမ့်အဆင့် မက်သဒ် အားလုံး၊ အုပ်စုလိုက် (အကောင့်၊ symbol၊ position နဲ့ order၊ Market Depth၊ အရောင်းအဝယ်၊ stream)။
- [return code ကိုးကားချက်](RETURN_CODES_REFERENCE.md) — အရောင်းအဝယ် return code (enum မဟုတ်)။
- [ဝေါဟာရ → Enum](GLOSSARY.md) — protobuf module ကနေ enum ကို ဘယ်လို ခေါ်သလဲ။
