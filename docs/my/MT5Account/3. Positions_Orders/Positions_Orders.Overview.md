# MT5Account - position နဲ့ order - အကျဉ်းချုပ်

> ဖွင့်ထားတဲ့ position၊ စောင့်နေတဲ့ order၊ အရောင်းအဝယ် မှတ်တမ်း ကို စီမံတယ်။ tick တန်ဖိုး မေးပြီး အရောင်းအဝယ် ရလဒ် ကို သုံးသပ်တယ်။

## 📁 ဒီမှာ ဘာရှိလဲ

* **[positions_total](./positions_total.md)** - ဖွင့်ထားတဲ့ position **အရေအတွက် ပဲ** (ပေါ့တဲ့ စစ်ချက်)။
* **[opened_orders](./opened_orders.md)** - စောင့်နေတဲ့ order နဲ့ ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ **အသေးစိတ် အပြည့်**။
* **[opened_orders_tickets](./opened_orders_tickets.md)** - ဖွင့်ထားတဲ့ order/position ရဲ့ **ticket ID ပဲ** (အသေးစိတ် အပြည့် ထက် ပေါ့တယ်)။
* **[order_history](./order_history.md)** - အချိန် အပိုင်းအခြား ထဲ က **မှတ်တမ်း order နဲ့ deal**၊ စာမျက်နှာ ခွဲ လို့ရတယ်။
* **[positions_history](./positions_history.md)** - ဖွင့်ချိန် နဲ့ စစ်ထားတဲ့ **ပိတ်ပြီးသား position မှတ်တမ်း**။
* **[tick_value_with_size](./tick_value_with_size.md)** - symbol အများအပြား ရဲ့ **tick တန်ဖိုး နဲ့ contract အရွယ်** (အမြတ်/အရှုံး တွက်ဖို့)။

---

## 📚 အဆင့်လိုက် သင်ခန်းစာ

ကုဒ် ကို တစ်ကြောင်းချင်း ရှင်းထားတဲ့ အသေးစိတ် လိုရင် ဒီ လမ်းညွှန် တွေ ကို ကြည့်ပါ:

* **[positions_total - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 ရိုးရိုး ရှင်းပြချက်

* **positions_total** - ဖွင့်ထားတဲ့ position ဘယ်နှစ်ခု လဲ အမြန် **အရေအတွက်** (အသေးစိတ် မပါ)။
* **opened_orders** - စောင့်နေတဲ့ order နဲ့ ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ **လက်ရှိ အခြေအနေ အပြည့်** ယူတယ်။
* **opened_orders_tickets** - **ticket ID ပဲ** ယူတယ် (အသေးစိတ် အပြည့် ထက် ပို ထိရောက်)။
* **order_history** - ရက်စွဲ အပိုင်းအခြား ထဲ က **အရင် order/deal** ယူတယ်။
* **positions_history** - အမြတ်/အရှုံး ပါတဲ့ **ပိတ်ပြီးသား position** ယူတယ်။
* **tick_value_with_size** - pip တစ်ခု ချင်း အမြတ် တွက်ဖို့ **tick တန်ဖိုး** ယူတယ်။

> မှတ်ထားရန်: **အရေအတွက် ပဲ** လိုရင် `positions_total()`၊ **ticket ID** လိုရင် `opened_orders_tickets()`၊ **အသေးစိတ် အပြည့်** လိုရင် `opened_orders()`၊ **မှတ်တမ်း** လိုရင် `order_history()` သို့မဟုတ် `positions_history()`။

---

## အမြန် ရွေး

| လိုချင်တာ | သုံးရန် | ပြန်လာတာ | အဓိက ထည့်သွင်းချက် |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| ဖွင့်ထားတဲ့ position အရေအတွက် | `positions_total` | PositionsTotalData (အရေအတွက်) | *(မရှိ)* |
| ဖွင့်ထားတဲ့ order/position အသေးစိတ် အပြည့် | `opened_orders` | OpenedOrdersData (စာရင်း) | စီပုံ (ထည့်စရာ မလို) |
| ဖွင့်ထားတဲ့ အရာ ရဲ့ ticket ID ပဲ | `opened_orders_tickets` | ticket ID စာရင်း | *(မရှိ)* |
| အချိန် အပိုင်းအခြား ထဲ က မှတ်တမ်း order | `order_history` | OrdersHistoryData | from_dt, to_dt, စီပုံ, စာမျက်နှာ |
| ပိတ်ပြီးသား position မှတ်တမ်း | `positions_history` | PositionsHistoryData | sort_type, ဖွင့်ချိန် အပိုင်းအခြား, စာမျက်နှာ |
| tick တန်ဖိုး နဲ့ contract အရွယ် | `tick_value_with_size` | TickValueWithSizeData | symbol အမည် စာရင်း |

---

## ℹ️ ဆက်စပ် အချက် နဲ့ သတိထားရန်

* **positions_total** - position ရှိမရှိ အမြန်ဆုံး စစ်နည်း (အရေအတွက် ပဲ၊ အသေးစိတ် မပါ)။
* **opened_orders နဲ့ opened_orders_tickets** - ID ပဲ လိုရင် ပို့တဲ့ ဒေတာ ပေါ့အောင် ticket ဗားရှင်း သုံးပါ။
* **order_history နဲ့ positions_history** - order_history က order/deal ယူတယ်၊ positions_history က ပိတ်ပြီးသား position ယူတယ်။
* **စာမျက်နှာ ခွဲ** - ဒေတာ များရင် order_history နဲ့ positions_history က စာမျက်နှာ ခွဲ လို့ရတယ် (page နဲ့ size ပါရာမီတာ သုံးပါ)။
* **အချိန် စစ်ချက်** - order_history က ပိတ်ချိန် သုံးတယ်၊ positions_history က ဖွင့်ချိန် သုံးတယ်။
* **tick တန်ဖိုး** - pip/tick တစ်ခု ချင်း အမြတ်/အရှုံး တွက်ဖို့ လိုတယ်။ pip ရွေ့လျားမှု နဲ့ lot အရွယ် နဲ့ မြှောက်ပါ။
* **contract အရွယ်** - အဓိက forex စုံ အတွက် များသောအားဖြင့် 100,000၊ သတ္တု အတွက် 100 (symbol အလိုက် ကွဲတယ်)။

---

## 🟢 အတိုဆုံး ကုဒ်

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ဖွင့်ထားတဲ့ position အရေအတွက် ယူ
data = await account.positions_total()
print(f"ဖွင့်ထားတဲ့ position: {data.total_positions}")
```

```python
# ဖွင့်ထားတဲ့ order နဲ့ position အားလုံး ယူ
data = await account.opened_orders()

print(f"pending order: {len(data.opened_orders)}")
print(f"ဖွင့်ထားတဲ့ position: {len(data.position_infos)}")

# position တွေ ပြ
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ticket ID ပဲ ယူ (ပေါ့တယ်)
data = await account.opened_orders_tickets()

print(f"order ticket: {data.opened_orders_tickets}")
print(f"position ticket: {data.opened_position_tickets}")
```

```python
# လွန်ခဲ့တဲ့ ၇ ရက် order မှတ်တမ်း ယူ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"order စုစုပေါင်း: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"deal: ${item.history_deal.profit:.2f}")
```

```python
# လွန်ခဲ့တဲ့ ရက် 30 က ပိတ်ပြီးသား position ယူ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"ပိတ်ပြီးသား position: {len(data.history_positions)}")
print(f"အမြတ် စုစုပေါင်း: ${total_profit:+.2f}")
```

```python
# symbol တွေ ရဲ့ tick တန်ဖိုး ယူ
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: tick တန်ဖိုး=${info.TradeTickValue:.2f}, "
          f"contract အရွယ်={info.TradeContractSize:.0f}")
```

```python
# position အသစ် ဖွင့်လို့ ရသေးလား စစ် (position ကန့်သတ်)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] position ကန့်သတ်ချက် ရောက်ပြီး!")
else:
    print(f"[OK] ထပ်ဖွင့်လို့ရသေးတယ် {max_positions - data.total_positions} position")
```

```python
# floating အမြတ်/အရှုံး စုစုပေါင်း တွက်
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"ရေပေါ် အမြတ်/အရှုံး စုစုပေါင်း: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] အကောင့် drawdown ဖြစ်နေတယ်")
```

```python
# position အသစ် ကို စောင့်ကြည့်
async def monitor_positions(interval: float = 5.0):
    """position ပြောင်းလဲမှု ကို စောင့်ကြည့်တယ်။"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] position အသစ်: #{ticket}")
        for ticket in closed:
            print(f"[-] ပိတ်ပြီးသား position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# အရောင်းအဝယ် စွမ်းဆောင်ရည် သုံးသပ်
async def analyze_performance(days: int = 30):
    """နောက်ဆုံး N ရက် အရောင်းအဝယ် ရလဒ် ကို သုံးသပ်တယ်။"""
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

    print(f"\nရလဒ် (နောက်ဆုံး {days} ရက်):")
    print(f"  အရောင်းအဝယ် စုစုပေါင်း: {total}")
    print(f"  အနိုင်: {wins} ({win_rate:.1f}%)")
    print(f"  အရှုံး: {losses}")
    print(f"  အသားတင် အမြတ်: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# position အရွယ် တွက်ဖို့ pip တစ်ခု ချင်း အမြတ် တွက်
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """risk အလိုက် position အရွယ် တွက်တယ်။"""
    # tick တန်ဖိုး ယူ
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"symbol {symbol} မတွေ့ဘူး")

    info = data.symbol_tick_size_infos[0]

    # 1 lot လို့ ယူဆ
    profit_per_pip = info.TradeTickValue * 10  # pip တစ်ခု မှာ tick 10

    # lot အရွယ် တွက်
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"position အရွယ် {symbol}:")
    print(f"  risk: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  lot အရွယ်: {lots:.2f}")

    return lots

# သုံးပုံ:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* **အကောင့် အချက်အလက်:** [Account_Information.Overview](../1.%20Account_Information/Account_Information.Overview.md) - အကောင့် balance၊ equity၊ leverage ယူခြင်း
* **symbol အချက်အလက်:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) - symbol ဈေး နဲ့ ပါရာမီတာ ယူခြင်း
* **အရောင်းအဝယ်:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) - order တင်ပြီး အရောင်းအဝယ် စီမံခြင်း
