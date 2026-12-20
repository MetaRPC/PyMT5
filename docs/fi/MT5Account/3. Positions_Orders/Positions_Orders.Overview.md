# MT5Account - Positiot ja toimeksiannot - Yleiskatsaus

> Hallitse avoimia positioita, odottavia toimeksiantoja ja historiallisia kaupankäyntitietoja. Kysele tick-arvoja ja analysoi kaupankäynnin suorituskykyä.

## 📁 Mitä täältä löytyy

* **[positions_total](./positions_total.md)** - avoimien positioiden **pelkkä lukumäärä** (kevyt tarkistus).
* **[opened_orders](./opened_orders.md)** - **täydet tiedot** kaikista odottavista toimeksiannoista ja avoimista positioista.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - avattujen toimeksiantojen/positioiden **pelkät ticket-tunnukset** (kevyempi kuin täydet tiedot).
* **[order_history](./order_history.md)** - **historialliset toimeksiannot ja kaupat** aikavälillä, sivutuksella.
* **[positions_history](./positions_history.md)** - **historialliset suljetut positiot** avausajan mukaan suodatettuna.
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick-arvot ja sopimuskoot** useille symboleille (P/L-laskentaa varten).

---

## 📚 Vaiheittaiset oppaat

Haluatko yksityiskohtaiset selitykset ja rivi riviltä -koodin erittelyn? Tutustu näihin oppaisiin:

* **[positions_total - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Selkokielellä

* **positions_total** - nopea **lukumäärä** siitä, kuinka monta positiota on avoinna (ei tietoja).
* **opened_orders** - hae **täydellinen tilannekuva** kaikista odottavista toimeksiannoista ja avoimista positioista.
* **opened_orders_tickets** - hae **pelkät ticket-tunnukset** (tehokkaampi kuin täydet tiedot).
* **order_history** - hae **menneet toimeksiannot/kaupat** päivämääräväliltä.
* **positions_history** - hae **suljetut positiot** voitto/tappio-tiedoilla.
* **tick_value_with_size** - hae **tick-arvot** pip-kohtaisen voiton laskentaa varten.

> Nyrkkisääntö: tarvitsetko **pelkän lukumäärän** - `positions_total()`; tarvitsetko **ticket-tunnukset** - `opened_orders_tickets()`; tarvitsetko **täydet tiedot** - `opened_orders()`; tarvitsetko **historian** - `order_history()` tai `positions_history()`.

---

## Nopea valinta

| Jos tarvitset                                        | Käytä                     | Palauttaa                  | Tärkeimmät syötteet                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Avoimien positioiden lukumäärä                       | `positions_total`         | PositionsTotalData (lukumäärä) | *(ei mitään)*                   |
| Avoimien toimeksiantojen/positioiden täydet tiedot   | `opened_orders`           | OpenedOrdersData (listat)  | Lajittelutila (valinnainen)         |
| Pelkät avattujen kohteiden ticket-tunnukset          | `opened_orders_tickets`   | Listat ticket-tunnuksista  | *(ei mitään)*                       |
| Historialliset toimeksiannot aikavälillä             | `order_history`           | OrdersHistoryData          | from_dt, to_dt, lajittelutila, sivu |
| Historialliset suljetut positiot                     | `positions_history`       | PositionsHistoryData       | sort_type, avausaikaväli, sivu      |
| Tick-arvot ja sopimuskoot                            | `tick_value_with_size`    | TickValueWithSizeData      | Lista symbolien nimistä             |

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **positions_total** - nopein tapa tarkistaa, onko positioita olemassa (vain lukumäärä, ei tietoja).
* **opened_orders vs. opened_orders_tickets** - käytä tickets-versiota kevyempään vastaukseen, kun tarvitset vain tunnukset.
* **order_history vs. positions_history** - order_history hakee toimeksiannot/kaupat; positions_history hakee suljetut positiot.
* **Sivutus** - order_history ja positions_history tukevat sivutusta suurille tietojoukoille (käytä page- ja size-parametreja).
* **Aikasuodattimet** - order_history käyttää sulkemisaikaa; positions_history käyttää avausaikaa.
* **Tick-arvo** - tarvitaan P/L:n laskemiseen per pip/tick; kerro pip-liikkeellä ja lot-koolla.
* **Sopimuskoko** - yleensä 100 000 tärkeimmille forex-pareille, 100 metalleille (vaihtelee symbolin mukaan).

---

## 🟢 Minimaaliset koodinpätkät

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Hae avoimien positioiden lukumäärä
data = await account.positions_total()
print(f"Avoimia positioita: {data.total_positions}")
```

```python
# Hae kaikki avoimet toimeksiannot ja positiot
data = await account.opened_orders()

print(f"Odottavia toimeksiantoja: {len(data.opened_orders)}")
print(f"Avoimia positioita: {len(data.position_infos)}")

# Näytä positiot
for pos in data.position_infos:
    print(f"Positio #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Hae pelkät ticket-tunnukset (kevyt)
data = await account.opened_orders_tickets()

print(f"Toimeksiantojen ticketit: {data.opened_orders_tickets}")
print(f"Positioiden ticketit: {data.opened_position_tickets}")
```

```python
# Hae viimeisten 7 päivän toimeksiantohistoria
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Toimeksiantoja yhteensä: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Kauppa: ${item.history_deal.profit:.2f}")
```

```python
# Hae suljetut positiot viimeisiltä 30 päivältä
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Suljettuja positioita: {len(data.history_positions)}")
print(f"Voitto yhteensä: ${total_profit:+.2f}")
```

```python
# Hae symbolien tick-arvot
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick-arvo=${info.TradeTickValue:.2f}, "
          f"Sopimuskoko={info.TradeContractSize:.0f}")
```

```python
# Tarkista, voiko avata uuden position (positioraja)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Positioraja saavutettu!")
else:
    print(f"[OK] Voidaan avata {max_positions - data.total_positions} positio(ta) lisää")
```

```python
# Laske kelluva P/L yhteensä
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Kelluva P/L yhteensä: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Tili on drawdownissa")
```

```python
# Valvo uusia positioita
async def monitor_positions(interval: float = 5.0):
    """Valvo positioiden muutoksia"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Uusi positio: #{ticket}")
        for ticket in closed:
            print(f"[-] Suljettu positio: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analysoi kaupankäynnin suorituskykyä
async def analyze_performance(days: int = 30):
    """Analysoi kaupankäynnin suorituskykyä viimeisten N päivän ajalta"""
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

    print(f"\nSuorituskyky (viimeiset {days} päivää):")
    print(f"  Kauppoja yhteensä: {total}")
    print(f"  Voitot: {wins} ({win_rate:.1f}%)")
    print(f"  Tappiot: {losses}")
    print(f"  Nettovoitto: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Laske pip-kohtainen voitto position koon määritystä varten
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Laske position koko riskin perusteella"""
    # Hae tick-arvo
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolia {symbol} ei löytynyt")

    info = data.symbol_tick_size_infos[0]

    # Oletetaan 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 tickiä per pip

    # Laske lot-koko
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Position koon määritys symbolille {symbol}:")
    print(f"  Riski: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot-koko: {lots:.2f}")

    return lots

# Käyttö:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Katso myös

* **Tilin tiedot:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hae tilin saldo, equity ja vipuvaikutus
* **Symbolien tiedot:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - hae symbolien hinnat ja parametrit
* **Kaupankäyntioperaatiot:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - tee ja hallitse kauppoja
