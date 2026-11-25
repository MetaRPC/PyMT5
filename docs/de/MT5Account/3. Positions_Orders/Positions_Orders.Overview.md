# MT5Account - Positionen & Orders - Übersicht

> Offene Positionen, Pending-Orders und historische Handelsdaten verwalten. Tick-Werte abfragen und die Handels-Performance analysieren.

## 📁 Was sich hier befindet

* **[positions_total](./positions_total.md)** - **nur die Anzahl** der offenen Positionen (leichtgewichtige Prüfung).
* **[opened_orders](./opened_orders.md)** - **vollständige Details** aller Pending-Orders und offenen Positionen.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **nur Ticket-IDs** der offenen Orders/Positionen (leichter als vollständige Details).
* **[order_history](./order_history.md)** - **historische Orders und Deals** innerhalb eines Zeitraums mit Paginierung.
* **[positions_history](./positions_history.md)** - **historische geschlossene Positionen**, gefiltert nach Eröffnungszeit.
* **[tick_value_with_size](./tick_value_with_size.md)** - **Tick-Werte und Kontraktgrößen** für mehrere Symbole (zur Gewinn/Verlust-Berechnung).

---

## 📚 Schritt-für-Schritt-Anleitungen

Möchten Sie detaillierte Erklärungen mit zeilenweiser Code-Aufschlüsselung? Sehen Sie sich diese Anleitungen an:

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Einfach erklärt

* **positions_total** - schnelle **Anzahl**, wie viele Positionen offen sind (ohne Details).
* **opened_orders** - eine **vollständige Momentaufnahme** aller Pending-Orders und offenen Positionen erhalten.
* **opened_orders_tickets** - **nur die Ticket-IDs** erhalten (effizienter als vollständige Details).
* **order_history** - **vergangene Orders/Deals** innerhalb eines Datumsbereichs erhalten.
* **positions_history** - **geschlossene Positionen** mit Gewinn/Verlust-Daten erhalten.
* **tick_value_with_size** - **Tick-Werte** zur Berechnung des Gewinns pro Pip erhalten.

> Faustregel: benötigen Sie **nur die Anzahl** - `positions_total()`; benötigen Sie **Ticket-IDs** - `opened_orders_tickets()`; benötigen Sie **vollständige Details** - `opened_orders()`; benötigen Sie **Historie** - `order_history()` oder `positions_history()`.

---

## Schnellauswahl

| Wenn Sie benötigen                                   | Verwenden Sie             | Gibt zurück                | Wichtige Eingaben                   |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Anzahl der offenen Positionen                        | `positions_total`         | PositionsTotalData (count) | *(keine)*                           |
| Vollständige Details offener Orders/Positionen       | `opened_orders`           | OpenedOrdersData (lists)   | Sortiermodus (optional)             |
| Nur Ticket-IDs offener Elemente                      | `opened_orders_tickets`   | Lists of ticket IDs        | *(keine)*                           |
| Historische Orders innerhalb eines Zeitraums         | `order_history`           | OrdersHistoryData          | from_dt, to_dt, Sortiermodus, Seite |
| Historische geschlossene Positionen                  | `positions_history`       | PositionsHistoryData       | sort_type, Eröffnungszeitraum, Seite |
| Tick-Werte und Kontraktgrößen                        | `tick_value_with_size`    | TickValueWithSizeData      | Liste von Symbolnamen               |

---

## ℹ️ Querverweise & Fallstricke

* **positions_total** - der schnellste Weg zu prüfen, ob überhaupt Positionen existieren (nur Anzahl, keine Details).
* **opened_orders vs. opened_orders_tickets** - verwenden Sie die Tickets-Version für eine leichtere Nutzlast, wenn Sie nur die IDs benötigen.
* **order_history vs. positions_history** - order_history liefert Orders/Deals; positions_history liefert geschlossene Positionen.
* **Paginierung** - order_history und positions_history unterstützen Paginierung für große Datenmengen (verwenden Sie die Parameter page und size).
* **Zeitfilter** - order_history verwendet die Schließzeit; positions_history verwendet die Eröffnungszeit.
* **Tick-Wert** - erforderlich zur Berechnung des Gewinn/Verlust pro Pip/Tick; mit der Pip-Bewegung und der Lotgröße multiplizieren.
* **Kontraktgröße** - üblicherweise 100.000 für wichtige Forex-Paare, 100 für Metalle (variiert je nach Symbol).

---

## 🟢 Minimale Snippets

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Anzahl der offenen Positionen abrufen
data = await account.positions_total()
print(f"Offene Positionen: {data.total_positions}")
```

```python
# Alle offenen Orders und Positionen abrufen
data = await account.opened_orders()

print(f"Ausstehende Orders: {len(data.opened_orders)}")
print(f"Offene Positionen: {len(data.position_infos)}")

# Positionen anzeigen
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Nur Ticket-IDs abrufen (leichtgewichtig)
data = await account.opened_orders_tickets()

print(f"Order-Tickets: {data.opened_orders_tickets}")
print(f"Positions-Tickets: {data.opened_position_tickets}")
```

```python
# Order-Historie der letzten 7 Tage abrufen
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Orders gesamt: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Deal: ${item.history_deal.profit:.2f}")
```

```python
# Geschlossene Positionen der letzten 30 Tage abrufen
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Geschlossene Positionen: {len(data.history_positions)}")
print(f"Gesamtgewinn: ${total_profit:+.2f}")
```

```python
# Tick-Werte für Symbole abrufen
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-Wert=${info.TradeTickValue:.2f}, "
          f"Kontraktgröße={info.TradeContractSize:.0f}")
```

```python
# Prüfen, ob eine neue Position eröffnet werden kann (Positionslimit)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Positionslimit erreicht!")
else:
    print(f"[OK] Kann {max_positions - data.total_positions} weitere Position(en) eröffnen")
```

```python
# Gesamten schwebenden Gewinn/Verlust berechnen
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Gesamter schwebender P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Konto im Drawdown")
```

```python
# Neue Positionen überwachen
async def monitor_positions(interval: float = 5.0):
    """Monitor for position changes"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Neue Position: #{ticket}")
        for ticket in closed:
            print(f"[-] Geschlossene Position: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Handels-Performance analysieren
async def analyze_performance(days: int = 30):
    """Analyze trading performance for last N days"""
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

    print(f"\nPerformance (letzte {days} Tage):")
    print(f"  Trades gesamt: {total}")
    print(f"  Treffer: {wins} ({win_rate:.1f}%)")
    print(f"  Verluste: {losses}")
    print(f"  Nettogewinn: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Gewinn pro Pip für die Positionsgrößenbestimmung berechnen
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calculate position size based on risk"""
    # Tick-Wert abrufen
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Unter der Annahme von 1 Lot
    profit_per_pip = info.TradeTickValue * 10  # 10 Ticks pro Pip

    # Lotgröße berechnen
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Positionsgrößenberechnung für {symbol}:")
    print(f"  Risiko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot-Größe: {lots:.2f}")

    return lots

# Verwendung:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Siehe auch

* **Kontoinformationen:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - Kontostand, Equity und Hebel abrufen
* **Symbolinformationen:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - Kurse und Parameter von Symbolen abrufen
* **Handelsoperationen:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - Trades platzieren und verwalten
