# مرجع استخدام ENUMs — MT5Account (Python)

جدول يوضح وجود قيم ENUM في طرائق `MT5Account` منخفضة المستوى.

---

## ✅ إحصاءات موجزة

| مجموعة الطرائق | طرائق تستخدم ENUMs | الإجمالي | النسبة |
| --- | ---: | ---: | ---: |
| معلومات الحساب | 4 | 4 | 100٪ |
| معلومات الرمز | 7 | 13 | 54٪ |
| المراكز والأوامر | 3 | 6 | 50٪ |
| عمق السوق / DOM | 1 | 3 | 33٪ |
| عمليات التداول | 6 | 6 | 100٪ |
| طرائق البث | 3 | 5 | 60٪ |
| **الإجمالي** | **24** | **37** | **65٪** |

---

## 👤 1. معلومات الحساب (4 طرائق)

### تستخدم ENUMs جميع الطرائق الأربع (100٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `account_summary` | `[إدخال: 0، إخراج: 1]`؛ إجمالي ENUM واحد (3 قيم) | جلب بيانات الحساب في استدعاء واحد (موصى به). الإخراج: `MrpcEnumAccountTradeMode` — نوع الحساب `DEMO` أو `CONTEST` أو `REAL`. |
| `account_info_double` | `[إدخال: 1، إخراج: 0]`؛ 14 قيمة | جلب الخصائص العشرية مثل الرصيد وحقوق الملكية والهامش. الإدخال: `AccountInfoDoublePropertyType`: `ACCOUNT_BALANCE`, `ACCOUNT_CREDIT`, `ACCOUNT_PROFIT`, `ACCOUNT_EQUITY`, `ACCOUNT_MARGIN`, `ACCOUNT_MARGIN_FREE`, `ACCOUNT_MARGIN_LEVEL`, `ACCOUNT_MARGIN_SO_CALL`, `ACCOUNT_MARGIN_SO_SO`, `ACCOUNT_MARGIN_INITIAL`, `ACCOUNT_MARGIN_MAINTENANCE`, `ACCOUNT_ASSETS`, `ACCOUNT_LIABILITIES`, `ACCOUNT_COMMISSION_BLOCKED`. |
| `account_info_integer` | `[إدخال: 1، إخراج: 0]`؛ 11 قيمة | جلب الخصائص الصحيحة مثل رقم الدخول والرافعة. الإدخال: `AccountInfoIntegerPropertyType`: `ACCOUNT_LOGIN`, `ACCOUNT_TRADE_MODE`, `ACCOUNT_LEVERAGE`, `ACCOUNT_LIMIT_ORDERS`, `ACCOUNT_MARGIN_SO_MODE`, `ACCOUNT_TRADE_ALLOWED`, `ACCOUNT_TRADE_EXPERT`, `ACCOUNT_MARGIN_MODE`, `ACCOUNT_CURRENCY_DIGITS`, `ACCOUNT_FIFO_CLOSE`, `ACCOUNT_HEDGE_ALLOWED`. |
| `account_info_string` | `[إدخال: 1، إخراج: 0]`؛ 4 قيم | جلب خصائص نصية. الإدخال: `AccountInfoStringPropertyType`: `ACCOUNT_NAME`, `ACCOUNT_SERVER`, `ACCOUNT_CURRENCY`, `ACCOUNT_COMPANY`. |

---

## 📊 2. معلومات الرمز (13 طريقة)

### تستخدم 7 طرائق من أصل 13 ENUMs (54٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `symbols_total` | لا يوجد | عدّ جميع الرموز أو الرموز المحددة. |
| `symbol_exist` | لا يوجد | التحقق من وجود رمز. |
| `symbol_name` | لا يوجد | جلب اسم الرمز بحسب الفهرس. |
| `symbol_select` | لا يوجد | إضافة رمز إلى Market Watch أو إزالته. |
| `symbol_is_synchronized` | لا يوجد | التحقق من مزامنة الرمز مع الخادم. |
| `symbol_info_double` | إدخال واحد؛ 60 قيمة | خصائص عشرية مثل Bid وAsk وPoint؛ `SymbolInfoDoubleProperty`. |
| `symbol_info_integer` | إدخال واحد؛ 37 قيمة | خصائص صحيحة مثل Digits وSpread؛ `SymbolInfoIntegerProperty`. |
| `symbol_info_string` | إدخال واحد؛ 15 قيمة | خصائص نصية مثل Description؛ `SymbolInfoStringProperty`. |
| `symbol_info_margin_rate` | إدخال واحد؛ 9 قيم | متطلبات الهامش لأنواع الأوامر؛ `ENUM_ORDER_TYPE`. |
| `symbol_info_tick` | لا يوجد | أحدث بيانات tick مع الطابع الزمني. |
| `symbol_info_session_quote` | إدخال واحد؛ 7 قيم | أوقات جلسات التسعير؛ `BMT5_ENUM_DAY_OF_WEEK`. |
| `symbol_info_session_trade` | إدخال واحد؛ 7 قيم | أوقات جلسات التداول؛ `BMT5_ENUM_DAY_OF_WEEK`. |
| `symbol_params_many` | إدخال واحد و13 إخراجًا؛ الإجمالي 14 | جلب معاملات تفصيلية لعدة رموز. الإدخال `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 قيم). يحتوي `SymbolParameters` على: `BMT5_ENUM_SYMBOL_SECTOR`, `BMT5_ENUM_SYMBOL_INDUSTRY`, `BMT5_ENUM_SYMBOL_CHART_MODE`, `BMT5_ENUM_SYMBOL_CALC_MODE`, `BMT5_ENUM_SYMBOL_TRADE_MODE`, `BMT5_ENUM_SYMBOL_TRADE_EXECUTION`, `BMT5_ENUM_SYMBOL_SWAP_MODE`, `BMT5_ENUM_DAY_OF_WEEK`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE`, `BMT5_ENUM_SYMBOL_OPTION_MODE`, `BMT5_ENUM_SYMBOL_OPTION_RIGHT`. |

---

## 📋 3. معلومات المراكز والأوامر (6 طرائق)

### تستخدم 3 طرائق من أصل 6 ENUMs (50٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `positions_total` | لا يوجد | عدّ المراكز المفتوحة. |
| `opened_orders` | إدخال واحد و6 إخراج؛ الإجمالي 7 | جلب الأوامر والمراكز المفتوحة. الإدخال `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 قيم). في `PositionInfo`: `BMT5_ENUM_POSITION_TYPE`, `BMT5_ENUM_POSITION_REASON`. وفي `OpenedOrderInfo`: `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_ORDER_STATE`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE_TIME`. |
| `opened_orders_tickets` | لا يوجد | جلب أرقام التذاكر فقط (استجابة خفيفة). |
| `order_history` | إدخال واحد و7 إخراج؛ الإجمالي 8 | جلب سجل الأوامر مع تقسيم الصفحات. الإدخال `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 قيم). في `OrderHistoryData`: `BMT5_ENUM_ORDER_STATE`, `BMT5_ENUM_ORDER_TYPE`, `BMT5_ENUM_ORDER_TYPE_FILLING`, `BMT5_ENUM_ORDER_TYPE_TIME`. وفي `DealHistoryData`: `BMT5_ENUM_DEAL_ENTRY_TYPE`, `BMT5_ENUM_DEAL_TYPE`, `BMT5_ENUM_DEAL_REASON`. |
| `positions_history` | إدخال واحد وإخراج واحد | جلب سجل المراكز مع P&L. `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 قيم) و`AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 قيم). |
| `tick_value_with_size` | لا يوجد | جلب قيمة tick وحجمه للرموز. |

---

## 📚 4. عمق السوق / DOM (3 طرائق)

### تستخدم طريقة واحدة من أصل 3 ENUMs (33٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `market_book_add` | لا يوجد | الاشتراك في تحديثات عمق السوق. |
| `market_book_release` | لا يوجد | إلغاء الاشتراك في DOM. |
| `market_book_get` | إخراج واحد؛ 4 قيم | جلب لقطة عمق السوق الحالية. الإخراج `BookType`: `BOOK_TYPE_SELL`, `BOOK_TYPE_BUY`, `BOOK_TYPE_SELL_MARKET`, `BOOK_TYPE_BUY_MARKET`. |

---

## 💰 5. عمليات التداول (6 طرائق)

### تستخدم ENUMs الطرائق الست كلها (100٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `order_send` | 2؛ الإجمالي 13 قيمة | إرسال أمر سوق أو أمر معلّق. `TMT5_ENUM_ORDER_TYPE` (9 قيم) و`TMT5_ENUM_ORDER_TYPE_TIME` (4 قيم). |
| `order_modify` | إدخال واحد؛ 4 قيم | تعديل معلمات أمر قائم؛ `TMT5_ENUM_ORDER_TYPE_TIME`. |
| `order_close` | إخراج واحد؛ 3 قيم | إغلاق أمر سوق أو أمر معلّق؛ `MRPC_ORDER_CLOSE_MODE`: `MRPC_MARKET_ORDER_CLOSE`, `MRPC_MARKET_ORDER_PARTIAL_CLOSE`, `MRPC_PENDING_ORDER_REMOVE`. |
| `order_check` | 4؛ الإجمالي 23 قيمة | التحقق من الأمر قبل إرساله. في `MrpcMqlTradeRequest`: `MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6)، و`ENUM_ORDER_TYPE_TF` (9)، و`MRPC_ENUM_ORDER_TYPE_FILLING` (4)، و`MRPC_ENUM_ORDER_TYPE_TIME` (4). |
| `order_calc_margin` | إدخال واحد؛ 9 قيم | حساب الهامش المطلوب؛ `ENUM_ORDER_TYPE_TF`. |
| `order_calc_profit` | إدخال واحد؛ 9 قيم | حساب الربح أو الخسارة المحتملين؛ `ENUM_ORDER_TYPE_TF`. |

---

## 📡 6. طرائق البث (5 طرائق)

### تستخدم 3 طرائق من أصل 5 ENUMs (60٪):

| الطريقة | ENUMs | الوظيفة وENUMs المستخدمة |
| --- | --- | --- |
| `on_symbol_tick` | لا يوجد | بث بيانات tick (تحديثات Bid/Ask). |
| `on_trade` | إخراج واحد مباشر و10 في البنى المتداخلة؛ 75 قيمة | بث أحداث التداول. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2) في `OnTradeData.type`. وفي `event_data`: `SUB_ENUM_POSITION_TYPE` (2)، و`SUB_ENUM_POSITION_REASON` (4)، و`SUB_ENUM_ORDER_TYPE` (9)، و`SUB_ENUM_ORDER_STATE` (10)، و`SUB_ENUM_DEAL_TYPE` (18)، و`SUB_ENUM_ORDER_TYPE_TIME` (4)، و`SUB_ENUM_ORDER_TYPE_FILLING` (4)، و`SUB_ENUM_ORDER_REASON` (7)، و`SUB_ENUM_DEAL_ENTRY` (4)، و`SUB_ENUM_DEAL_REASON` (11). |
| `on_position_profit` | إخراج واحد؛ قيمتان | بث تحديثات P&L للمراكز؛ `MT5_SUB_ENUM_EVENT_GROUP_TYPE` في حقل `OnPositionProfitData.type`. |
| `on_positions_and_pending_orders_tickets` | لا يوجد | بث تغييرات التذاكر. |
| `on_trade_transaction` | 11 حقل ENUM من 9 أنواع فريدة؛ 107 قيم | بث أحداث معاملات التداول. الحقول تشمل `MT5_SUB_ENUM_EVENT_GROUP_TYPE`؛ وفي `MqlTradeTransaction`: `SUB_ENUM_TRADE_TRANSACTION_TYPE` (11 قيمة)، و`SUB_ENUM_ORDER_TYPE` (9)، و`SUB_ENUM_ORDER_STATE` (10)، و`SUB_ENUM_DEAL_TYPE` (18)، و`SUB_ENUM_ORDER_TYPE_TIME` (4). وفي `MqlTradeRequest`: `SUB_ENUM_TRADE_REQUEST_ACTIONS` (7 قيم)، و`SUB_ENUM_ORDER_TYPE` (9)، و`SUB_ENUM_ORDER_TYPE_FILLING` (4)، و`SUB_ENUM_ORDER_TYPE_TIME` (4). وفي `MqlTradeResult`: `MqlErrorTradeCode` (42 قيمة). |

---

## ملاحظات مهمة

### الوصول إلى ENUMs في Python

يصل Python إلى ENUMs من خلال وحدات protobuf:

**صحيح:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# استخدام ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**غير صحيح:**

```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### حالات خاصة

1. **`AccountInfoInteger` و`SymbolInfoInteger`:** قد تمثل بعض الخصائص ENUMs، لكنها تُعاد كقيم `int64`؛ أي إنها أرقام وليست كائنات ENUM ذات أنواع محددة.
2. **`ReturnedCode`:** حقل عمليات التداول هذا ليس ENUM؛ بل رمز إرجاع عادي من نوع `uint32`.

---

## انظر أيضًا

- [نظرة عامة على MT5Account](../MT5Account/MT5Account.Master.Overview.md) — طرائق المستوى المنخفض مجمعة حسب القسم.
- [مرجع رموز الإرجاع](RETURN_CODES_REFERENCE.md) — رموز نتائج التداول (وليست ENUMs).
- [مسرد المصطلحات: ENUMs](GLOSSARY.md) — الوصول إلى ENUMs من وحدات protobuf.
