# Kunin ang Posisyon ayon sa Ticket (`get_position_by_ticket`)

> **Metodong Sugar:** Hinahanap ang isang posisyon gamit ang numero ng ticket.

**Impormasyon ng API:**

* **Metode:** `sugar.get_position_by_ticket(ticket)`
* **Ibinabalik:** Object ng posisyon o `None` kung hindi nahanap
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oo | - | Numero ng ticket ng posisyong hahanapin |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `PositionInfo \| None` | Object ng posisyon kung nahanap, `None` kung wala |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Hinahanap ang posisyon gamit ang partikular na numero ng ticket
- Nagbabalik ng buong impormasyon ng posisyon kung nahanap
- `None` kung hindi nahanap
- Hahanapin sa lahat ng bukas na posisyon

**Mahahalagang asal:**

- `None` ang ibinabalik (hindi exception) kung wala
- Bukas na posisyon lang ang sinusuri (hindi nakasara)
- Unang tumutugma ang ibinabalik (natatangi ang ticket)
- Buong object ng posisyon na may lahat ng field

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_position_by_ticket()
    ↓ tumatawag sa
MT5Service.get_opened_orders(sort_mode=0)
    ↓ umiikot sa position_infos
    ↓ tumutugma ang ticket
    ↓ nagbabalik ng posisyon o None
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_opened_orders()`
2. Umiikot ang Sugar sa `position_infos`
3. Inihahambing ang `pos.ticket` sa target na ticket
4. Ibinabalik ang object ng posisyon kapag tumugma
5. `None` kung walang tumugma

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kailan Gamitin

**Gamitin ang `get_position_by_ticket()` kapag:**

- Kailangan ang detalye ng isang posisyon
- May ticket mula sa naunang operasyon
- Susuriin kung bukas pa ang posisyong iyon
- Susubaybayan ang isang trade

**Huwag gamitin kapag:**

- Kailangan ang lahat ng posisyon (gamitin ang `get_open_positions()`)
- Suriin lang kung mayroon (gamitin ang `has_open_position()`)
- Kailangan ayon sa simbolo (gamitin ang `get_positions_by_symbol()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Suriin ang Katayuan ng Posisyon

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Opened position #{ticket}")

    # Later: get position details
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position found:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} not found (already closed?)")
```

### Halimbawa 2: Subaybayan Hanggang sa Target

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitoring position #{ticket} until ${target_profit} profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position closed (SL/TP hit or manually closed)")
            break

        print(f"Current profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target reached, closing position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Halimbawa 3: Patunayan ang Maraming Posisyon

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open several positions
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Later: verify all still open
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Still open: {len(still_open)}")
    print(f"Closed: {len(closed)}")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Hindi sinusuri ang None**
```python
# ERROR: mag-crash kung nakasara na ang posisyon
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError kung None
```

**Solusyon:** Laging suriin ang None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position not found")
```

**Karaniwang Mali 2: Maling ticket**
```python
# Ticket mula sa paglalagay ng order (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: ticket ng pending order != ticket ng posisyon
position = await sugar.get_position_by_ticket(order_ticket)
# Nagbabalik ng None hanggang mapunan ang order
```

**Solusyon:** Iba ang ticket ng order at posisyon
```python
# Kapag na-fill ang limit order, nagiging posisyon na may PAREHONG ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Maghintay hanggang ma-fill...
# Pagkatapos nagiging posisyon na
position = await sugar.get_position_by_ticket(order_ticket)
```

**Karaniwang Mali 3: Paulit-ulit na tawag sa masikip na loop**
```python
# Hindi epektibo: paulit-ulit na kinukuha ang lahat ng posisyon
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Kinukuha ang LAHAT ng posisyon sa bawat iterasyon
    await asyncio.sleep(0.1)  # 10 beses bawat segundo!
```

**Solusyon:** Gumamit ng makatwirang polling interval
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Isang beses tuwing 5 segundo
```

---

## Mga Tip

**Tip 1: I-cache ang datos ng posisyon**

```python
# Iwasan ang paulit-ulit na lookup
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Gamitin ang naka-cache na data para sa maraming operasyon
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Tip 2: Subaybayan ang posisyon sa iba't ibang operasyon**
```python
# Magbukas at subaybayan ang posisyon
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Pagkatapos ng ilang oras
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moved {pips_moved:.1f} pips from entry")
```

**Tip 3: Suriin nang batch ang maraming ticket**

```python
async def check_tickets(sugar, tickets):
    """Suriin ang maraming ticket nang epektibo."""
    # Kunin ang lahat ng posisyon isang beses
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # I-filter sa memory
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Paggamit
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Found {len(positions)} of {len(tickets)} positions")
```

---

## 📚 Tingnan Din

- [get_open_positions](get_open_positions.md) — kunin ang lahat ng posisyon
- [get_positions_by_symbol](get_positions_by_symbol.md) — i-filter ayon sa simbolo
- [has_open_position](has_open_position.md) — suriin kung may bukas na posisyon
- [close_position](../6.%20Position_Management/close_position.md) — isara ang posisyon
