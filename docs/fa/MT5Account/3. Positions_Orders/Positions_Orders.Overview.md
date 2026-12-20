# MT5Account - موقعیت‌ها و سفارش‌ها - مرور کلی

> مدیریت موقعیت‌های باز، سفارش‌های معلق و داده‌های تاریخی معاملات. دریافت مقادیر tick و تحلیل عملکرد معاملاتی.

## 📁 چه چیزی اینجاست

* **[positions_total](./positions_total.md)** - **فقط تعداد** موقعیت‌های باز (بررسی سبک).
* **[opened_orders](./opened_orders.md)** - **جزئیات کامل** همه سفارش‌های معلق و موقعیت‌های باز.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **فقط شناسه‌های تیکت** سفارش‌ها/موقعیت‌های باز (سبک‌تر از جزئیات کامل).
* **[order_history](./order_history.md)** - **سفارش‌ها و معاملات تاریخی** در بازه زمانی با صفحه‌بندی.
* **[positions_history](./positions_history.md)** - **موقعیت‌های بسته‌شده تاریخی** فیلترشده بر اساس زمان باز شدن.
* **[tick_value_with_size](./tick_value_with_size.md)** - **مقادیر tick و اندازه‌های قرارداد** برای چندین نماد (برای محاسبه P/L).

---

## 📚 آموزش‌های گام‌به‌گام

توضیحات مفصل با تفکیک خط‌به‌خط کد می‌خواهید؟ این راهنماها را ببینید:

* **[positions_total - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 به زبان ساده

* **positions_total** - **تعداد** سریع اینکه چند موقعیت باز است (بدون جزئیات).
* **opened_orders** - دریافت **تصویر لحظه‌ای کامل** از همه سفارش‌های معلق و موقعیت‌های باز.
* **opened_orders_tickets** - دریافت **فقط شناسه‌های تیکت** (کارآمدتر از جزئیات کامل).
* **order_history** - دریافت **سفارش‌ها/معاملات گذشته** در یک بازه تاریخی.
* **positions_history** - دریافت **موقعیت‌های بسته‌شده** همراه با داده‌های سود/زیان.
* **tick_value_with_size** - دریافت **مقادیر tick** برای محاسبه سود به‌ازای هر pip.

> قاعده سرانگشتی: نیاز به **فقط تعداد** - `positions_total()`؛ نیاز به **شناسه‌های تیکت** - `opened_orders_tickets()`؛ نیاز به **جزئیات کامل** - `opened_orders()`؛ نیاز به **تاریخچه** - `order_history()` یا `positions_history()`.

---

## انتخاب سریع

| اگر نیاز دارید                                        | استفاده کنید              | بازمی‌گرداند               | ورودی‌های کلیدی                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| تعداد موقعیت‌های باز                                  | `positions_total`         | PositionsTotalData (تعداد) | *(هیچ)*                             |
| جزئیات کامل سفارش‌ها/موقعیت‌های باز                   | `opened_orders`           | OpenedOrdersData (لیست‌ها) | حالت مرتب‌سازی (اختیاری)             |
| فقط شناسه‌های تیکت موارد باز                          | `opened_orders_tickets`   | لیست‌های شناسه‌های تیکت     | *(هیچ)*                             |
| سفارش‌های تاریخی در بازه زمانی                        | `order_history`           | OrdersHistoryData          | from_dt، to_dt، حالت مرتب‌سازی، صفحه |
| موقعیت‌های بسته‌شده تاریخی                            | `positions_history`       | PositionsHistoryData       | sort_type، بازه زمان باز شدن، صفحه   |
| مقادیر tick و اندازه‌های قرارداد                      | `tick_value_with_size`    | TickValueWithSizeData      | لیست نام نمادها                      |

---

## ℹ️ ارجاعات متقابل و نکات مهم

* **positions_total** - سریع‌ترین راه برای بررسی وجود هر موقعیت (فقط تعداد، بدون جزئیات).
* **opened_orders در برابر opened_orders_tickets** - وقتی فقط به شناسه‌ها نیاز دارید، برای payload سبک‌تر از نسخه تیکت‌ها استفاده کنید.
* **order_history در برابر positions_history** - order_history سفارش‌ها/معاملات را می‌گیرد؛ positions_history موقعیت‌های بسته‌شده را می‌گیرد.
* **صفحه‌بندی** - order_history و positions_history برای مجموعه‌داده‌های بزرگ از صفحه‌بندی پشتیبانی می‌کنند (از پارامترهای page و size استفاده کنید).
* **فیلترهای زمانی** - order_history از زمان بسته شدن استفاده می‌کند؛ positions_history از زمان باز شدن استفاده می‌کند.
* **مقدار tick** - برای محاسبه P/L به‌ازای هر pip/tick لازم است؛ در حرکت pip و اندازه lot ضرب کنید.
* **اندازه قرارداد** - معمولاً 100,000 برای جفت‌ارزهای اصلی فارکس، 100 برای فلزات (بسته به نماد متفاوت است).

---

## 🟢 قطعه‌کدهای حداقلی

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# دریافت تعداد موقعیت‌های باز
data = await account.positions_total()
print(f"موقعیت‌های باز: {data.total_positions}")
```

```python
# دریافت همه سفارش‌ها و موقعیت‌های باز
data = await account.opened_orders()

print(f"سفارش‌های معلق: {len(data.opened_orders)}")
print(f"موقعیت‌های باز: {len(data.position_infos)}")

# نمایش موقعیت‌ها
for pos in data.position_infos:
    print(f"موقعیت #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# دریافت فقط شناسه‌های تیکت (سبک)
data = await account.opened_orders_tickets()

print(f"تیکت‌های سفارش: {data.opened_orders_tickets}")
print(f"تیکت‌های موقعیت: {data.opened_position_tickets}")
```

```python
# دریافت تاریخچه سفارش‌های 7 روز اخیر
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"کل سفارش‌ها: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"معامله: ${item.history_deal.profit:.2f}")
```

```python
# دریافت موقعیت‌های بسته‌شده 30 روز اخیر
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"موقعیت‌های بسته‌شده: {len(data.history_positions)}")
print(f"کل سود: ${total_profit:+.2f}")
```

```python
# دریافت مقادیر tick برای نمادها
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: مقدار Tick=${info.TradeTickValue:.2f}, "
          f"اندازه قرارداد={info.TradeContractSize:.0f}")
```

```python
# بررسی امکان باز کردن موقعیت جدید (محدودیت موقعیت)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] محدودیت موقعیت پر شده است!")
else:
    print(f"[OK] می‌توانید {max_positions - data.total_positions} موقعیت دیگر باز کنید")
```

```python
# محاسبه کل P/L شناور
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"کل P/L شناور: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] حساب در افت سرمایه است")
```

```python
# پایش موقعیت‌های جدید
async def monitor_positions(interval: float = 5.0):
    """پایش تغییرات موقعیت"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] موقعیت جدید: #{ticket}")
        for ticket in closed:
            print(f"[-] موقعیت بسته‌شده: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# تحلیل عملکرد معاملاتی
async def analyze_performance(days: int = 30):
    """تحلیل عملکرد معاملاتی برای N روز اخیر"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nعملکرد ({days} روز اخیر):")
    print(f"  کل معاملات: {total}")
    print(f"  بردها: {wins} ({win_rate:.1f}%)")
    print(f"  باخت‌ها: {losses}")
    print(f"  سود خالص: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# محاسبه سود به‌ازای هر pip برای تعیین اندازه موقعیت
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """محاسبه اندازه موقعیت بر اساس ریسک"""
    # دریافت مقدار tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"نماد {symbol} یافت نشد")

    info = data.symbol_tick_size_infos[0]

    # با فرض 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 tick به‌ازای هر pip

    # محاسبه اندازه lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"تعیین اندازه موقعیت برای {symbol}:")
    print(f"  ریسک: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  اندازه lot: {lots:.2f}")

    return lots

# استفاده:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 همچنین ببینید

* **اطلاعات حساب:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - دریافت موجودی حساب، Equity، اهرم
* **اطلاعات نماد:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - دریافت قیمت‌ها و پارامترهای نماد
* **عملیات معاملاتی:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ثبت و مدیریت معاملات
