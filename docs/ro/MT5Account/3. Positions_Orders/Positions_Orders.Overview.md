# MT5Account: poziții și ordine

> Consultă pozițiile deschise, ordinele în așteptare și istoricul tranzacțiilor. Poți citi și valorile pasului de preț pentru a analiza rezultatele.

## 📁 Metode disponibile

* **[positions_total](./positions_total.md)** — numără pozițiile deschise.
* **[opened_orders](./opened_orders.md)** — citește detaliile ordinelor în așteptare și ale pozițiilor deschise.
* **[opened_orders_tickets](./opened_orders_tickets.md)** — citește doar identificatorii ordinelor și ai pozițiilor active.
* **[order_history](./order_history.md)** — consultă ordinele și execuțiile dintr-un interval, cu paginare.
* **[positions_history](./positions_history.md)** — consultă pozițiile închise, filtrate după ora de deschidere.
* **[tick_value_with_size](./tick_value_with_size.md)** — citește valoarea pasului de preț și mărimea contractului pentru mai multe instrumente.

---

## 📚 Tutoriale pas cu pas

Tutorialele de mai jos explică exemplele linie cu linie:

* **[positions_total — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size — cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Pe scurt

* **positions_total** — află rapid câte poziții sunt deschise.
* **opened_orders** — obține starea curentă a ordinelor în așteptare și a pozițiilor deschise.
* **opened_orders_tickets** — citește identificatorii într-un răspuns mai mic.
* **order_history** — consultă ordinele și execuțiile din perioada aleasă.
* **positions_history** — consultă pozițiile închise și rezultatul lor.
* **tick_value_with_size** — obține date pentru calculul profitului sau al pierderii per pas de preț.

> Pentru un total, folosește `positions_total()`. Pentru identificatori, alege `opened_orders_tickets()`, iar pentru detalii, `opened_orders()`. Pentru istoric, alege `order_history()` sau `positions_history()`.

---

## Alegerea metodei

| Dacă ai nevoie de | Metodă | Rezultat | Parametri principali |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Numărul pozițiilor deschise | `positions_total` | `PositionsTotalData` (număr) | Niciunul |
| Detaliile ordinelor și pozițiilor active | `opened_orders` | `OpenedOrdersData` (liste) | Ordinea de sortare (opțional) |
| Identificatorii ordinelor și pozițiilor active | `opened_orders_tickets` | Liste de identificatori | Niciunul |
| Istoricul ordinelor dintr-un interval | `order_history` | `OrdersHistoryData` | `from_dt`, `to_dt`, sortare, pagină |
| Istoricul pozițiilor închise | `positions_history` | `PositionsHistoryData` | `sort_type`, intervalul de deschidere, pagină |
| Valoarea pasului de preț și mărimea contractului | `tick_value_with_size` | `TickValueWithSizeData` | Lista instrumentelor |

---

## ℹ️ Detalii de utilizare

* **`positions_total()`** este metoda cea mai simplă când ai nevoie doar de numărul pozițiilor.
* **`opened_orders_tickets()`** reduce volumul răspunsului dacă ai nevoie doar de identificatori.
* **Istoric:** `order_history()` returnează ordine și execuții, iar `positions_history()` returnează poziții închise.
* **Paginare:** Ambele metode de istoric acceptă parametri pentru pagină și dimensiunea paginii.
* **Filtre temporale:** Istoricul ordinelor folosește intervalul de închidere, iar istoricul pozițiilor folosește intervalul de deschidere.
* **Valoarea pasului de preț:** Pentru o estimare a rezultatului, înmulțește valoarea unui pas cu numărul de pași și cu volumul în loturi.
* **Mărimea contractului** depinde de instrument. La perechile valutare principale este adesea 100.000 de unități, iar la unele metale poate fi 100.

---

## 🟢 Exemple scurte

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Numără pozițiile deschise
data = await account.positions_total()
print(f"Poziții deschise: {data.total_positions}")
```

```python
# Citește ordinele în așteptare și pozițiile deschise
data = await account.opened_orders()

print(f"Ordine în așteptare: {len(data.opened_orders)}")
print(f"Poziții deschise: {len(data.position_infos)}")

# Afișează pozițiile
for pos in data.position_infos:
    print(f"Poziția nr. {pos.ticket}, {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Citește doar identificatorii
data = await account.opened_orders_tickets()

print(f"Identificatorii ordinelor: {data.opened_orders_tickets}")
print(f"Identificatorii pozițiilor: {data.opened_position_tickets}")
```

```python
# Citește istoricul ordinelor din ultimele 7 zile
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Total ordine: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Execuție: ${item.history_deal.profit:.2f}")
```

```python
# Citește pozițiile închise din ultimele 30 de zile
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Poziții închise: {len(data.history_positions)}")
print(f"Profit total: ${total_profit:+.2f}")
```

```python
# Citește valoarea pasului de preț pentru fiecare instrument
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: valoarea pasului de preț=${info.TradeTickValue:.2f}, "
          f"mărimea contractului={info.TradeContractSize:.0f}")
```

```python
# Verifică dacă limita permite deschiderea unei poziții
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[ATENȚIE] Limita de poziții a fost atinsă")
else:
    print(f"[OK] Mai poți deschide {max_positions - data.total_positions} poziții")
```

```python
# Calculează rezultatul nerealizat total
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Rezultat nerealizat total: ${total_profit:+.2f}")

if total_profit < 0:
    print("[ATENȚIE] Contul are un rezultat nerealizat negativ")
```

```python
# Urmărește deschiderea și închiderea pozițiilor
async def monitor_positions(interval: float = 5.0):
    """Urmărește modificările listei de poziții."""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Poziție nouă: nr. {ticket}")
        for ticket in closed:
            print(f"[-] Poziție închisă: nr. {ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analizează rezultatele tranzacțiilor
async def analyze_performance(days: int = 30):
    """Analizează rezultatele din ultimele N zile."""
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

    print(f"\nPerformanță în ultimele {days} zile:")
    print(f"  Total tranzacții: {total}")
    print(f"  Câștigătoare: {wins} ({win_rate:.1f}%)")
    print(f"  Necâștigătoare: {losses}")
    print(f"  Profit net: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Calculează valoarea unui pip pentru dimensionarea poziției
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calculează volumul poziției în funcție de risc."""
    # Citește valoarea pasului de preț
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Valoarea se raportează la 1 lot
    profit_per_pip = info.TradeTickValue * 10  # Exemplul presupune 10 pași de preț per pip

    # Calculează volumul în loturi
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Volumul poziției pentru {symbol}:")
    print(f"  Risc: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Volum: {lots:.2f} loturi")

    return lots

# Exemplu de utilizare:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Vezi și

* **Informații despre cont:** [Prezentare](../1. Account_Information/Account_Information.Overview.md) — citește soldul, capitalul propriu și levierul.
* **Informații despre instrumente:** [Prezentare](../2. Symbol_Information/Symbol_Information.Overview.md) — consultă prețurile și parametrii instrumentelor.
* **Tranzacționare:** [Prezentare](../5. Trading_Operations/Trading_Operations.Overview.md) — plasează și gestionează tranzacții.
