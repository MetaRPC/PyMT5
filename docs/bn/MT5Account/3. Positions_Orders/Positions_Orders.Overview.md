# MT5Account - পজিশন ও অর্ডার - সংক্ষিপ্ত বিবরণ

> খোলা পজিশন, পেন্ডিং অর্ডার এবং ঐতিহাসিক ট্রেডিং ডেটা পরিচালনা করুন। Tick value query করুন এবং ট্রেডিং পারফরম্যান্স বিশ্লেষণ করুন।

## 📁 এই বিভাগে যা রয়েছে

* **[positions_total](./positions_total.md)** - খোলা পজিশনের **শুধু সংখ্যা** (lightweight check)।
* **[opened_orders](./opened_orders.md)** - সব পেন্ডিং অর্ডার ও খোলা পজিশনের **সম্পূর্ণ তথ্য**।
* **[opened_orders_tickets](./opened_orders_tickets.md)** - খোলা অর্ডার/পজিশনের **শুধু Ticket ID** (সম্পূর্ণ তথ্যের তুলনায় হালকা)।
* **[order_history](./order_history.md)** - pagination সহ নির্দিষ্ট সময়সীমার মধ্যে **ঐতিহাসিক অর্ডার ও ডিল**।
* **[positions_history](./positions_history.md)** - খোলার সময় অনুযায়ী ফিল্টার করা **অতীতে বন্ধ হওয়া পজিশন**।
* **[tick_value_with_size](./tick_value_with_size.md)** - একাধিক সিম্বলের **Tick value এবং Contract size** (P/L গণনার জন্য)।

---

## 📚 ধাপে ধাপে টিউটোরিয়াল

কোডের প্রতিটি লাইনের বিশ্লেষণসহ বিস্তারিত ব্যাখ্যা চান? এই গাইডগুলো দেখুন:

* **[positions_total - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 সহজ ভাষায়

* **positions_total** - কতটি পজিশন খোলা রয়েছে, তার **সংখ্যা** দ্রুত পান (বিস্তারিত তথ্য ছাড়া)।
* **opened_orders** - সব পেন্ডিং অর্ডার ও খোলা পজিশনের **সম্পূর্ণ snapshot** পান।
* **opened_orders_tickets** - **শুধু Ticket ID** পান (সম্পূর্ণ তথ্যের তুলনায় বেশি কার্যকর)।
* **order_history** - নির্দিষ্ট তারিখের সীমার মধ্যে **অতীতের অর্ডার/ডিল** পান।
* **positions_history** - লাভ/ক্ষতির ডেটাসহ **বন্ধ হওয়া পজিশন** পান।
* **tick_value_with_size** - প্রতি pip-এর লাভ গণনা করার জন্য **Tick value** পান।

> সাধারণ নিয়ম: **শুধু সংখ্যা** প্রয়োজন হলে - `positions_total()`; **Ticket ID** প্রয়োজন হলে - `opened_orders_tickets()`; **সম্পূর্ণ তথ্য** প্রয়োজন হলে - `opened_orders()`; **ইতিহাস** প্রয়োজন হলে - `order_history()` অথবা `positions_history()`।

---

## দ্রুত মেথড নির্বাচন

| আপনার যা প্রয়োজন | ব্যবহার করুন | যা ফেরত দেয় | প্রধান ইনপুট |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| খোলা পজিশনের সংখ্যা | `positions_total` | PositionsTotalData (সংখ্যা) | *(কোনোটিই নয়)* |
| খোলা অর্ডার/পজিশনের সম্পূর্ণ তথ্য | `opened_orders` | OpenedOrdersData (তালিকা) | Sort মোড (ঐচ্ছিক) |
| খোলা আইটেমের শুধু Ticket ID | `opened_orders_tickets` | Ticket ID-এর তালিকা | *(কোনোটিই নয়)* |
| নির্দিষ্ট সময়সীমার মধ্যে ঐতিহাসিক অর্ডার | `order_history` | OrdersHistoryData | from_dt, to_dt, sort মোড, page |
| অতীতে বন্ধ হওয়া পজিশন | `positions_history` | PositionsHistoryData | sort_type, খোলার সময়সীমা, page |
| Tick value এবং Contract size | `tick_value_with_size` | TickValueWithSizeData | সিম্বলের নামের তালিকা |

---

## ℹ️ পারস্পরিক সম্পর্ক ও সতর্কতা

* **positions_total** - কোনো পজিশন রয়েছে কি না পরীক্ষা করার দ্রুততম উপায় (শুধু সংখ্যা, বিস্তারিত তথ্য ছাড়া)।
* **opened_orders vs opened_orders_tickets** - যখন শুধু ID প্রয়োজন, তখন ছোট payload-এর জন্য Ticket-ভিত্তিক মেথডটি ব্যবহার করুন।
* **order_history vs positions_history** - order_history অর্ডার/ডিলের তথ্য পায়; positions_history বন্ধ হওয়া পজিশনের তথ্য পায়।
* **Pagination** - order_history এবং positions_history বড় dataset-এর জন্য pagination সাপোর্ট করে (page এবং size প্যারামিটার ব্যবহার করুন)।
* **সময়ের ফিল্টার** - order_history বন্ধ হওয়ার সময় ব্যবহার করে; positions_history খোলার সময় ব্যবহার করে।
* **Tick value** - প্রতি pip/tick-এর P/L গণনার জন্য প্রয়োজন; pip-এর পরিবর্তন এবং লটের আকার দিয়ে গুণ করুন।
* **Contract size** - সাধারণত প্রধান forex পেয়ারের জন্য 100,000 এবং ধাতুর জন্য 100 (সিম্বল অনুযায়ী পরিবর্তিত হয়)।

---

## 🟢 সংক্ষিপ্ত কোডের উদাহরণ

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# খোলা পজিশনের সংখ্যা পান
data = await account.positions_total()
print(f"খোলা পজিশন: {data.total_positions}")
```

```python
# সব খোলা অর্ডার ও পজিশন পান
data = await account.opened_orders()

print(f"পেন্ডিং অর্ডার: {len(data.opened_orders)}")
print(f"খোলা পজিশন: {len(data.position_infos)}")

# পজিশন প্রদর্শন করুন
for pos in data.position_infos:
    print(f"পজিশন #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# শুধু Ticket ID পান (lightweight)
data = await account.opened_orders_tickets()

print(f"অর্ডারের Ticket: {data.opened_orders_tickets}")
print(f"পজিশনের Ticket: {data.opened_position_tickets}")
```

```python
# গত 7 দিনের অর্ডারের ইতিহাস পান
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"মোট অর্ডার: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"ডিল: ${item.history_deal.profit:.2f}")
```

```python
# গত 30 দিনের বন্ধ হওয়া পজিশন পান
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"বন্ধ হওয়া পজিশন: {len(data.history_positions)}")
print(f"মোট লাভ: ${total_profit:+.2f}")
```

```python
# সিম্বলগুলোর Tick value পান
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"চুক্তির আকার={info.TradeContractSize:.0f}")
```

```python
# নতুন পজিশন খোলা যাবে কি না পরীক্ষা করুন (পজিশনের সীমা)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] পজিশনের সীমায় পৌঁছে গেছে!")
else:
    print(f"[OK] আরও {max_positions - data.total_positions}টি পজিশন খোলা যাবে")
```

```python
# মোট floating P/L গণনা করুন
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"মোট floating P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] অ্যাকাউন্ট drawdown-এ রয়েছে")
```

```python
# নতুন পজিশন পর্যবেক্ষণ করুন
async def monitor_positions(interval: float = 5.0):
    """পজিশনের পরিবর্তন পর্যবেক্ষণ করুন"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] নতুন পজিশন: #{ticket}")
        for ticket in closed:
            print(f"[-] বন্ধ হওয়া পজিশন: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# ট্রেডিং পারফরম্যান্স বিশ্লেষণ করুন
async def analyze_performance(days: int = 30):
    """গত N দিনের ট্রেডিং পারফরম্যান্স বিশ্লেষণ করুন"""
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

    print(f"\nপারফরম্যান্স (গত {days} দিন):")
    print(f"  মোট ট্রেড: {total}")
    print(f"  লাভজনক ট্রেড: {wins} ({win_rate:.1f}%)")
    print(f"  ক্ষতিগ্রস্ত ট্রেড: {losses}")
    print(f"  নিট লাভ: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# পজিশনের আকার নির্ধারণের জন্য প্রতি pip-এর লাভ গণনা করুন
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """ঝুঁকির ভিত্তিতে পজিশনের আকার গণনা করুন"""
    # Tick value পান
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 1 লট ধরে নেওয়া হচ্ছে
    profit_per_pip = info.TradeTickValue * 10  # প্রতি pip-এ 10টি tick

    # লটের আকার গণনা করুন
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"পজিশনের আকার নির্ধারণ {symbol}-এর জন্য:")
    print(f"  ঝুঁকি: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  লটের আকার: {lots:.2f}")

    return lots

# ব্যবহার:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 আরও দেখুন

* **অ্যাকাউন্টের তথ্য:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - অ্যাকাউন্টের ব্যালেন্স, equity, leverage পান
* **সিম্বলের তথ্য:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - সিম্বলের মূল্য ও প্যারামিটার পান
* **ট্রেডিং অপারেশন:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ট্রেড স্থাপন ও পরিচালনা করুন
