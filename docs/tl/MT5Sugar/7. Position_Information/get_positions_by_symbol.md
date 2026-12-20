# Kunin ang Posisyon ayon sa Simbolo (`get_positions_by_symbol`)

> **Metodong Sugar:** Kumukuha ng lahat ng bukas na posisyon para sa isang simbolo.

**Impormasyon ng API:**

* **Metode:** `sugar.get_positions_by_symbol(symbol)`
* **Ibinabalik:** Listahan ng mga posisyon para sa simbolo (maaaring walang laman)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal. "EURUSD") |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `list[PositionInfo]` | Listahan ng mga posisyon para sa simbolo (walang laman na list kung wala) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Nagfi-filter ng lahat ng bukas na posisyon ayon sa simbolo
- Nagbabalik ng listahan ng tumutugmang posisyon
- Nagbabalik ng walang laman na list kung walang tumutugma
- Case-sensitive ang pagtutugma ng simbolo

**Mahahalagang asal:**

- List ang ibinabalik (puwedeng walang laman)
- Kailangan eksaktong tumugma ang simbolo
- Kasama ang BUY at SELL na posisyon
- Puwedeng maraming posisyon sa iisang simbolo

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_positions_by_symbol()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ nagbabalik ng filtered list
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Sugar filters position_infos by symbol
3. Nagbabalik ng listahan ng tumutugmang posisyon
4. Nagbabalik ng walang laman na list kung walang tumutugma

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `get_positions_by_symbol()` kapag:**

- Pamamahala sa posisyon ng isang simbolo
- Kinakalkula ang exposure sa simbolo
- Isasara ang lahat ng posisyon sa simbolo
- Strategy na nakatuon sa simbolo

**Huwag gamitin kapag:**

- Kailangan ang lahat ng posisyon (gamitin ang `get_open_positions()`)
- Bilang lang (gamitin ang `count_open_positions(symbol)`)
- Suriin lang kung mayroon (gamitin ang `has_open_position(symbol)`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Kunin ang Posisyon sa EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all EURUSD positions
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("No EURUSD positions")
    else:
        print(f"EURUSD positions: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Halimbawa 2: Isara ang Lahat ng Posisyon sa Simbolo

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Get all GBPUSD positions
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Closing {len(positions)} {symbol} positions...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Closed #{pos.ticket}")

    print(f"Closed {closed}/{len(positions)} positions")
```

### Halimbawa 3: Pagsusuri ng Exposure sa Simbolo

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calculate net exposure
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calculate P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Case sensitivity**
```python
# ERROR: Mahalaga ang laki ng titik (case) ng simbolo
positions = await sugar.get_positions_by_symbol("eurusd")
# Nagbabalik ng [] kung ang mga posisyon ay "EURUSD"
```

**Solusyon:** Gamitin ang uppercase na pangalan ng simbolo
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Karaniwang Mali 2: Assuming list is never empty**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**Solusyon:** Suriin kung walang laman ang list
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("No EURUSD positions")
```

**Karaniwang Mali 3: Modifying while iterating**
```python
# ERROR: Closing positions while iterating
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List won't update during iteration
```

**Solusyon:** Collect tickets first
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Mga Tip

**Tip 1: Kalkulahin ang net na posisyon**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calculate net exposure (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**Tip 2: Hanapin ang pinakamalaking posisyon**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Largest position: #{largest.ticket} ({largest.volume} lots)")
```

**Tip 3: Suriin ang lahat ng simbolo nang sabay**
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # Group by symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Tingnan Din

- [get_open_positions](get_open_positions.md) — kunin ang lahat ng posisyon
- [get_position_by_ticket](get_position_by_ticket.md) — kunin ang partikular na posisyon
- [count_open_positions](count_open_positions.md) — bilang ayon sa simbolo
- [get_profit_by_symbol](get_profit_by_symbol.md) — kita ayon sa simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — isara ang lahat para sa simbolo
