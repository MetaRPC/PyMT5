# MT5Account - Posities en orders - Overzicht

> Beheer open posities, pending orders en historische handelsgegevens. Vraag tick-waarden op en analyseer de handelsprestaties.

## 📁 Wat staat hier

* **[positions_total](./positions_total.md)** - **alleen het aantal** open posities (lichte controle).
* **[opened_orders](./opened_orders.md)** - **volledige details** van alle pending orders en open posities.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **alleen de ticket-ID's** van open orders/posities (lichter dan de volledige details).
* **[order_history](./order_history.md)** - **historische orders en deals** binnen een tijdsbereik, met paginering.
* **[positions_history](./positions_history.md)** - **historische gesloten posities**, gefilterd op openingstijd.
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick-waarden en contractgroottes** voor meerdere symbolen (voor P&L-berekening).

---

## 📚 Stapsgewijze tutorials

Wil je gedetailleerde uitleg met een regel-voor-regel uitsplitsing van de code? Bekijk deze gidsen:

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 In gewone taal

* **positions_total** - snel **tellen** hoeveel posities er open zijn (zonder details).
* **opened_orders** - krijg een **volledige momentopname** van alle pending orders en open posities.
* **opened_orders_tickets** - krijg **alleen de ticket-ID's** (efficiënter dan de volledige details).
* **order_history** - krijg **eerdere orders/deals** binnen een datumbereik.
* **positions_history** - krijg **gesloten posities** met winst-/verliesgegevens.
* **tick_value_with_size** - krijg **tick-waarden** om de winst per pip te berekenen.

> Vuistregel: alleen het **aantal** nodig - `positions_total()`; **ticket-ID's** nodig - `opened_orders_tickets()`; **volledige details** nodig - `opened_orders()`; **historie** nodig - `order_history()` of `positions_history()`.

---

## Snel kiezen

| Als je nodig hebt                                    | Gebruik                   | Geeft terug                | Belangrijkste invoer                |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Aantal open posities                                 | `positions_total`         | PositionsTotalData (aantal) | *(geen)*                           |
| Volledige details van open orders/posities           | `opened_orders`           | OpenedOrdersData (lijsten) | Sorteermodus (optioneel)            |
| Alleen de ticket-ID's van open items                 | `opened_orders_tickets`   | Lijsten met ticket-ID's    | *(geen)*                            |
| Historische orders binnen een tijdsbereik            | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sorteermodus, pagina |
| Historische gesloten posities                        | `positions_history`       | PositionsHistoryData       | sort_type, openingstijdbereik, pagina |
| Tick-waarden en contractgroottes                     | `tick_value_with_size`    | TickValueWithSizeData      | Lijst met symboolnamen              |

---

## ℹ️ Kruisverwijzingen & valkuilen

* **positions_total** - de snelste manier om te controleren of er posities bestaan (alleen het aantal, zonder details).
* **opened_orders vs opened_orders_tickets** - gebruik de tickets-versie voor een lichtere payload wanneer je alleen de ID's nodig hebt.
* **order_history vs positions_history** - order_history haalt orders/deals op; positions_history haalt gesloten posities op.
* **Paginering** - order_history en positions_history ondersteunen paginering voor grote datasets (gebruik de parameters page en size).
* **Tijdfilters** - order_history gebruikt de sluitingstijd; positions_history gebruikt de openingstijd.
* **Tick-waarde** - nodig om de P&L per pip/tick te berekenen; vermenigvuldig met de pip-beweging en de lotgrootte.
* **Contractgrootte** - meestal 100.000 voor de belangrijkste forexparen, 100 voor metalen (verschilt per symbool).

---

## 🟢 Minimale fragmenten

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Het aantal open posities ophalen
data = await account.positions_total()
print(f"Open posities: {data.total_positions}")
```

```python
# Alle open orders en posities ophalen
data = await account.opened_orders()

print(f"Pending orders: {len(data.opened_orders)}")
print(f"Open posities: {len(data.position_infos)}")

# De posities tonen
for pos in data.position_infos:
    print(f"Positie #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Alleen de ticket-ID's ophalen (lichtgewicht)
data = await account.opened_orders_tickets()

print(f"Order-tickets: {data.opened_orders_tickets}")
print(f"Positie-tickets: {data.opened_position_tickets}")
```

```python
# De orderhistorie van de afgelopen 7 dagen ophalen
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Totaal aantal orders: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Deal: ${item.history_deal.profit:.2f}")
```

```python
# De gesloten posities van de afgelopen 30 dagen ophalen
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Gesloten posities: {len(data.history_positions)}")
print(f"Totale winst: ${total_profit:+.2f}")
```

```python
# De tick-waarden van de symbolen ophalen
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-waarde=${info.TradeTickValue:.2f}, "
          f"Contractgrootte={info.TradeContractSize:.0f}")
```

```python
# Controleren of er een nieuwe positie kan worden geopend (positielimiet)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Positielimiet bereikt!")
else:
    print(f"[OK] Er kunnen nog {max_positions - data.total_positions} positie(s) worden geopend")
```

```python
# De totale zwevende P&L berekenen
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Totale zwevende P&L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Account in drawdown")
```

```python
# Nieuwe posities monitoren
async def monitor_positions(interval: float = 5.0):
    """Wijzigingen in posities monitoren"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nieuwe positie: #{ticket}")
        for ticket in closed:
            print(f"[-] Gesloten positie: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Handelsprestaties analyseren
async def analyze_performance(days: int = 30):
    """De handelsprestaties over de afgelopen N dagen analyseren"""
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

    print(f"\nPrestaties (afgelopen {days} dagen):")
    print(f"  Totaal aantal trades: {total}")
    print(f"  Winnend: {wins} ({win_rate:.1f}%)")
    print(f"  Verliezend: {losses}")
    print(f"  Nettowinst: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# De winst per pip berekenen voor de bepaling van de positiegrootte
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """De positiegrootte berekenen op basis van het risico"""
    # De tick-waarde ophalen
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbool {symbol} niet gevonden")

    info = data.symbol_tick_size_infos[0]

    # Uitgaande van 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # De lotgrootte berekenen
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Positiegrootte voor {symbol}:")
    print(f"  Risico: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lotgrootte: {lots:.2f}")

    return lots

# Gebruik:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Zie ook

* **Accountinformatie:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - vraag het accountsaldo, de equity en de hefboom op
* **Symboolinformatie:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - vraag symboolkoersen en -parameters op
* **Handelsoperaties:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - plaats en beheer trades
