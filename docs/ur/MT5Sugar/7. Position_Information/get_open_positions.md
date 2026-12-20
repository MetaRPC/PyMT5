# تمام کھلی پوزیشنز حاصل کریں (`get_open_positions`)

> **Sugar میتھڈ:** تمام کھلی پوزیشنز کی فہرست واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_open_positions()`
* **واپسی:** پوزیشن آبجیکٹس کی فہرست
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_open_positions(self)
```

---

## 🔽 ان پٹ پیرامیٹرز

None

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `list[PositionInfo]` | List of all open positions (empty list if none) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ٹرمینل سے تمام کھلی پوزیشنز
- Python فہرست میں
- ہر پوزیشن میں مکمل معلومات (ticket، symbol، volume، profit وغیرہ)
- کوئی پوزیشن نہ ہو تو خالی فہرست

**اہم رویے:**

- اصل پوزیشن آبجیکٹس (خلاصہ نہیں)
- فہرست خالی ہو سکتی ہے
- ہر پوزیشن: ticket، symbol، type، volume، price_open، profit، sl، tp وغیرہ
- ڈیفالٹ sort mode (0)

---

## ⚡ اندرونی کام

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**کال چین:**

1. Sugar calls Service.get_opened_orders() with sort_mode=0
2. Service forwards to Account.opened_orders()
3. Account sends gRPC request to terminal
4. Terminal returns all open positions
5. Sugar converts to Python list from position_infos
6. فہرست واپس (خالی ہو سکتی ہے)

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## کب استعمال کریں

**`get_open_positions()` استعمال کریں جب:**

- تمام پوزیشنز پر لوپ
- پوزیشن کی تفصیل دیکھنا
- اپنی فلٹرز بنانا
- تمام فعال ٹریڈز پر نظر

**استعمال نہ کریں جب:**

- صرف گنتی (`count_open_positions()`)
- صرف موجودگی (`has_open_position()`)
- مخصوص پوزیشن (`get_position_by_ticket()`)

---

## 🔗 مثالیں

### مثال 1: تمام پوزیشنز کی فہرست

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # تمام پوزیشنز
    positions = await sugar.get_open_positions()

    if not positions:
        print("No open positions")
    else:
        print(f"Open positions: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### مثال 2: شماریات کا حساب

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # شماریات
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total positions: {len(positions)}")
        print(f"Total volume: {total_volume} lots")
        print(f"Total profit: ${total_profit:.2f}")
        print(f"Profitable: {profitable}, Losing: {losing}")
```

### مثال 3: منافع والی پوزیشنز بند کریں

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Closed #{pos.ticket} with ${pos.profit:.2f} profit")

    print(f"Closed {closed_count} profitable positions")
```

---

## عام غلطیاں

**غلطی 1: فہرست ہمیشہ بھرا ہوا فرض کرنا**
```python
# غلط: پوزیشن نہ ہو تو کرش
positions = await sugar.get_open_positions()
first_position = positions[0]  # خالی ہو تو IndexError
```

**حل:** ہمیشہ خالی فہرست چیک کریں
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("کوئی کھلی پوزیشن نہیں")
```

**غلطی 2: لوپ کے دوران تبدیلی**
```python
# غلط: iterate کرتے ہوئے فہرست بدلنا
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration کے دوران فہرست بدل سکتی ہے
```

**حل:** کاپی پر لوپ یا پہلے ٹکٹس جمع کریں
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**غلطی 3: پوزیشن type نہ سنبھالنا**
```python
# سب کو BUY سمجھنا
for pos in positions:
    # pos.type SELL بھی ہو سکتا ہے!
    pass
```

**حل:** type چیک کریں
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY پوزیشن: {pos.symbol}")
    else:  # SELL
        print(f"SELL پوزیشن: {pos.symbol}")
```

---

## ماہرانہ تجاویز

**ٹپ 1: متعدد معیار سے فلٹر**
```python
positions = await sugar.get_open_positions()

# بڑی منافع بخش EUR پوزیشنز
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Found {len(eur_profitable)} large profitable EUR positions")
```

**ٹپ 2: سمبل کے لحاظ سے گروپ**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# سمبل کے لحاظ سے گروپ
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**ٹپ 3: منافع کے لحاظ سے ترتیب**

```python
positions = await sugar.get_open_positions()

# منافع کے لحاظ سے (نزولی)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Best performers:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 مزید دیکھیں

- [get_position_by_ticket](get_position_by_ticket.md) — مخصوص پوزیشن
- [get_positions_by_symbol](get_positions_by_symbol.md) — سمبل فلٹر
- [count_open_positions](count_open_positions.md) — پوزیشن گنتی
- [has_open_position](has_open_position.md) — پوزیشن موجود ہیں یا نہیں
