# MT5Account - Positioner och order - Översikt

> Hantera öppna positioner, väntande order och historiska trading-data. Fråga efter tick-värden och analysera trading-resultatet.

## 📁 Vad finns här

* **[positions_total](./positions_total.md)** - **endast antal** öppna positioner (lättviktig kontroll).
* **[opened_orders](./opened_orders.md)** - **fullständiga detaljer** om alla väntande order och öppna positioner.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **endast ticket-ID:n** för öppnade order/positioner (lättare än fullständiga detaljer).
* **[order_history](./order_history.md)** - **historiska order och affärer** inom ett tidsintervall, med paginering.
* **[positions_history](./positions_history.md)** - **historiska stängda positioner** filtrerade efter öppningstid.
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick-värden och kontraktstorlekar** för flera symboler (för P/L-beräkning).

---

## 📚 Steg-för-steg-handledningar

Vill du ha detaljerade förklaringar med en rad-för-rad-genomgång av koden? Kolla in dessa guider:

* **[positions_total - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Enkelt uttryckt

* **positions_total** - snabbt **antal** av hur många positioner som är öppna (inga detaljer).
* **opened_orders** - hämta en **komplett ögonblicksbild** av alla väntande order och öppna positioner.
* **opened_orders_tickets** - hämta **endast ticket-ID:n** (effektivare än fullständiga detaljer).
* **order_history** - hämta **tidigare order/affärer** inom ett datumintervall.
* **positions_history** - hämta **stängda positioner** med vinst/förlust-data.
* **tick_value_with_size** - hämta **tick-värden** för att beräkna vinst per pip.

> Tumregel: behöver du **endast antal** - `positions_total()`; behöver du **ticket-ID:n** - `opened_orders_tickets()`; behöver du **fullständiga detaljer** - `opened_orders()`; behöver du **historik** - `order_history()` eller `positions_history()`.

---

## Snabbval

| Om du behöver                                         | Använd                    | Returnerar                 | Viktiga indata                      |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Antal öppna positioner                               | `positions_total`         | PositionsTotalData (antal) | *(ingen)*                           |
| Fullständiga detaljer om öppna order/positioner      | `opened_orders`           | OpenedOrdersData (listor)  | Sorteringsläge (valfritt)           |
| Endast ticket-ID:n för öppnade objekt                | `opened_orders_tickets`   | Listor med ticket-ID:n     | *(ingen)*                           |
| Historiska order inom tidsintervall                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sorteringsläge, sida |
| Historiska stängda positioner                        | `positions_history`       | PositionsHistoryData       | sort_type, tidsintervall för öppning, sida |
| Tick-värden och kontraktstorlekar                    | `tick_value_with_size`    | TickValueWithSizeData      | Lista med symbolnamn                |

---

## ℹ️ Korsreferenser och fallgropar

* **positions_total** - snabbaste sättet att kontrollera om det finns några positioner (bara antal, inga detaljer).
* **opened_orders vs opened_orders_tickets** - använd tickets-varianten för en lättare payload när du bara behöver ID:n.
* **order_history vs positions_history** - order_history hämtar order/affärer; positions_history hämtar stängda positioner.
* **Paginering** - order_history och positions_history stöder paginering för stora datamängder (använd parametrarna page och size).
* **Tidsfilter** - order_history använder stängningstid; positions_history använder öppningstid.
* **Tick-värde** - behövs för att beräkna P/L per pip/tick; multiplicera med pip-rörelsen och lotstorleken.
* **Kontraktstorlek** - vanligtvis 100 000 för de större forex-paren, 100 för metaller (varierar per symbol).

---

## 🟢 Minimala kodsnuttar

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Hämta antal öppna positioner
data = await account.positions_total()
print(f"Öppna positioner: {data.total_positions}")
```

```python
# Hämta alla öppna order och positioner
data = await account.opened_orders()

print(f"Väntande order: {len(data.opened_orders)}")
print(f"Öppna positioner: {len(data.position_infos)}")

# Visa positioner
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Hämta endast ticket-ID:n (lättviktigt)
data = await account.opened_orders_tickets()

print(f"Order-tickets: {data.opened_orders_tickets}")
print(f"Positions-tickets: {data.opened_position_tickets}")
```

```python
# Hämta orderhistorik för de senaste 7 dagarna
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Totalt antal order: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Affär: ${item.history_deal.profit:.2f}")
```

```python
# Hämta stängda positioner från de senaste 30 dagarna
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Stängda positioner: {len(data.history_positions)}")
print(f"Total vinst: ${total_profit:+.2f}")
```

```python
# Hämta tick-värden för symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-värde=${info.TradeTickValue:.2f}, "
          f"Kontraktstorlek={info.TradeContractSize:.0f}")
```

```python
# Kontrollera om en ny position kan öppnas (positionsgräns)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[VARNING] Positionsgränsen har nåtts!")
else:
    print(f"[OK] Kan öppna {max_positions - data.total_positions} position(er) till")
```

```python
# Beräkna total flytande P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Totalt flytande P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[VARNING] Kontot ligger i drawdown")
```

```python
# Övervaka nya positioner
async def monitor_positions(interval: float = 5.0):
    """Övervaka ändringar i positioner"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Ny position: #{ticket}")
        for ticket in closed:
            print(f"[-] Stängd position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analysera trading-resultatet
async def analyze_performance(days: int = 30):
    """Analysera trading-resultatet för de senaste N dagarna"""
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

    print(f"\nResultat (senaste {days} dagar):")
    print(f"  Totalt antal affärer: {total}")
    print(f"  Vinster: {wins} ({win_rate:.1f}%)")
    print(f"  Förluster: {losses}")
    print(f"  Nettovinst: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Beräkna vinst per pip för positionsstorlek
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Beräkna positionsstorlek baserat på risk"""
    # Hämta tick-värde
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolen {symbol} hittades inte")

    info = data.symbol_tick_size_infos[0]

    # Antar 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # Beräkna lotstorlek
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Positionsstorlek för {symbol}:")
    print(f"  Risk: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lotstorlek: {lots:.2f}")

    return lots

# Användning:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Se även

* **Kontoinformation:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hämta kontots saldo, equity och hävstång
* **Symbolinformation:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hämta symbolers priser och parametrar
* **Trading-operationer:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - lägg och hantera affärer
