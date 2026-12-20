# Kunin ang Lahat ng Bukas na Posisyon (`get_open_positions`)

> **Metodong Sugar:** Kumukuha ng listahan ng lahat ng bukas na posisyon kasama ang detalye.

**Impormasyon ng API:**

* **Metode:** `sugar.get_open_positions()`
* **Ibinabalik:** Listahan ng mga object ng posisyon
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_open_positions(self)
```

---

## 🔽 Mga Parameter

Wala

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `list[PositionInfo]` | Lahat ng bukas na posisyon (walang laman na list kung wala) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang lahat ng kasalukuyang bukas na posisyon mula sa terminal
- Ibinabalik bilang Python list
- Bawat posisyon ay may buong impormasyon (ticket, symbol, volume, profit, atbp.)
- Walang laman na list kung walang bukas na posisyon

**Mahahalagang asal:**

- Mga tunay na object ng posisyon (hindi summary)
- Puwedeng walang laman ang list
- May ticket, symbol, type, volume, price_open, profit, sl, tp, atbp. ang bawat posisyon
- Naka-sort ayon sa default sort mode (0)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_open_positions()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ tumatawag sa
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ nagbabalik ng position_infos list
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()` na may `sort_mode=0`
2. Ipinapasa ng Service sa Account.opened_orders()
3. Nagpapadala ang Account ng gRPC request sa terminal
4. Ibinabalik ng terminal ang lahat ng bukas na posisyon
5. Ikinoconvert ng Sugar sa Python list mula sa position_infos
6. Ibinabalik ang list (puwedeng walang laman)

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Kailan Gamitin

**Gamitin ang `get_open_positions()` kapag:**

- Kailangan i-iterate ang lahat ng posisyon
- Titingnan ang detalye ng posisyon
- Gagawa ng sariling filter ng posisyon
- Susubaybayan ang lahat ng aktibong trade

**Huwag gamitin kapag:**

- Bilang lang ang kailangan (gamitin ang `count_open_positions()`)
- Suriin lang kung may posisyon (gamitin ang `has_open_position()`)
- Isang posisyon lang ang kailangan (gamitin ang `get_position_by_ticket()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Lista ng Lahat ng Posisyon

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

    # Get all positions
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

### Halimbawa 2: Kalkulahin ang Estadistika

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
        # Kalkulahin ang stats
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total positions: {len(positions)}")
        print(f"Total volume: {total_volume} lots")
        print(f"Total profit: ${total_profit:.2f}")
        print(f"Profitable: {profitable}, Losing: {losing}")
```

### Halimbawa 3: Isara ang Lahat ng Kumikita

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

## Karaniwang Mali

**Karaniwang Mali 1: Inaakala na hindi kailanman walang laman ang list**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**Solusyon:** Laging suriin kung may laman ang list
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("No positions open")
```

**Karaniwang Mali 2: Binabago habang nagi-iterate**
```python
# ERROR: Modifying list while iterating
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List may change during iteration
```

**Solusyon:** Mag-iterate sa kopya o kolektahin muna ang mga ticket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Karaniwang Mali 3: Hindi tinitingnan ang uri ng posisyon**
```python
# Itinuturing na lahat ay BUY
for pos in positions:
    # pos.type might be SELL!
    pass
```

**Solusyon:** Suriin ang `pos.type`
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## Mga Tip

**Tip 1: I-filter ayon sa maraming kriteriya**
```python
positions = await sugar.get_open_positions()

# Kunin ang malalaking kumikitang EUR na posisyon
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Found {len(eur_profitable)} large profitable EUR positions")
```

**Tip 2: I-grupo ayon sa simbolo**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# I-grupo ang posisyon ayon sa simbolo
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Tip 3: I-sort ayon sa kita**

```python
positions = await sugar.get_open_positions()

# I-sort ayon sa kita (pababa)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Best performers:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Tingnan Din

- [get_position_by_ticket](get_position_by_ticket.md) — kunin ang partikular na posisyon
- [get_positions_by_symbol](get_positions_by_symbol.md) — i-filter ayon sa simbolo
- [count_open_positions](count_open_positions.md) — kunin ang position count
- [has_open_position](has_open_position.md) — suriin kung may bukas na posisyon
