# Hae päivätilastot (`get_daily_stats`)

> **Sugar-metodi:** palauttaa kattavat kaupankäyntitilastot tietylle päivälle.

**API-tiedot:**

* **Metodi:** `sugar.get_daily_stats(target_date)`
* **Palauttaa:** `DailyStats`-dataclass, jossa täydet tilastot
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Ei | `None` | Päivä, jolta tilastot haetaan (None = tänään) |

---

## Paluuarvo

`DailyStats`-dataclass, jossa seuraavat kentät:

| Kenttä | Tyyppi | Kuvaus |
|-------|------|-------------|
| `date` | `date` | Näiden tilastojen päivä |
| `deals_count` | `int` | Suljettujen positioiden määrä |
| `profit` | `float` | Brutto-kokonaistulos (voitto/tappio) |
| `commission` | `float` | Maksetut komissiot yhteensä |
| `swap` | `float` | Swap yhteensä (rollover) |
| `volume` | `float` | Kaupankäyntivolyymi yhteensä loteissa |

**Laskettu kenttä:**

- `net_profit = profit + commission + swap` (laske manuaalisesti)

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee kaikki suljetut positiot määritellyltä päivältä
- Laskee kattavat tilastot
- Palauttaa jäsennellyn DailyStats-olion
- Sisältää komissio- ja swap-erittelyn

**Keskeinen toiminta:**

- Oletuksena tänään, jos päivää ei määritellä
- Hakee enintään 10 000 positiota
- Komissio on yleensä negatiivinen
- Swap voi olla positiivinen tai negatiivinen
- Palauttaa tilastot, vaikka kauppoja ei olisi (kaikki nollia)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_daily_stats()
    ↓ muuntaa päivän datetime-väliksi
    ↓ kutsuu
MT5Service.get_positions_history()
    ↓ iteroi positiot
    ↓ summaa profit, commission, swap, volume
    ↓ palauttaa DailyStats-dataclassin
```

**Kutsuketju:**

1. Sugar muuntaa päivän datetime-väliksi (00:00:00–23:59:59)
2. Sugar kutsuu Service.get_positions_history() päivälle
3. Sugar käy läpi history_positions
4. Sugar summaa: profit, commission, swap, volume
5. Palauttaa DailyStats-dataclassin tuloksineen

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Milloin käyttää

**Käytä `get_daily_stats()`-metodia, kun:**

- Tarvitset täyden päiväkohtaisen erittelyn
- Seuraat komissiokuluja
- Analysoit nettovoittoa kulujen jälkeen
- Päivittäiset tuottoraportit
- Volyymianalyysi

**Älä käytä, kun:**

- Tarvitset vain bruttovoiton (käytä `get_profit()`)
- Tarvitset kauppojen tiedot (käytä `get_deals()`)
- Tarvitset usean päivän tilastot (kutsu useita kertoja)

---

## 🔗 Esimerkit

### Esimerkki 1: tämän päivän täydet tilastot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tämän päivän tilastot
    stats = await sugar.get_daily_stats()

    # Laske nettovoitto
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Päiväraportti {stats.date}:")
    print(f"  Kaupat: {stats.deals_count}")
    print(f"  Volyymi: {stats.volume} lots")
    print(f"  Bruttovoitto: ${stats.profit:.2f}")
    print(f"  Komissio: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Nettovoitto: ${net_profit:.2f}")

# Tuloste:
# Päiväraportti 2026-02-03:
#   Kaupat: 12
#   Volyymi: 1.5 lots
#   Bruttovoitto: $180.50
#   Komissio: $-15.30
#   Swap: $-2.10
#   Nettovoitto: $163.10
```

### Esimerkki 2: vertaile useita päiviä

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae viimeiset 5 päivää
    print("Viimeisten 5 päivän tuotto:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} kauppaa, "
              f"${net:+.2f} netto-P&L")

# Tuloste:
# Viimeisten 5 päivän tuotto:
# 2026-02-03: 12 kauppaa, $+163.10 netto-P&L
# 2026-02-02: 8 kauppaa, $-45.20 netto-P&L
# 2026-02-01: 15 kauppaa, $+220.50 netto-P&L
```

### Esimerkki 3: kuluanalyysi

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Laske kulut per kauppa
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Kuluanalyysi:")
        print(f"  Keskimääräinen komissio per kauppa: ${avg_commission:.2f}")
        print(f"  Kaupankäyntikulut yhteensä: ${total_costs:.2f}")
        print(f"  Kulut % bruttovoitosta: {costs_pct:.1f}%")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: unohtaa, että komissio on negatiivinen**
```python
stats = await sugar.get_daily_stats()

# VIRHE: komissio on jo negatiivinen, älä vähennä uudelleen
net_profit = stats.profit - stats.commission  # VÄÄRIN!

# OIKEIN: komissio on negatiivinen, joten lisää se
net_profit = stats.profit + stats.commission  # OIKEIN
```

**Sudenkuoppa 2: deals_count-arvoa ei tarkisteta**
```python
stats = await sugar.get_daily_stats()

# Keskiarvon laskeminen tarkistamatta nollaa
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError, jos kauppoja ei ole
```

**Ratkaisu:** tarkista aina ensin deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Sudenkuoppa 3: oletus, että historiatiedot ovat olemassa**
```python
# Pyydetään päivää ennen tilin olemassaoloa
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Palauttaa kaikki nollat, ei virhettä
```

**Ratkaisu:** tarkista, onko tietoja
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Ei kauppoja tänä päivänä")
```

---

## Vinkit

**Vinkki 1: nettovoiton laskeva apufunktio**
```python
def calculate_net(stats):
    """Laske nettovoitto DailyStats-oliosta."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Nettovoitto: ${net:.2f}")
```

**Vinkki 2: viikkoyhteenveto**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Kokoa viikon tilastot."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Hae viimeiset 7 päivää
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Viikkoyhteenveto:")
    print(f"  Kauppoja yhteensä: {total_deals}")
    print(f"  Volyymi yhteensä: {total_volume} lots")
    print(f"  Nettovoitto: ${net_profit:.2f}")
```

**Vinkki 3: profit factor -laskenta**
```python
async def profit_factor():
    """Laske profit factor (bruttovoitto / bruttotappio)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Hae tämä kuukausi
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Ei tappiollisia kauppoja")
```

---

## 📚 Katso myös

- [get_deals](get_deals.md) - Hae historialliset kaupat
- [get_profit](get_profit.md) - Hae jakson bruttovoitto
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Kelluva voitto
