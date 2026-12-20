# MT5Account - Pozice a pokyny - Přehled

> Spravujte otevřené pozice, čekající pokyny a historická obchodní data. Dotazujte se na hodnoty ticků a analyzujte obchodní výkonnost.

## 📁 Co zde najdete

* **[positions_total](./positions_total.md)** - **pouze počet** otevřených pozic (odlehčená kontrola).
* **[opened_orders](./opened_orders.md)** - **úplné detaily** všech čekajících pokynů a otevřených pozic.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **pouze ID ticketů** otevřených pokynů/pozic (lehčí než úplné detaily).
* **[order_history](./order_history.md)** - **historické pokyny a obchody** v časovém rozsahu se stránkováním.
* **[positions_history](./positions_history.md)** - **historické uzavřené pozice** filtrované podle času otevření.
* **[tick_value_with_size](./tick_value_with_size.md)** - **hodnoty ticku a velikosti kontraktu** pro více symbolů (pro výpočet P/L).

---

## 📚 Podrobné návody krok za krokem

Chcete detailní vysvětlení s rozborem kódu řádek po řádku? Podívejte se na tyto průvodce:

* **[positions_total - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Srozumitelně

* **positions_total** - rychlý **počet** otevřených pozic (bez detailů).
* **opened_orders** - získejte **kompletní snímek** všech čekajících pokynů a otevřených pozic.
* **opened_orders_tickets** - získejte **jen ID ticketů** (efektivnější než úplné detaily).
* **order_history** - získejte **minulé pokyny/obchody** v rozsahu dat.
* **positions_history** - získejte **uzavřené pozice** s údaji o zisku/ztrátě.
* **tick_value_with_size** - získejte **hodnoty ticku** pro výpočet zisku na pip.

> Orientační pravidlo: potřebujete **pouze počet** - `positions_total()`; potřebujete **ID ticketů** - `opened_orders_tickets()`; potřebujete **úplné detaily** - `opened_orders()`; potřebujete **historii** - `order_history()` nebo `positions_history()`.

---

## Rychlá volba

| Pokud potřebujete                                    | Použijte                  | Vrací                      | Klíčové vstupy                      |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Počet otevřených pozic                               | `positions_total`         | PositionsTotalData (počet) | *(žádné)*                           |
| Úplné detaily otevřených pokynů/pozic                | `opened_orders`           | OpenedOrdersData (seznamy) | Režim řazení (volitelný)            |
| Pouze ID ticketů otevřených položek                  | `opened_orders_tickets`   | Seznamy ID ticketů         | *(žádné)*                           |
| Historické pokyny v časovém rozsahu                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, režim řazení, stránka |
| Historické uzavřené pozice                           | `positions_history`       | PositionsHistoryData       | sort_type, rozsah času otevření, stránka |
| Hodnoty ticku a velikosti kontraktu                  | `tick_value_with_size`    | TickValueWithSizeData      | Seznam názvů symbolů                |

---

## ℹ️ Křížové odkazy a úskalí

* **positions_total** - nejrychlejší způsob, jak zjistit, zda existují nějaké pozice (jen počet, bez detailů).
* **opened_orders vs opened_orders_tickets** - pokud potřebujete jen ID, použijte variantu s tickety kvůli menší zátěži.
* **order_history vs positions_history** - order_history získává pokyny/obchody; positions_history získává uzavřené pozice.
* **Stránkování** - order_history a positions_history podporují stránkování pro velké datové sady (použijte parametry page a size).
* **Časové filtry** - order_history používá čas uzavření; positions_history používá čas otevření.
* **Hodnota ticku** - potřebná pro výpočet P/L na pip/tick; vynásobte pohybem v pipech a velikostí lotu.
* **Velikost kontraktu** - obvykle 100 000 pro hlavní forexové páry, 100 pro kovy (liší se podle symbolu).

---

## 🟢 Minimální úryvky

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Získání počtu otevřených pozic
data = await account.positions_total()
print(f"Otevřené pozice: {data.total_positions}")
```

```python
# Získání všech otevřených pokynů a pozic
data = await account.opened_orders()

print(f"Čekající pokyny: {len(data.opened_orders)}")
print(f"Otevřené pozice: {len(data.position_infos)}")

# Zobrazení pozic
for pos in data.position_infos:
    print(f"Pozice #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Získání pouze ID ticketů (odlehčené)
data = await account.opened_orders_tickets()

print(f"Tickety pokynů: {data.opened_orders_tickets}")
print(f"Tickety pozic: {data.opened_position_tickets}")
```

```python
# Získání historie pokynů za posledních 7 dní
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Celkem pokynů: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Obchod: ${item.history_deal.profit:.2f}")
```

```python
# Získání uzavřených pozic za posledních 30 dní
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Uzavřené pozice: {len(data.history_positions)}")
print(f"Celkový zisk: ${total_profit:+.2f}")
```

```python
# Získání hodnot ticku pro symboly
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Hodnota ticku=${info.TradeTickValue:.2f}, "
          f"Velikost kontraktu={info.TradeContractSize:.0f}")
```

```python
# Kontrola, zda lze otevřít novou pozici (limit pozic)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Dosažen limit pozic!")
else:
    print(f"[OK] Lze otevřít ještě {max_positions - data.total_positions} pozic")
```

```python
# Výpočet celkového plovoucího P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Celkové plovoucí P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Účet v poklesu")
```

```python
# Sledování nových pozic
async def monitor_positions(interval: float = 5.0):
    """Sledování změn pozic"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nová pozice: #{ticket}")
        for ticket in closed:
            print(f"[-] Uzavřená pozice: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analýza obchodní výkonnosti
async def analyze_performance(days: int = 30):
    """Analýza obchodní výkonnosti za posledních N dní"""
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

    print(f"\nVýkonnost (posledních {days} dní):")
    print(f"  Celkem obchodů: {total}")
    print(f"  Výhry: {wins} ({win_rate:.1f}%)")
    print(f"  Ztráty: {losses}")
    print(f"  Čistý zisk: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Výpočet zisku na pip pro dimenzování pozice
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Výpočet velikosti pozice na základě rizika"""
    # Získání hodnoty ticku
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} nenalezen")

    info = data.symbol_tick_size_infos[0]

    # Předpoklad 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticků na pip

    # Výpočet velikosti lotu
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Dimenzování pozice pro {symbol}:")
    print(f"  Riziko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Velikost lotu: {lots:.2f}")

    return lots

# Použití:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Viz také

* **Informace o účtu:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - získání zůstatku účtu, vlastního kapitálu, páky
* **Informace o symbolu:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - získání cen a parametrů symbolu
* **Obchodní operace:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - zadávání a správa obchodů
