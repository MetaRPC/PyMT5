# MT5Account — ماسٹر جائزہ

> ایک صفحہ پر **فوری سمت**: کیا کہاں ہے، درست API کیسے چنیں، اور اس دستاویز سیٹ میں ہر **جائزہ** اور **میتھڈ spec** کے لنک۔

---

## 🚦 یہاں سے شروع کریں — سیکشن کے جائزے

* **[1. Account Information — جائزہ](./1.%20Account_Information/Account_Information.Overview.md)**
  بیلنس، equity، margin، leverage؛ مکمل snapshot یا واحد پراپرٹی۔

* **[2. Symbol Information — جائزہ](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  کوٹس، سمبل پراپرٹیز، ٹریڈنگ قواعد، Market Watch کا انتظام۔

* **[3. Positions & Orders — جائزہ](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  کھلی پوزیشنز، pending آرڈرز، تاریخی ڈیلز، آرڈر ہسٹری۔

* **[4. Market Depth (DOM) — جائزہ](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II کوٹس، order book، market depth سبسکرپشن۔

* **[5. Trading Operations — جائزہ](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  آرڈر execution، پوزیشن مینجمنٹ، margin حساب، ٹریڈ validation۔

* **[6. Streaming Methods — جائزہ](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  حقیقی وقت کے streams: ticks، trades، profit اپڈیٹس، transaction log۔

---

## 🧭 API کیسے منتخب کریں

| اگر چاہیے… | جائیں… | عام میتھڈز |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| اکاؤنٹ snapshot | Account Information | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| کوٹس اور سمبل پراپرٹیز | Symbol Information | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| موجودہ پوزیشنز اور آرڈرز | Positions & Orders | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| تاریخی ٹریڈز | Positions & Orders | `order_history()`, `positions_history()` |
| P/L کے لیے tick ویلیوز | Positions & Orders | `tick_value_with_size()` |
| Level II / Order book | Market Depth (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| ٹریڈنگ آپریشنز | Trading Operations | `order_send()`, `order_modify()`, `order_close()` |
| ٹریڈ سے پہلے حساب | Trading Operations | `order_calc_margin()`, `order_check()` |
| حقیقی وقت کی اپڈیٹس | Streaming Methods | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 استعمال کا پیٹرن (Python async/await)

ہر میتھڈ async پیٹرن پر ہے؛ پسِ منظر میں gRPC:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Create MT5Account instance using create() - RECOMMENDED
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Connect to MT5 terminal
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Call async method - using account_summary() (RECOMMENDED)
        summary = await account.account_summary()
        print(f"Balance: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Always close connection
        await account.channel.close()

asyncio.run(main())

```

---

ہر میتھڈ ایک ہی ڈھانچے پر ہے:

* **Async/Await:** درخواست-جواب والے میتھڈز `async` ہیں — `await` سے کال کریں۔ Streaming میتھڈز async generator دیتے ہیں؛ انہیں `async for` سے پڑھیں (`await` نہیں)۔
* **خودکار دوبارہ کنکشن:** عام RPC calls `execute_with_reconnect` wrapper استعمال کرتے ہیں؛ streaming `execute_stream_with_reconnect`۔
* **Protobuf messages:** Request/Response پسِ منظر میں protobuf structures استعمال کرتے ہیں۔
* **Return codes:** ٹریڈنگ آپریشنز status codes لوٹاتے ہیں (10009 = کامیابی)۔
* **Streaming methods:** حقیقی وقت کے ڈیٹا streams کے لیے `async for` استعمال کریں۔

**Timestamps:** Unix timestamps (epoch سے سیکنڈ) یا `datetime` objects۔

**Streaming methods:** async generators لوٹاتے ہیں — اپڈیٹس کے لیے `async for` لوپ۔

---

# 📚 مکمل فہرست — تمام میتھڈ specs

---

## 📄 1. اکاؤنٹ کی معلومات

* **جائزہ:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### مکمل snapshot

* [account_summary.md](./1.%20Account_Information/account_summary.md) — ایک ساتھ تمام اکاؤنٹ معلومات (balance، equity، margin، وغیرہ)

### انفرادی پراپرٹیز

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) — ایک double ویلیو (balance، equity، margin، profit، وغیرہ)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) — ایک integer ویلیو (login، leverage، limit orders، وغیرہ)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) — ایک string ویلیو (name، server، currency، company)

---

## 📊 2. سمبل کی معلومات

* **جائزہ:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### سمبل مینجمنٹ

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) — دستیاب سمبلز کی گنتی
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) — پلیٹ فارم پر سمبل موجود ہے یا نہیں
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) — انڈیکس سے سمبل کا نام
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) — Market Watch میں سمبل شامل/ہٹائیں
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) — سمبل ڈیٹا sync ہے یا نہیں

### سمبل پراپرٹیز

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) — ایک double پراپرٹی (BID، ASK، POINT، وغیرہ)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) — ایک integer پراپرٹی (DIGITS، SPREAD، وغیرہ)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) — ایک string پراپرٹی (DESCRIPTION، CURRENCY_BASE، وغیرہ)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) — موجودہ tick (BID، ASK، volume، time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) — ایک ساتھ تمام سمبل پیرامیٹرز (تجویز کردہ)

### ٹریڈنگ کی شرائط

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) — سمبل اور آرڈر ٹائپ کے margin rates
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) — ہفتے کے دن کے quote session اوقات
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) — ہفتے کے دن کے trade session اوقات

---

## 📦 3. Positions & Orders

* **جائزہ:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### موجودہ پوزیشنز اور آرڈرز

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) — کھلی پوزیشنز کی گنتی (ہلکا)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) — تمام کھلے آرڈرز/پوزیشنز کی تفصیل
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) — صرف ticket IDs (ہلکا payload)

### تاریخی ڈیٹا

* [order_history.md](./3.%20Positions_Orders/order_history.md) — وقت کی حد میں تاریخی آرڈرز/ڈیلز
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) — بند پوزیشنز کی تاریخ

### حساب

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) — P/L کے لیے tick ویلیوز اور contract sizes

---

## 📈 4. Market Depth (DOM)

* **جائزہ:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II Quotes

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) — سمبل کے لیے Market Depth سبسکرائب
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) — موجودہ order book ڈیٹا
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) — Market Depth ان سبسکرائب

---

## 🛠 5. Trading Operations

* **جائزہ:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### آرڈر execution اور مینجمنٹ

* [order_send.md](./5.%20Trading_Operations/order_send.md) — مارکیٹ یا pending آرڈر
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) — SL/TP یا آرڈر پیرامیٹرز میں تبدیلی
* [order_close.md](./5.%20Trading_Operations/order_close.md) — پوزیشن بند (مکمل یا جزوی)

### ٹریڈ سے پہلے حساب

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) — ٹریڈ کے لیے درکار margin
* [order_check.md](./5.%20Trading_Operations/order_check.md) — execution سے پہلے درخواست کی validation

---

## 📡 6. Streaming Methods

* **جائزہ:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### حقیقی وقت کی قیمتیں

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) — سمبلز کے لیے live tick stream

### ٹریڈنگ ایونٹس

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) — پوزیشن/آرڈر تبدیلیاں (کھلنا، بند، modify)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) — تفصیلی transaction log (مکمل audit trail)

### پوزیشن مانیٹرنگ

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) — وقفے وقفے سے profit/loss اپڈیٹس
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) — وقفے وقفے سے ticket فہرست (ہلکا)

---

## 🎯 استعمال کے مطابق فوری رہنمائی

| میں چاہتا/چاہتی ہوں… | یہ میتھڈ |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **اکاؤنٹ کی معلومات** | |
| مکمل اکاؤنٹ snapshot | [account_summary](./1.%20Account_Information/account_summary.md) |
| اکاؤنٹ balance | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| اکاؤنٹ equity | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| اکاؤنٹ leverage | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| اکاؤنٹ currency | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **پوزیشنز اور آرڈرز** | |
| کھلی پوزیشنز کی گنتی | [positions_total](./3.%20Positions_Orders/positions_total.md) |
| تمام کھلے آرڈرز/پوزیشنز | [opened_orders](./3.%20Positions_Orders/opened_orders.md) |
| صرف ticket IDs | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md) |
| آرڈر ہسٹری | [order_history](./3.%20Positions_Orders/order_history.md) |
| بند پوزیشنز کی تاریخ | [positions_history](./3.%20Positions_Orders/positions_history.md) |
| P/L کے لیے tick ویلیوز | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md) |
| **MARKET DEPTH** | |
| Level II کوٹس سبسکرائب | [market_book_add](./4.%20Market_Depth/market_book_add.md) |
| order book ڈیٹا | [market_book_get](./4.%20Market_Depth/market_book_get.md) |
| Level II ان سبسکرائب | [market_book_release](./4.%20Market_Depth/market_book_release.md) |
| **ٹریڈنگ آپریشنز** | |
| مارکیٹ BUY پوزیشن | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0) |
| مارکیٹ SELL پوزیشن | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1) |
| BUY LIMIT آرڈر | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2) |
| SELL LIMIT آرڈر | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3) |
| BUY STOP آرڈر | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4) |
| SELL STOP آرڈر | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5) |
| پوزیشن کا SL/TP modify | [order_modify](./5.%20Trading_Operations/order_modify.md) |
| پوزیشن بند کریں | [order_close](./5.%20Trading_Operations/order_close.md) |
| ٹریڈ سے پہلے margin | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md) |
| execution سے پہلے validation | [order_check](./5.%20Trading_Operations/order_check.md) |
| **حقیقی وقت سبسکرپشنز** | |
| live قیمتیں stream | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md) |
| trade ایونٹس | [on_trade](./6.%20Streaming_Methods/on_trade.md) |
| profit تبدیلیاں | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md) |
| ticket تبدیلیاں | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| تفصیلی transaction log | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md) |

---

## 💡 کلیدی تصورات

### واپسی کوڈ (Trading Operations)

* **10009** = کامیابی / DONE
* **10004** = Requote
* **10006** = درخواست مسترد
* **10013** = غلط درخواست
* **10014** = غلط volume
* **10015** = غلط قیمت
* **10016** = غلط stops
* **10018** = مارکیٹ بند
* **10019** = رقم ناکافی
* **10031** = trade server سے کنکشن نہیں

ٹریڈنگ آپریشن کے نتائج میں ہمیشہ `returned_code` فیلڈ چیک کریں۔

---

## اہم نوٹس

* **واپسی کوڈ چیک کریں:** ہر ٹریڈنگ آپریشن status code لوٹاتا ہے (10009 = کامیابی)۔
* **پیرامیٹرز validate کریں:** `order_send()` سے پہلے `order_check()` استعمال کریں۔
* **Exceptions سنبھالیں:** نیٹ ورک/پروٹوکول غلطیاں ہو سکتی ہیں۔
* **Async context:** تمام میتھڈز async context میں کال کرنے چاہئیں۔
* **Stream cleanup:** streams کو `cancellation_event` سے مناسب طریقے سے منسوخ کریں۔
* **Timestamps:** ہر وقت UTC نہیں۔ `*_utc` فیلڈز (مثلاً `time_utc`, `time_msc_utc`) UTC ہیں؛ `time`/`time_msc` بروکر سرور کا time zone؛ trading-session اوقات session کے مطابق۔ ہر فیلڈ کی قسم دیکھیں۔
* **بروکر کی حدود:** ہر بروکر DOM، hedging، وغیرہ سب سپورٹ نہیں کرتا۔
* **خودکار دوبارہ کنکشن:** تمام میتھڈز میں دوبارہ کنکشن کی منطق ہے۔

---

"محفوظ ٹریڈ کریں، کوڈ صاف رکھیں، اور آپ کے async streams ہمیشہ رواں رہیں۔"