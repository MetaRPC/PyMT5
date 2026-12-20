# MT5Account (Python) — ENUM பயன்பாட்டுக் குறிப்பு

> MT5Account-இன் கீழ்நிலைச் செயல்முறைகளில் எவை enum வகைகளைப் பயன்படுத்துகின்றன என்பதை இந்த அட்டவணையில் பார்க்கலாம்.

---

## ✅ சுருக்கப் புள்ளிவிவரங்கள்

| செயல்முறைக் குழு | enum பயன்படுத்துபவை | மொத்தம் | சதவீதம் |
|--------------|------------|-------|------------|
| **அக்கவுண்ட் தகவல்** | 4 | 4 | 100% |
| **Symbol தகவல்** | 7 | 13 | 54% |
| **Positions மற்றும் orders** | 3 | 6 | 50% |
| **சந்தை ஆழம்/DOM** | 1 | 3 | 33% |
| **வர்த்தகச் செயல்பாடுகள்** | 6 | 6 | 100% |
| **Streaming முறைகள்** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. கணக்குத் தகவல் (4 செயல்முறைகள்)

### 4/4 method-களில் ENUM உள்ளது (100%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[உள்ளீடு: 0, வெளியீடு: 1]**<br>மொத்தம்: 1 enum வகை (3 மதிப்புகள்) | ஒரே call-இல் account விவரங்கள் அனைத்தையும் பெறுதல் (பரிந்துரைக்கப்படுகிறது) | - | `MrpcEnumAccountTradeMode` (3 மதிப்புகள்) - account வகை: DEMO, CONTEST, REAL |
| **account_info_double** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (14 மதிப்புகள்) | double வகை property-களைப் பெறுதல் (Balance, Equity, Margin போன்றவை) | `AccountInfoDoublePropertyType` (14 மதிப்புகள்): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (11 மதிப்புகள்) | integer வகை property-களைப் பெறுதல் (Login, Leverage போன்றவை) | `AccountInfoIntegerPropertyType` (11 மதிப்புகள்): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (4 மதிப்புகள்) | string வகை property-களைப் பெறுதல் (Currency, Company போன்றவை) | `AccountInfoStringPropertyType` (4 மதிப்புகள்): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. வர்த்தகக் குறியீட்டுத் தகவல் (13 செயல்முறைகள்)

### 7/13 method-களில் ENUM உள்ளது (54%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | மொத்த அல்லது தேர்ந்தெடுத்த symbol-களின் எண்ணிக்கையைப் பெறுதல் | - | - |
| **symbol_exist** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | இந்த symbol உள்ளதா எனச் சரிபார்த்தல் | - | - |
| **symbol_name** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | index மூலம் symbol பெயரைப் பெறுதல் | - | - |
| **symbol_select** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | Market Watch-இல் symbol-ஐச் சேர்த்தல் அல்லது நீக்குதல் | - | - |
| **symbol_is_synchronized** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | server-உடனான sync நிலையைச் சரிபார்த்தல் | - | - |
| **symbol_info_double** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (60 மதிப்புகள்) | double வகை property-களைப் பெறுதல் (Bid, Ask, Point போன்றவை) | `SymbolInfoDoubleProperty` (60 மதிப்புகள்) - பண்பைத் தேர்ந்தெடுக்கும் மதிப்பு | - |
| **symbol_info_integer** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (37 மதிப்புகள்) | integer வகை property-களைப் பெறுதல் (Digits, Spread போன்றவை) | `SymbolInfoIntegerProperty` (37 மதிப்புகள்) - பண்பைத் தேர்ந்தெடுக்கும் மதிப்பு | - |
| **symbol_info_string** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (15 மதிப்புகள்) | string வகை property-களைப் பெறுதல் (Description போன்றவை) | `SymbolInfoStringProperty` (15 மதிப்புகள்) - பண்பைத் தேர்ந்தெடுக்கும் மதிப்பு | - |
| **symbol_info_margin_rate** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (9 மதிப்புகள்) | order வகைகளுக்கான margin தேவையைப் பெறுதல் | `ENUM_ORDER_TYPE` (9 மதிப்புகள்) - order வகை | - |
| **symbol_info_tick** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | நேர முத்திரையுடன் கடைசி tick தரவைப் பெறுதல் | - | - |
| **symbol_info_session_quote** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (7 மதிப்புகள்) | quote session நேரங்களைப் பெறுதல் | `BMT5_ENUM_DAY_OF_WEEK` (7 மதிப்புகள்) - வாரத்தின் நாள் | - |
| **symbol_info_session_trade** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (7 மதிப்புகள்) | trading session நேரங்களைப் பெறுதல் | `BMT5_ENUM_DAY_OF_WEEK` (7 மதிப்புகள்) - வாரத்தின் நாள் | - |
| **symbol_params_many** | **[உள்ளீடு: 1, வெளியீடு: 13]**<br>மொத்தம்: 14 enum வகைகள் | பல symbol-களுக்கான விரிவான parameter-களைப் பெறுதல் | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 மதிப்புகள்) - வரிசைப்படுத்தும் முறை | **SymbolParameters-இல் 13 ENUM-கள்:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. வர்த்தக நிலைகளும் ஆர்டர்களும் (6 செயல்முறைகள்)

### 3/6 method-களில் ENUM உள்ளது (50%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | திறந்த position-களின் எண்ணிக்கையைப் பெறுதல் | - | - |
| **opened_orders** | **[உள்ளீடு: 1, வெளியீடு: 6]**<br>மொத்தம்: 7 enum வகைகள் | திறந்துள்ள order-கள் மற்றும் position-கள் அனைத்தையும் பெறுதல் | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 மதிப்புகள்) - வரிசைப்படுத்தும் முறை | **6 ENUM-கள்:**<br>**PositionInfo-இல்:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo-இல்:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | Ticket எண்களை மட்டும் பெறுதல் (குறைந்த தரவு) | - | - |
| **order_history** | **[உள்ளீடு: 1, வெளியீடு: 7]**<br>மொத்தம்: 8 enum வகைகள் | பக்கங்களாகப் பிரிக்கப்பட்ட வரலாற்று order-களைப் பெறுதல் | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 மதிப்புகள்) - வரிசைப்படுத்தும் முறை | **7 ENUM-கள்:**<br>**OrderHistoryData-இல்:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData-இல்:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[உள்ளீடு: 1, வெளியீடு: 1]**<br>மொத்தம்: 2 enum வகைகள் | P&L உடன் வரலாற்று position-களைப் பெறுதல் | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 மதிப்புகள்) - வரிசைப்படுத்தும் முறை | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 மதிப்புகள்) - order வகை |
| **tick_value_with_size** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | symbol-களின் tick value மற்றும் அளவைப் பெறுதல் | - | - |

---

## 📚 4. சந்தை ஆழம் / DOM (3 method-கள்)

### 1/3 method-இல் ENUM உள்ளது (33%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | Depth of Market update-களைப் பெற subscribe செய்தல் | - | - |
| **market_book_release** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | DOM-இலிருந்து unsubscribe செய்தல் | - | - |
| **market_book_get** | **[உள்ளீடு: 0, வெளியீடு: 1]**<br>மொத்தம்: 1 enum வகை (4 மதிப்புகள்) | தற்போதைய market depth snapshot-ஐப் பெறுதல் | - | `BookType` (4 மதிப்புகள்) - book-இல் உள்ள order வகை: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. வர்த்தகச் செயல்பாடுகள் (6 செயல்முறைகள்)

### 6/6 method-களிலும் ENUM உள்ளது (100%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[உள்ளீடு: 2, வெளியீடு: 0]**<br>மொத்தம்: 2 enum வகைகள் (13 மதிப்புகள்) | market order அல்லது pending order அனுப்புதல் | **2 ENUM-கள்:**<br>`TMT5_ENUM_ORDER_TYPE` (9 மதிப்புகள்) - order வகை<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 மதிப்புகள்) - order காலவரம்பு | - |
| **order_modify** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (4 மதிப்புகள்) | ஏற்கெனவே உள்ள order parameter-களை மாற்றுதல் | `TMT5_ENUM_ORDER_TYPE_TIME` (4 மதிப்புகள்) - order காலவரம்பு | - |
| **order_close** | **[உள்ளீடு: 0, வெளியீடு: 1]**<br>மொத்தம்: 1 enum வகை (3 மதிப்புகள்) | market order அல்லது pending order-ஐ மூடுதல் | - | `MRPC_ORDER_CLOSE_MODE` (3 மதிப்புகள்): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[உள்ளீடு: 4, வெளியீடு: 0]**<br>மொத்தம்: 4 enum வகைகள் (23 மதிப்புகள்) | அனுப்புவதற்கு முன் order-ஐ சரிபார்த்தல் | **MrpcMqlTradeRequest-இல் 4 ENUM-கள்:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 மதிப்புகள்) - வர்த்தகச் செயலின் வகை<br>`ENUM_ORDER_TYPE_TF` (9 மதிப்புகள்) - order வகை<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 மதிப்புகள்) - order-ஐ நிரப்பும் முறை<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 மதிப்புகள்) - order காலவரம்பு | - |
| **order_calc_margin** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (9 மதிப்புகள்) | தேவையான margin-ஐக் கணக்கிடுதல் | `ENUM_ORDER_TYPE_TF` (9 மதிப்புகள்) - order வகை | - |
| **order_calc_profit** | **[உள்ளீடு: 1, வெளியீடு: 0]**<br>மொத்தம்: 1 enum வகை (9 மதிப்புகள்) | சாத்தியமான லாபம் அல்லது இழப்பைக் கணக்கிடுதல் | `ENUM_ORDER_TYPE_TF` (9 மதிப்புகள்) - order வகை | - |

---

## 📡 6. ஸ்ட்ரீமிங் செயல்முறைகள் (5)

### 5 method-களில் 3 method-கள் ENUM பயன்படுத்துகின்றன (60%)

| செயல்முறை | enum எண்ணிக்கை | விளக்கம் | உள்ளீட்டு enum வகைகள் | வெளியீட்டு enum வகைகள் |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | Bid/Ask update-களுடன் tick தரவை stream செய்தல் | - | - |
| **on_trade** | **[உள்ளீடு: 0, வெளியீடு: 1]**<br>மொத்தம்: 11 enum வகை (75 மதிப்புகள்) | வர்த்தக நிகழ்வுகளை stream செய்தல் | - | **நேரடியாக 1 + nested structure-களில் 10:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 மதிப்புகள்) - OnTradeData.type<br>2–11. **event_data-வின் nested structure-களில்:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[உள்ளீடு: 0, வெளியீடு: 1]**<br>மொத்தம்: 1 enum வகை (2 மதிப்புகள்) | position P&L update-களை stream செய்தல் | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 மதிப்புகள்) - OnPositionProfitData.type field-இல் உள்ள event வகை |
| **on_positions_and_pending_orders_tickets** | **[உள்ளீடு: 0, வெளியீடு: 0]**<br>மொத்தம்: 0 enum வகைகள் | ticket மாற்றங்களை stream செய்தல் | - | - |
| **on_trade_transaction** | **[உள்ளீடு: 0, வெளியீடு: 9]**<br>மொத்தம்: 9 enum வகைகள் (107 மதிப்புகள்) | வர்த்தக transaction நிகழ்வுகளை stream செய்தல் | - | **9 தனித்த type-களில் 11 ENUM field-கள்:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 மதிப்புகள்) - OnTradeTransactionData.type<br>2–6. **MqlTradeTransaction-இல்:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 மதிப்புகள்), SUB_ENUM_ORDER_TYPE (9 மதிப்புகள்), SUB_ENUM_ORDER_STATE (10 மதிப்புகள்), SUB_ENUM_DEAL_TYPE (18 மதிப்புகள்), SUB_ENUM_ORDER_TYPE_TIME (4 மதிப்புகள்)<br>7–10. **MqlTradeRequest-இல்:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 மதிப்புகள்), SUB_ENUM_ORDER_TYPE (9 மதிப்புகள்), SUB_ENUM_ORDER_TYPE_FILLING (4 மதிப்புகள்), SUB_ENUM_ORDER_TYPE_TIME (4 மதிப்புகள்)<br>11. **MqlTradeResult-இல்:** MqlErrorTradeCode (42 மதிப்புகள்) |

---

## முக்கியக் குறிப்புகள்

### Python-இல் ENUM-ஐ அணுகுதல்

Python-இல் protobuf module-கள் வழியாக ENUM-களை அணுகலாம்:

**சரியான முறை:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM-ஐப் பயன்படுத்துதல்
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**தவறான முறை:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### சில விதிவிலக்குகள்

**1. AccountInfoInteger மற்றும் SymbolInfoInteger:**

- சில property-கள் **ENUM-ஐக் குறிக்கும் மதிப்புகளை**த் திருப்பினாலும், அவை `int64` ஆகவே கிடைக்கும்.

- இவை ENUM வகைகளாக அல்லாமல் எண் மதிப்புகளாகவே கிடைக்கின்றன.

**2. ReturnedCode:**

- வர்த்தகச் செயல்பாடுகளின் `ReturnedCode` புலம் **enum வகையைச் சேர்ந்ததல்ல**.

- இது uint32 வகையிலான சாதாரண operation return code.

---

## தொடர்புடைய பக்கங்கள்

- [MT5Account — முதன்மை அறிமுகம்](../MT5Account/MT5Account.Master.Overview.md) — கணக்குத் தகவல், வர்த்தகக் குறியீடுகள், நிலைகள், ஆர்டர்கள், சந்தை ஆழம், வர்த்தகம், ஸ்ட்ரீமிங் ஆகிய பிரிவுகளின் கீழ்நிலைச் செயல்முறைகள்.
- [Return code-களுக்கான குறிப்பு](RETURN_CODES_REFERENCE.md) — வர்த்தக முடிவைக் குறிக்கும் எண் குறியீடுகள்.
- [சொற்களஞ்சியம் → Enums](GLOSSARY.md) — protobuf தொகுதிகளிலிருந்து enum மதிப்புகளைப் பெறுவது எப்படி.
