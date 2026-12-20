# MT5Account - مرور کلی اصلی

> یک صفحه برای **جهت‌یابی سریع**: چه چیزی کجاست، چطور API درست را انتخاب کنید، و پیوندهای پرش به هر **مرور کلی** و **مشخصات متد** در این مجموعه مستندات.

---

## 🚦 از اینجا شروع کنید - مرورهای کلی بخش‌ها

* **[1. Account Information - مرور کلی](./1.%20Account_Information/Account_Information.Overview.md)**
  موجودی/Equity/مارجین/اهرم حساب، عکس کامل یا تک‌تک ویژگی‌ها.

* **[2. Symbol Information - مرور کلی](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  نرخ‌ها، ویژگی‌های نماد، قوانین معاملاتی، مدیریت Market Watch.

* **[3. Positions & Orders - مرور کلی](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  موقعیت‌های باز، سفارش‌های معلق، معاملات تاریخی، تاریخچه سفارش‌ها.

* **[4. Market Depth (DOM) - مرور کلی](./4.%20Market_Depth/Market_Depth.Overview.md)**
  نرخ‌های Level II، داده‌های دفتر سفارش، اشتراک عمق بازار.

* **[5. Trading Operations - مرور کلی](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  اجرای سفارش، مدیریت موقعیت، محاسبات مارجین، اعتبارسنجی معامله.

* **[6. Streaming Methods - مرور کلی](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  استریم‌های بلادرنگ: tickها، معاملات، به‌روزرسانی سود، گزارش تراکنش.

---

## 🧭 چطور یک API انتخاب کنیم

| اگر به این نیاز دارید...          | بروید به...                   | متدهای معمول                                                                 |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| عکس لحظه‌ای حساب                 | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| نرخ‌ها و ویژگی‌های نماد          | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| موقعیت‌ها و سفارش‌های جاری        | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| معاملات تاریخی                   | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| مقادیر tick برای محاسبه P/L      | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / دفتر سفارش            | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| عملیات معاملاتی                  | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| محاسبات پیش از معامله            | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| به‌روزرسانی‌های بلادرنگ          | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  الگوی استفاده (Python async/await)

هر متد از الگوی async با gRPC در پشت‌صحنه پیروی می‌کند:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ساخت نمونه MT5Account با create() - توصیه‌شده
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # اتصال به ترمینال MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # فراخوانی متد async - با استفاده از account_summary() (توصیه‌شده)
        summary = await account.account_summary()
        print(f"موجودی: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # همیشه اتصال را ببندید
        await account.channel.close()

asyncio.run(main())
```

---

هر متد از همان شکل پیروی می‌کند:

* **Async/Await:** متدهای درخواست-پاسخ `async` هستند - آن‌ها را با `await` فراخوانی کنید. متدهای استریم مولدهای async بازمی‌گردانند و با `async for` مصرف می‌شوند (نه `await`)
* **اتصال مجدد خودکار:** فراخوانی‌های معمول RPC از رپر `execute_with_reconnect` استفاده می‌کنند؛ متدهای استریم از `execute_stream_with_reconnect` استفاده می‌کنند
* **پیام‌های Protobuf:** درخواست/پاسخ در پشت‌صحنه از ساختارهای protobuf استفاده می‌کنند
* **کدهای بازگشت:** عملیات معاملاتی کدهای وضعیت بازمی‌گردانند (10009 = موفقیت)
* **متدهای استریم:** برای مصرف استریم‌های داده بلادرنگ از `async for` استفاده کنید

**مُهرهای زمانی:** مُهرهای زمانی Unix (ثانیه از epoch) یا اشیاء `datetime`.

**متدهای استریم:** مولدهای async بازمی‌گردانند - برای دریافت به‌روزرسانی‌ها از حلقه `async for` استفاده کنید.

---

# 📚 فهرست کامل - همه مشخصات متدها

---

## 📄 1. Account Information

* **مرور کلی:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### عکس کامل

* [account_summary.md](./1.%20Account_Information/account_summary.md) - همه اطلاعات حساب به‌صورت یکجا (موجودی، Equity، مارجین و غیره)

### تک‌تک ویژگی‌ها

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - یک مقدار double تکی (موجودی، Equity، مارجین، سود و غیره)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - یک مقدار integer تکی (login، اهرم، محدودیت سفارش‌ها و غیره)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - یک مقدار string تکی (نام، سرور، ارز، شرکت)

---

## 📊 2. Symbol Information

* **مرور کلی:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### مدیریت نماد

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - تعداد نمادهای موجود
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - بررسی وجود نماد روی پلتفرم
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - دریافت نام نماد بر اساس موقعیت اندیس
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - افزودن/حذف نماد از Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - بررسی همگام بودن داده‌های نماد

### ویژگی‌های نماد

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - یک ویژگی double تکی (BID، ASK، POINT و غیره)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - یک ویژگی integer تکی (DIGITS، SPREAD و غیره)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - یک ویژگی string تکی (DESCRIPTION، CURRENCY_BASE و غیره)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - داده tick جاری (BID، ASK، حجم، زمان)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - همه پارامترهای نماد به‌صورت یکجا (توصیه‌شده)

### شرایط معاملاتی

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - نرخ‌های مارجین برای نماد و نوع سفارش
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - زمان‌های جلسه نرخ‌دهی برای روز هفته
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - زمان‌های جلسه معاملاتی برای روز هفته

---

## 📦 3. Positions & Orders

* **مرور کلی:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### موقعیت‌ها و سفارش‌های جاری

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - تعداد موقعیت‌های باز (سبک)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - جزئیات کامل همه سفارش‌ها/موقعیت‌های باز
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - فقط شناسه‌های تیکت (payload سبک‌تر)

### داده‌های تاریخی

* [order_history.md](./3.%20Positions_Orders/order_history.md) - سفارش‌ها/معاملات تاریخی در یک بازه زمانی
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - موقعیت‌های بسته‌شده تاریخی

### محاسبات

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - مقادیر tick و اندازه‌های قرارداد برای محاسبه P/L

---

## 📈 4. Market Depth (DOM)

* **مرور کلی:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### نرخ‌های Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - اشتراک در عمق بازار برای یک نماد
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - دریافت داده جاری دفتر سفارش
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - لغو اشتراک از عمق بازار

---

## 🛠 5. Trading Operations

* **مرور کلی:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### اجرا و مدیریت سفارش

* [order_send.md](./5.%20Trading_Operations/order_send.md) - ثبت سفارش‌های MARKET یا معلق
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - تغییر SL/TP یا پارامترهای سفارش
* [order_close.md](./5.%20Trading_Operations/order_close.md) - بستن موقعیت‌ها (کامل یا جزئی)

### محاسبات پیش از معامله

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - محاسبه مارجین لازم برای معامله
* [order_check.md](./5.%20Trading_Operations/order_check.md) - اعتبارسنجی درخواست معامله پیش از اجرا

---

## 📡 6. Streaming Methods

* **مرور کلی:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### به‌روزرسانی‌های بلادرنگ قیمت

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - استریم بلادرنگ tick برای نمادها

### رویدادهای معاملاتی

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - تغییرات موقعیت/سفارش (باز، بسته، تغییریافته)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - گزارش تراکنش دقیق (ردپای حسابرسی کامل)

### پایش موقعیت

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - به‌روزرسانی‌های دوره‌ای سود/زیان
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - فهرست‌های دوره‌ای تیکت (سبک)

---

## 🎯 ناوبری سریع بر اساس کاربرد

| می‌خواهم...                           | از این متد استفاده کنید                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| عکس کامل حساب را بگیرم                | [account_summary](./1.%20Account_Information/account_summary.md)             |
| موجودی حساب را بگیرم                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Equity حساب را بگیرم                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| اهرم حساب را بگیرم                    | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| ارز حساب را بگیرم                     | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| تعداد موقعیت‌های باز را بگیرم          | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| همه سفارش‌ها/موقعیت‌های باز را بگیرم   | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| فقط شناسه‌های تیکت را بگیرم            | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| تاریخچه سفارش‌ها را بگیرم              | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| تاریخچه موقعیت‌های بسته را بگیرم       | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| مقادیر tick برای محاسبه P/L را بگیرم  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| در نرخ‌های Level II مشترک شوم          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| داده دفتر سفارش را بگیرم              | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| از Level II لغو اشتراک کنم            | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| موقعیت BUY از نوع MARKET باز کنم       | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| موقعیت SELL از نوع MARKET باز کنم      | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| سفارش BUY LIMIT ثبت کنم               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| سفارش SELL LIMIT ثبت کنم              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| سفارش BUY STOP ثبت کنم                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| سفارش SELL STOP ثبت کنم               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| SL/TP یک موقعیت را تغییر دهم          | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| یک موقعیت را ببندم                    | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| مارجین را پیش از معامله محاسبه کنم    | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| معامله را پیش از اجرا اعتبارسنجی کنم  | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| قیمت‌های زنده را استریم کنم           | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| رویدادهای معامله را پایش کنم          | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| تغییرات سود را دنبال کنم             | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| تغییرات تیکت را پایش کنم             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| گزارش تراکنش دقیق                     | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 مفاهیم کلیدی

### کدهای بازگشت (عملیات معاملاتی)

* **10009** = موفقیت / DONE
* **10004** = Requote
* **10006** = درخواست رد شد
* **10013** = درخواست نامعتبر
* **10014** = حجم نامعتبر
* **10015** = قیمت نامعتبر
* **10016** = حد توقف‌های نامعتبر
* **10018** = بازار بسته است
* **10019** = پول کافی نیست
* **10031** = اتصالی با سرور معاملاتی وجود ندارد

همیشه فیلد `returned_code` را در نتایج عملیات معاملاتی بررسی کنید.

---

## نکات مهم

* **کدهای بازگشت را بررسی کنید:** هر عملیات معاملاتی یک کد وضعیت بازمی‌گرداند (10009 = موفقیت)
* **پارامترها را اعتبارسنجی کنید:** پیش از `order_send()` از `order_check()` استفاده کنید
* **استثناها را مدیریت کنید:** error‌های شبکه/پروتکل ممکن است رخ دهند
* **بافت async:** همه متدها باید در یک بافت async فراخوانی شوند
* **پاکسازی استریم:** استریم‌ها را به‌درستی با استفاده از `cancellation_event` لغو کنید
* **مُهرهای زمانی:** همه زمان‌ها UTC نیستند. فیلدهای `*_utc` (مثلاً `time_utc`، `time_msc_utc`) UTC هستند؛ `time`/`time_msc` از منطقه زمانی سرور کارگزار استفاده می‌کنند، و زمان‌های جلسه معاملاتی به‌ازای هر جلسه هستند. نوع هر فیلد را بررسی کنید.
* **محدودیت‌های کارگزار:** همه کارگزارها از همه قابلیت‌ها پشتیبانی نمی‌کنند (DOM، hedging و غیره)
* **اتصال مجدد خودکار:** همه متدها منطق اتصال مجدد توکار دارند

---

"امن معامله کنید، تمیز کد بزنید، و باشد که استریم‌های async شما همیشه روان جاری باشند."
