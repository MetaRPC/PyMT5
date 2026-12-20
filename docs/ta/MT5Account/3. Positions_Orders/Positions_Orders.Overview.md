# MT5Account - Position மற்றும் Order-கள் - மேலோட்டம்

> திறந்த வர்த்தக நிலைகள், நிலுவை ஆர்டர்கள், முந்தைய வர்த்தகங்கள் ஆகியவற்றின் விவரங்களைப் பெறலாம். வர்த்தகச் செயல்திறனைப் பகுப்பாய்வு செய்யவும் tick மதிப்புகளை அறியவும் இங்குள்ள செயல்முறைகளைப் பயன்படுத்தலாம்.

## 📁 இந்தப் பிரிவில் உள்ளவை

* **[positions_total](./positions_total.md)** - திறந்த வர்த்தக நிலைகளின் **எண்ணிக்கை மட்டும்**.
* **[opened_orders](./opened_orders.md)** - நிலுவை ஆர்டர்களின் **முழு விவரங்கள்** மற்றும் திறந்த வர்த்தக நிலைகள்.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **ticket ID-கள் மட்டும்** of opened orders/position-கள் (முழு விவரங்களைவிட குறைந்த payload).
* **[order_history](./order_history.md)** - கால வரம்புக்குள் உள்ள **பழைய order மற்றும் deal-கள்**, pagination உடன்.
* **[positions_history](./positions_history.md)** - திறந்த நேரத்தின் அடிப்படையில் வடிகட்டப்பட்ட **மூடப்பட்ட பழைய position-கள்**.
* **[tick_value_with_size](./tick_value_with_size.md)** - பல symbol-களுக்கான **tick மதிப்புகள் மற்றும் contract அளவுகள்** (P/L கணக்கீட்டுக்கு).

---

## 📚 படிப்படியான வழிகாட்டிகள்

ஒவ்வொரு code வரியும் விளக்கப்பட்டுள்ள வழிகாட்டிகள் கீழே உள்ளன.

* **[positions_total  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 எளிய விளக்கம்

* **positions_total** - திறந்திருக்கும் position-களின் **எண்ணிக்கை மட்டும்** விரைவாகத் தரும் (விவரங்கள் இல்லை).
* **opened_orders** - அனைத்து நிலுவை ஆர்டர்கள் மற்றும் திறந்த வர்த்தக நிலைகளின் முழு விவரங்களையும் வழங்கும்.
* **opened_orders_tickets** - **ticket ID-களை மட்டும்** தரும் (முழு விவரங்களைவிட சிக்கனமானது).
* **order_history** - குறிப்பிட்ட தேதிக் காலத்திலுள்ள **பழைய order/deal-களைப்** பெறுதல்.
* **positions_history** - profit/loss தரவுடன் மூடப்பட்ட positions-ஐப் பெறுகிறது.
* **tick_value_with_size** - ஒவ்வொரு pip-க்கான லாபத்தைக் கணக்கிட **tick மதிப்புகளை** தரும்.

> **எண்ணிக்கை** மட்டும் வேண்டுமெனில் `positions_total()`, **ticket எண்கள்** வேண்டுமெனில் `opened_orders_tickets()`, **முழு விவரங்கள்** வேண்டுமெனில் `opened_orders()` பயன்படுத்துங்கள். **வரலாற்றுத் தரவுக்கு** `order_history()` அல்லது `positions_history()` பயன்படுத்துங்கள்.

---

## விரைவான தேர்வு

| உங்களுக்குத் தேவை                                          | பயன்படுத்தவும்                       | RETURNs                    | முக்கிய உள்ளீடுகள்                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Count of open position-கள்                              | `positions_total`         | PositionsTotalData (count) | *(எதுவுமில்லை)*                            |
| Full details of open orders/position-கள்                | `opened_orders`           | OpenedOrdersData (lists)   | வரிசைப்படுத்தும் முறை (விருப்பம்)                |
| திறந்திருக்கும் உருப்படிகளின் ticket ID-கள் மட்டும்                      | `opened_orders_tickets`   | ticket ID பட்டியல்கள்        | *(எதுவுமில்லை)*                            |
| கால வரம்பிலுள்ள பழைய order-கள்                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sort mode, page     |
| மூடப்பட்ட பழைய position-கள்                          | `positions_history`       | PositionsHistoryData       | sort_type, திறந்த நேர வரம்பு, page    |
| tick மதிப்புகள் மற்றும் contract அளவுகள்                       | `tick_value_with_size`    | Tickமதிப்புWithSizeData      | symbol பெயர்களின் பட்டியல்                |

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **positions_total** - position உள்ளதா என்பதை விரைவாகச் சரிபார்க்கும் வழி (எண்ணிக்கை மட்டும்; விவரங்கள் இல்லை).
* **opened_orders vs opened_orders_tickets** - ID-கள் மட்டும் தேவைப்பட்டால் குறைந்த payload கொண்ட tickets பதிப்பைப் பயன்படுத்தவும்.
* **order_history vs positions_history** - order_history, order/deal-களைத் தரும்; positions_history, மூடப்பட்ட position-களைத் தரும்.
* **Pagination** - order_history மற்றும் positions_history பெரிய data தொகுப்புகளுக்கு pagination-ஐ ஆதரிக்கின்றன (`page`, `size` அளவுருக்களைப் பயன்படுத்தவும்).
* **Time filters** - order_history மூடும் நேரத்தைப் பயன்படுத்தும்; positions_history திறக்கும் நேரத்தைப் பயன்படுத்தும்.
* **Tick மதிப்பு** - ஒவ்வொரு pip/tick-க்கான P/L கணக்கிடத் தேவை; pip நகர்வு மற்றும் lot அளவால் பெருக்கவும்.
* **Contract அளவு** - முக்கிய Forex pair-களுக்கு பொதுவாக 100,000; உலோகங்களுக்கு 100 (symbol-ஐப் பொறுத்து மாறும்).

---

## 🟢 குறைந்தபட்ச code துணுக்குகள்

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Get count of open position-கள்
data = await account.positions_total()
print(f"திறந்த position-கள்: {data.total_positions}")
```

```python
# திறந்திருக்கும் அனைத்து order மற்றும் position-களையும் பெறுதல்
data = await account.opened_orders()

print(f"pending order-கள்: {len(data.opened_orders)}")
print(f"திறந்த position-கள்: {len(data.position_infos)}")

# position-களைக் காட்டவும்
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ticket ID-களை மட்டும் பெறுதல் (குறைந்த payload)
data = await account.opened_orders_tickets()

print(f"order ticket-கள்: {data.opened_orders_tickets}")
print(f"position ticket-கள்: {data.opened_position_tickets}")
```

```python
# கடந்த 7 நாட்களின் order வரலாற்றைப் பெறுதல்
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"மொத்த order-கள்: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"பரிவர்த்தனை: ${item.history_deal.profit:.2f}")
```

```python
# கடந்த 30 நாட்களில் மூடப்பட்ட position-களைப் பெறுதல்
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"மூடப்பட்ட position-கள்: {len(data.history_positions)}")
print(f"மொத்த லாபம்: ${total_profit:+.2f}")
```

```python
# symbol-களுக்கான tick மதிப்புகளைப் பெறுதல்
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: tick மதிப்பு=${info.TradeTickValue:.2f}, "
          f"Contract Size={info.TradeContractSize:.0f}")
```

```python
# புதிய position திறக்கலாமா எனச் சரிபார்த்தல் (position வரம்பு)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[எச்சரிக்கை] position வரம்பை எட்டிவிட்டது!")
else:
    print(f"[OK] திறக்கலாம் {max_positions - data.total_positions} மேலும் position-கள்")
```

```python
# மொத்த floating P/L-ஐக் கணக்கிடுதல்
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"மொத்த floating P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[எச்சரிக்கை] account drawdown-இல் உள்ளது")
```

```python
# புதிய position-களைக் கண்காணித்தல்
async def monitor_positions(interval: float = 5.0):
    """position மாற்றங்களைக் கண்காணித்தல்"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] புதிய position: #{ticket}")
        for ticket in closed:
            print(f"[-] மூடப்பட்ட position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# trading செயல்திறனைப் பகுப்பாய்வு செய்தல்
async def analyze_performance(days: int = 30):
    """trading செயல்திறனைப் பகுப்பாய்வு செய்தல் for last N days"""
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

    print(f"\nசெயல்திறன் (last {days} days):")
    print(f"  மொத்த trade-கள்: {total}")
    print(f"  வெற்றிகள்: {wins} ({win_rate:.1f}%)")
    print(f"  நஷ்டங்கள்: {losses}")
    print(f"  நிகர லாபம்: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# position அளவை நிர்ணயிக்க pip-க்கான லாபத்தைக் கணக்கிடுதல்
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """risk அடிப்படையில் position அளவைக் கணக்கிடுதல்"""
    # tick மதிப்பைப் பெறுதல்
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 1 lot எனக் கொண்டு
    profit_per_pip = info.TradeTickValue * 10  # ஒரு pip-க்கு 10 ticks

    # lot அளவைக் கணக்கிடுதல்
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol}-க்கான position அளவு:")
    print(f"  Risk: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot அளவு: {lots:.2f}")

    return lots

# பயன்பாடு:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 மேலும் பார்க்க

* **அக்கவுண்ட் தகவல்:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - account balance, equity, leverage ஆகியவற்றைப் பெறுதல்
* **symbol Information:** [symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - symbol விலைகள் மற்றும் parameter-களைப் பெறுதல்
* **வர்த்தகச் செயல்பாடுகள்:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trade-களை இடவும் நிர்வகிக்கவும்
