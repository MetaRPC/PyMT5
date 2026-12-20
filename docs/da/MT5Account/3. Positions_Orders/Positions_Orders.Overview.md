# MT5Account - Positioner og ordrer - Overblik

> Administrer åbne positioner, afventende ordrer og historiske handelsdata. Forespørg på tick-værdier og analyser handelsresultater.

## 📁 Hvad findes her

* **[positions_total](./positions_total.md)** - **kun antal** af åbne positioner (letvægtstjek).
* **[opened_orders](./opened_orders.md)** - **fulde detaljer** om alle afventende ordrer og åbne positioner.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **kun ticket-ID'er** for åbnede ordrer/positioner (lettere end fulde detaljer).
* **[order_history](./order_history.md)** - **historiske ordrer og handler** inden for et tidsinterval med paginering.
* **[positions_history](./positions_history.md)** - **historiske lukkede positioner** filtreret efter åbningstidspunkt.
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick-værdier og kontraktstørrelser** for flere symboler (til P/L-beregning).

---

## 📚 Trin-for-trin-vejledninger

Vil du have detaljerede forklaringer med linje-for-linje-gennemgang af koden? Se disse guider:

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 På almindeligt dansk

* **positions_total** - hurtigt **antal** af, hvor mange positioner der er åbne (ingen detaljer).
* **opened_orders** - hent et **komplet øjebliksbillede** af alle afventende ordrer og åbne positioner.
* **opened_orders_tickets** - hent **kun ticket-ID'er** (mere effektivt end fulde detaljer).
* **order_history** - hent **tidligere ordrer/handler** inden for et datointerval.
* **positions_history** - hent **lukkede positioner** med profit/tab-data.
* **tick_value_with_size** - hent **tick-værdier** til beregning af profit pr. pip.

> Tommelfingerregel: har du brug for **kun antal** - `positions_total()`; har du brug for **ticket-ID'er** - `opened_orders_tickets()`; har du brug for **fulde detaljer** - `opened_orders()`; har du brug for **historik** - `order_history()` eller `positions_history()`.

---

## Hurtigt valg

| Hvis du har brug for                                 | Brug                      | Returnerer                 | Vigtigste input                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Antal åbne positioner                                | `positions_total`         | PositionsTotalData (antal) | *(ingen)*                           |
| Fulde detaljer om åbne ordrer/positioner             | `opened_orders`           | OpenedOrdersData (lister)  | Sorteringstilstand (valgfri)        |
| Kun ticket-ID'er for åbnede elementer                | `opened_orders_tickets`   | Lister af ticket-ID'er     | *(ingen)*                           |
| Historiske ordrer inden for tidsinterval             | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sorteringstilstand, side |
| Historiske lukkede positioner                        | `positions_history`       | PositionsHistoryData       | sort_type, åbningstidsinterval, side |
| Tick-værdier og kontraktstørrelser                   | `tick_value_with_size`    | TickValueWithSizeData      | Liste af symbolnavne                |

---

## ℹ️ Krydsreferencer og faldgruber

* **positions_total** - hurtigste måde at tjekke, om der findes nogen positioner (kun antal, ingen detaljer).
* **opened_orders vs opened_orders_tickets** - brug tickets-versionen for en lettere payload, når du kun har brug for ID'er.
* **order_history vs positions_history** - order_history henter ordrer/handler; positions_history henter lukkede positioner.
* **Paginering** - order_history og positions_history understøtter paginering til store datasæt (brug parametrene page og size).
* **Tidsfiltre** - order_history bruger lukketidspunkt; positions_history bruger åbningstidspunkt.
* **Tick-værdi** - nødvendig til beregning af P/L pr. pip/tick; gang med pip-bevægelse og lotstørrelse.
* **Kontraktstørrelse** - normalt 100.000 for de store forex-par, 100 for metaller (varierer efter symbol).

---

## 🟢 Minimale kodestykker

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Hent antal åbne positioner
data = await account.positions_total()
print(f"Åbne positioner: {data.total_positions}")
```

```python
# Hent alle åbne ordrer og positioner
data = await account.opened_orders()

print(f"Afventende ordrer: {len(data.opened_orders)}")
print(f"Åbne positioner: {len(data.position_infos)}")

# Vis positioner
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Hent kun ticket-ID'er (letvægt)
data = await account.opened_orders_tickets()

print(f"Ordre-tickets: {data.opened_orders_tickets}")
print(f"Positions-tickets: {data.opened_position_tickets}")
```

```python
# Hent ordrehistorik for de seneste 7 dage
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Ordrer i alt: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Handel: ${item.history_deal.profit:.2f}")
```

```python
# Hent lukkede positioner fra de seneste 30 dage
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Lukkede positioner: {len(data.history_positions)}")
print(f"Samlet profit: ${total_profit:+.2f}")
```

```python
# Hent tick-værdier for symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-værdi=${info.TradeTickValue:.2f}, "
          f"Kontraktstørrelse={info.TradeContractSize:.0f}")
```

```python
# Tjek, om en ny position kan åbnes (positionsgrænse)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Positionsgrænse nået!")
else:
    print(f"[OK] Kan åbne {max_positions - data.total_positions} position(er) mere")
```

```python
# Beregn samlet flydende P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Samlet flydende P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Kontoen er i drawdown")
```

```python
# Overvåg for nye positioner
async def monitor_positions(interval: float = 5.0):
    """Overvåg for ændringer i positioner"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Ny position: #{ticket}")
        for ticket in closed:
            print(f"[-] Lukket position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analyser handelsresultater
async def analyze_performance(days: int = 30):
    """Analyser handelsresultater for de seneste N dage"""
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

    print(f"\nResultater (seneste {days} dage):")
    print(f"  Handler i alt: {total}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tab: {losses}")
    print(f"  Nettoprofit: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Beregn profit pr. pip til positionsstørrelse
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Beregn positionsstørrelse baseret på risiko"""
    # Hent tick-værdi
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Antager 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks pr. pip

    # Beregn lotstørrelse
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Positionsstørrelse for {symbol}:")
    print(f"  Risiko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lotstørrelse: {lots:.2f}")

    return lots

# Brug:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Se også

* **Kontooplysninger:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hent kontosaldo, egenkapital, gearing
* **Symboloplysninger:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hent symbolpriser og -parametre
* **Handelsoperationer:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - placer og administrer handler
