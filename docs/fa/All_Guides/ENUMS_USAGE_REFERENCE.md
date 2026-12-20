# مرجع استفاده از ENUMها - MT5Account (Python)

> جدول جست‌وجوی حضور ENUM برای همه متدهای سطح‌پایین MT5Account

---

## ✅ آمار خلاصه

| گروه متد | با ENUM | کل | درصد |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 متد)

### ۴/۴ متد از ENUM استفاده می‌کنند (100%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (3 مقدار) | دریافت همه داده‌های حساب در یک فراخوانی (توصیه‌شده) | - | `MrpcEnumAccountTradeMode` (3 مقدار) - نوع حساب: DEMO، CONTEST، REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (14 مقدار) | دریافت ویژگی‌های double (Balance، Equity، Margin و غیره) | `AccountInfoDoublePropertyType` (14 مقدار): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (11 مقدار) | دریافت ویژگی‌های integer (Login، Leverage و غیره) | `AccountInfoIntegerPropertyType` (11 مقدار): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (4 مقدار) | دریافت ویژگی‌های string (Currency، Company و غیره) | `AccountInfoStringPropertyType` (4 مقدار): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 متد)

### ۷/۱۳ متد از ENUM استفاده می‌کنند (54%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | شمارش نمادهای کل/انتخاب‌شده | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | بررسی وجود نماد | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | دریافت نام نماد بر اساس index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | افزودن/حذف نماد از Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | بررسی وضعیت همگام‌سازی با سرور | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (60 مقدار) | دریافت ویژگی‌های double (Bid، Ask، Point و غیره) | `SymbolInfoDoubleProperty` (60 مقدار) - انتخابگر ویژگی | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (37 مقدار) | دریافت ویژگی‌های integer (Digits، Spread و غیره) | `SymbolInfoIntegerProperty` (37 مقدار) - انتخابگر ویژگی | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (15 مقدار) | دریافت ویژگی‌های string (Description و غیره) | `SymbolInfoStringProperty` (15 مقدار) - انتخابگر ویژگی | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 مقدار) | دریافت الزامات مارجین برای انواع سفارش | `ENUM_ORDER_TYPE` (9 مقدار) - نوع سفارش | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | دریافت داده آخرین tick با timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (7 مقدار) | دریافت زمان‌های جلسه نرخ | `BMT5_ENUM_DAY_OF_WEEK` (7 مقدار) - روز هفته | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (7 مقدار) | دریافت زمان‌های جلسه معامله | `BMT5_ENUM_DAY_OF_WEEK` (7 مقدار) - روز هفته | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>کل: 14 ENUM | دریافت پارامترهای تفصیلی برای چندین نماد | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 مقدار) - حالت مرتب‌سازی | **13 ENUM در SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 متد)

### ۳/۶ متد از ENUM استفاده می‌کنند (50%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | شمارش موقعیت‌های باز | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>کل: 7 ENUM | دریافت همه سفارش‌ها و موقعیت‌های باز | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 مقدار) - حالت مرتب‌سازی | **6 ENUM:**<br>**در PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**در OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | دریافت فقط شماره‌های ticket (سبک) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>کل: 8 ENUM | دریافت سفارش‌های تاریخی با صفحه‌بندی | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 مقدار) - حالت مرتب‌سازی | **7 ENUM:**<br>**در OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**در DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>کل: 2 ENUM | دریافت موقعیت‌های تاریخی با P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 مقدار) - حالت مرتب‌سازی | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 مقدار) - نوع سفارش |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | دریافت مقدار و اندازه tick برای نمادها | - | - |

---

## 📚 4. Market Depth / DOM (3 متد)

### ۱/۳ متد از ENUM استفاده می‌کند (33%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | اشتراک در به‌روزرسانی‌های Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | لغو اشتراک از DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (4 مقدار) | دریافت عکس فوری عمق بازار فعلی | - | `BookType` (4 مقدار) - نوع سفارش در book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 متد)

### ۶/۶ متد از ENUM استفاده می‌کنند (100%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>کل: 2 ENUM (13 مقدار) | ارسال سفارش market یا پندینگ | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 مقدار) - نوع سفارش<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 مقدار) - طول عمر سفارش | - |
| **order_modify** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (4 مقدار) | اصلاح پارامترهای سفارش موجود | `TMT5_ENUM_ORDER_TYPE_TIME` (4 مقدار) - طول عمر سفارش | - |
| **order_close** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (3 مقدار) | بستن سفارش market یا پندینگ | - | `MRPC_ORDER_CLOSE_MODE` (3 مقدار): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>کل: 4 ENUM (23 مقدار) | اعتبارسنجی سفارش پیش از ارسال | **4 ENUM در MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 مقدار) - نوع اقدام معامله<br>`ENUM_ORDER_TYPE_TF` (9 مقدار) - نوع سفارش<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 مقدار) - سیاست filling سفارش<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 مقدار) - طول عمر سفارش | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 مقدار) | محاسبه مارجین موردنیاز | `ENUM_ORDER_TYPE_TF` (9 مقدار) - نوع سفارش | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>کل: 1 ENUM (9 مقدار) | محاسبه سود/زیان بالقوه | `ENUM_ORDER_TYPE_TF` (9 مقدار) - نوع سفارش | - |

---

## 📡 6. Streaming Methods (5 متد)

### ۳/۵ متد از ENUM استفاده می‌کنند (60%)

| متد | تعداد ENUM | توضیح | ENUMهای ورودی | ENUMهای خروجی |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | استریم داده tick (به‌روزرسانی‌های Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>کل: 11 ENUM (75 مقدار) | استریم رویدادهای معامله | - | **1 مستقیم + 10 در ساختارهای تودرتو:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 مقدار) - OnTradeData.type<br>2-11. **در ساختارهای تودرتوی event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>کل: 1 ENUM (2 مقدار) | استریم به‌روزرسانی‌های P&L موقعیت | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 مقدار) - نوع رویداد در فیلد OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>کل: 0 ENUM | استریم تغییرات ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>کل: 9 ENUM (107 مقدار) | استریم رویدادهای تراکنش معامله | - | **11 فیلد ENUM از 9 نوع یکتا:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 مقدار) - OnTradeTransactionData.type<br>2-6. **در MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 مقدار), SUB_ENUM_ORDER_TYPE (9 مقدار), SUB_ENUM_ORDER_STATE (10 مقدار), SUB_ENUM_DEAL_TYPE (18 مقدار), SUB_ENUM_ORDER_TYPE_TIME (4 مقدار)<br>7-10. **در MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 مقدار), SUB_ENUM_ORDER_TYPE (9 مقدار), SUB_ENUM_ORDER_TYPE_FILLING (4 مقدار), SUB_ENUM_ORDER_TYPE_TIME (4 مقدار)<br>11. **در MqlTradeResult:** MqlErrorTradeCode (42 مقدار) |

---

## نکات مهم

### دسترسی به ENUM در پایتون

پایتون از طریق ماژول‌های protobuf به ENUMها دسترسی پیدا می‌کند:

**درست:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# استفاده از ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**نادرست:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### موارد خاص

**1. AccountInfoInteger و SymbolInfoInteger:**

- برخی ویژگی‌ها مقادیری بازمی‌گردانند که **نماینده ENUMها هستند**، اما به‌صورت `int64` بازگردانده می‌شوند

- این‌ها **ENUMهای typed نیستند**، فقط عدد هستند!

**2. ReturnedCode:**

- فیلد ReturnedCode در عملیات معاملاتی **یک ENUM نیست**

- این یک کد بازگشتی عملیات ساده از نوع uint32 است

---

## همچنین ببینید

- [MT5Account — مرور کلی اصلی](../MT5Account/MT5Account.Master.Overview.md) — همه متدهای سطح‌پایین، گروه‌بندی‌شده (Account، Symbol، Positions & Orders، Market Depth، Trading، Streaming).
- [مرجع کدهای بازگشتی](RETURN_CODES_REFERENCE.md) — کدهای بازگشتی معامله (نه enumها).
- [واژه‌نامه → Enums](GLOSSARY.md) — چگونه enumها از ماژول‌های protobuf دسترسی پیدا می‌کنند.
