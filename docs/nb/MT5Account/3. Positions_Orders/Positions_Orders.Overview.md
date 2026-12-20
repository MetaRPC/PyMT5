# MT5Account - Posisjoner og ordre - Oversikt

> Administrer åpne posisjoner, ventende ordre og historiske handelsdata. Hent tick-verdier og analyser handelsresultat.

## 📁 Hva som ligger her

* **[positions_total](./positions_total.md)** - **bare antall** åpne posisjoner (lett sjekk).
* **[opened_orders](./opened_orders.md)** - **fulle detaljer** for alle ventende ordre og åpne posisjoner.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **bare ticket-ID-er** for åpnede ordre/posisjoner (lettere enn fulle detaljer).
* **[order_history](./order_history.md)** - **historiske ordre og handler** innenfor et tidsrom med paginering.
* **[positions_history](./positions_history.md)** - **historiske lukkede posisjoner** filtrert etter åpningstid.
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick-verdier og kontraktstørrelser** for flere symboler (til P/L-beregning).

---

## 📚 Steg-for-steg-veiledninger

Vil du ha detaljerte forklaringer med kode gjennomgått linje for linje? Se disse guidene:

* **[positions_total - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Enkelt forklart

* **positions_total** - raskt **antall** åpne posisjoner (uten detaljer).
* **opened_orders** - hent et **komplett øyeblikksbilde** av alle ventende ordre og åpne posisjoner.
* **opened_orders_tickets** - hent **bare ticket-ID-er** (mer effektivt enn fulle detaljer).
* **order_history** - hent **tidligere ordre/handler** innenfor et datointervall.
* **positions_history** - hent **lukkede posisjoner** med fortjeneste/tap.
* **tick_value_with_size** - hent **tick-verdier** for å beregne fortjeneste per pip.

> Tommelfingerregel: trenger du **bare antall** - `positions_total()`; trenger du **ticket-ID-er** - `opened_orders_tickets()`; trenger du **fulle detaljer** - `opened_orders()`; trenger du **historikk** - `order_history()` eller `positions_history()`.

---

## Raskt valg

| Hvis du trenger                                      | Bruk                      | Returnerer                 | Viktige inndata                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Antall åpne posisjoner                               | `positions_total`         | PositionsTotalData (antall) | *(ingen)*                           |
| Fulle detaljer for åpne ordre/posisjoner             | `opened_orders`           | OpenedOrdersData (lister)  | Sorteringsmodus (valgfri)           |
| Bare ticket-ID-er for åpnede elementer               | `opened_orders_tickets`   | Lister med ticket-ID-er    | *(ingen)*                           |
| Historiske ordre innenfor et tidsrom                 | `order_history`           | OrdersHistoryData          | from_dt, to_dt, sorteringsmodus, side |
| Historiske lukkede posisjoner                        | `positions_history`       | PositionsHistoryData       | sort_type, åpningstidsrom, side     |
| Tick-verdier og kontraktstørrelser                   | `tick_value_with_size`    | TickValueWithSizeData      | Liste med symbolnavn                |

---

## ℹ️ Kryssreferanser og fallgruver

* **positions_total** - raskeste måte å sjekke om det finnes posisjoner (bare antall, uten detaljer).
* **opened_orders vs opened_orders_tickets** - bruk ticket-versjonen for lettere nyttelast når du bare trenger ID-er.
* **order_history vs positions_history** - order_history henter ordre/handler; positions_history henter lukkede posisjoner.
* **Paginering** - order_history og positions_history støtter paginering for store datasett (bruk parameterne page og size).
* **Tidsfiltre** - order_history bruker lukketid; positions_history bruker åpningstid.
* **Tick-verdi** - trengs for å beregne P/L per pip/tick; gang med pip-bevegelse og lot-størrelse.
* **Kontraktstørrelse** - vanligvis 100 000 for store valutapar, 100 for metaller (varierer etter symbol).

---

## 🟢 Minimale utdrag

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Hent antall åpne posisjoner
data = await account.positions_total()
print(f"Åpne posisjoner: {data.total_positions}")
```

```python
# Hent alle åpne ordre og posisjoner
data = await account.opened_orders()

print(f"Ventende ordre: {len(data.opened_orders)}")
print(f"Åpne posisjoner: {len(data.position_infos)}")

# Vis posisjoner
for pos in data.position_infos:
    print(f"Posisjon #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Hent bare ticket-ID-er (lett)
data = await account.opened_orders_tickets()

print(f"Ordre-tickets: {data.opened_orders_tickets}")
print(f"Posisjon-tickets: {data.opened_position_tickets}")
```

```python
# Hent ordrehistorikk for de siste 7 dagene
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Totalt antall ordre: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Handel: ${item.history_deal.profit:.2f}")
```

```python
# Hent lukkede posisjoner fra de siste 30 dagene
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Lukkede posisjoner: {len(data.history_positions)}")
print(f"Total fortjeneste: ${total_profit:+.2f}")
```

```python
# Hent tick-verdier for symboler
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-verdi=${info.TradeTickValue:.2f}, "
          f"Kontraktstørrelse={info.TradeContractSize:.0f}")
```

```python
# Sjekk om du kan åpne en ny posisjon (posisjonsgrense)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Posisjonsgrensen er nådd!")
else:
    print(f"[OK] Kan åpne {max_positions - data.total_positions} posisjon(er) til")
```

```python
# Beregn total flytende P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Total flytende P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Kontoen er i drawdown")
```

```python
# Overvåk nye posisjoner
async def monitor_positions(interval: float = 5.0):
    """Overvåk endringer i posisjoner"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Ny posisjon: #{ticket}")
        for ticket in closed:
            print(f"[-] Lukket posisjon: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analyser handelsresultat
async def analyze_performance(days: int = 30):
    """Analyser handelsresultat for de siste N dagene"""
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

    print(f"\nResultat (siste {days} dager):")
    print(f"  Totalt antall handler: {total}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tap: {losses}")
    print(f"  Nettofortjeneste: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Beregn fortjeneste per pip for posisjonsstørrelse
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Beregn posisjonsstørrelse ut fra risiko"""
    # Hent tick-verdi
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Antar 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # Beregn lot-størrelse
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Posisjonsstørrelse for {symbol}:")
    print(f"  Risiko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pip")
    print(f"  Lot-størrelse: {lots:.2f}")

    return lots

# Bruk:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Se også

* **Kontoinformasjon:** [Account_Information.Overview](../1.%20Account_Information/Account_Information.Overview.md) - hent kontosaldo, egenkapital, leverage
* **Symbolinformasjon:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) - hent symbolpriser og parametere
* **Handelsoperasjoner:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) - plasser og administrer handler
