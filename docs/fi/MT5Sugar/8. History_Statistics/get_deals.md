# Hae historialliset kaupat (`get_deals`)

> **Sugar-metodi:** hakee suljetut positiot (kaupat) määritellyltä ajanjaksolta.

**API-tiedot:**

* **Metodi:** `sugar.get_deals(period, from_date, to_date)`
* **Palauttaa:** lista suljettujen positioiden olioita
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Ei | `Period.TODAY` | Ajanjakson enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Ei | `None` | Aloituspäivä (pakollinen, jos period=CUSTOM) |
| `to_date` | `Optional[date]` | Ei | `None` | Lopetuspäivä (pakollinen, jos period=CUSTOM) |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `List` | Lista suljettujen positioiden olioita (tyhjä lista, jos kauppoja ei ole) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee suljetut positiot historiasta
- Tukee ennalta määriteltyjä jaksoja Period-enumin kautta
- Palauttaa position täydet tiedot (ticket, symbol, profit, commission, swap jne.)
- Hakee enintään 10 000 positiota pyyntöä kohti

**Keskeinen toiminta:**

- Käyttää positions_history-tietoa (sisältää profit/commission/swap)
- Lajiteltu avausajan mukaan nousevasti
- Palauttaa tyhjän listan, jos kauppoja ei ole
- CUSTOM-jakso vaatii from_date- ja to_date-arvot

---

## ⚡ Konepellin alla

```
MT5Sugar.get_deals()
    ↓ muuntaa jakson datetime-väliksi
MT5Sugar._get_period_range()
    ↓ kutsuu
MT5Service.get_positions_history()
    ↓ kutsuu
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar muuntaa Period-enumin datetime-väliksi
2. Sugar kutsuu Service.get_positions_history() päivämääräväliltä
3. Service välittää kutsun Account.positions_history()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Palauttaa history_positions-listan (enintään 10 000)

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Mukavuusmetodit

Kaikki nämä metodit kutsuvat sisäisesti `get_deals()`-metodia eri jaksoilla:

```python
# Tämän päivän kaupat
deals = await sugar.get_deals_today()
# Sama kuin: await sugar.get_deals(Period.TODAY)

# Eilisen kaupat
deals = await sugar.get_deals_yesterday()
# Sama kuin: await sugar.get_deals(Period.YESTERDAY)

# Tämän viikon kaupat (maanantaista tähän päivään)
deals = await sugar.get_deals_this_week()
# Sama kuin: await sugar.get_deals(Period.THIS_WEEK)

# Tämän kuukauden kaupat
deals = await sugar.get_deals_this_month()
# Sama kuin: await sugar.get_deals(Period.THIS_MONTH)

# Mukautettu päivämääräväli
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Sama kuin: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Milloin käyttää

**Käytä `get_deals()`-metodia, kun:**

- Analysoit kaupankäyntihistoriaa
- Lasket tilastoja (voittoprosentti, keskimääräinen voitto jne.)
- Tarkastelet menneitä kauppoja
- Rakennat kaupankäyntipäiväkirjaa

**Älä käytä, kun:**

- Tarvitset vain voiton kokonaissumman (käytä `get_profit()`)
- Tarvitset nykyiset avoimet positiot (käytä `get_open_positions()`)
- Tarvitset reaaliaikaista dataa (tämä on historiaa)

---

## 🔗 Esimerkit

### Esimerkki 1: tämän päivän kaupat

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tämän päivän kaupat
    deals = await sugar.get_deals(Period.TODAY)
    # Tai: deals = await sugar.get_deals_today()

    print(f"Tämän päivän kaupat: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Voitto: ${deal.profit:.2f}")

# Tuloste:
# Tämän päivän kaupat: 5
# #123456: EURUSD 0.1 lots, Voitto: $12.50
# #123457: GBPUSD 0.05 lots, Voitto: -$3.20
```

### Esimerkki 2: tämän viikon tuotto

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tämän viikon kaupat
    deals = await sugar.get_deals_this_week()

    if deals:
        # Laske tilastot
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Tämän viikon tuotto:")
        print(f"  Kauppoja yhteensä: {total_trades}")
        print(f"  Voittoprosentti: {win_rate:.1f}%")
        print(f"  P&L yhteensä: ${total_profit:.2f}")
```

### Esimerkki 3: mukautetun päivämäärävälin analyysi

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tammikuun 2024 kaupat
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Tai: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analysoi symbolin mukaan
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Tammikuu 2024 symboleittain:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} kauppaa, ${profit:.2f}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: from_date/to_date puuttuu CUSTOM-jaksolta**
```python
# VIRHE: CUSTOM vaatii päivämäärät
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Ratkaisu:** anna aina päivämäärät CUSTOM-jaksolle
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Sudenkuoppa 2: oletus, että lista ei ole koskaan tyhjä**
```python
# VIRHE: kaatuu, jos kauppoja ei ole
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError, jos tyhjä
```

**Ratkaisu:** tarkista, onko lista tyhjä
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Ei kauppoja tänään")
```

**Sudenkuoppa 3: 10 000 position rajan ylittäminen**
```python
# Hae koko vuoden kaupat
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Palauttaa enintään 10 000 positiota
```

**Ratkaisu:** jaa suuret päivämäärävälit
```python
# Hae kaupat kuukausi kerrallaan suurille väleille
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Vinkit

**Vinkki 1: laske voittoprosentti**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Voittoprosentti: {win_rate:.1f}%")
```

**Vinkki 2: etsi paras/huonoin kauppa**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Paras kauppa: #{best.ticket} ${best.profit:.2f}")
    print(f"Huonoin kauppa: #{worst.ticket} ${worst.profit:.2f}")
```

**Vinkki 3: keskimääräinen voitto per kauppa**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Keskimäärin per kauppa: ${avg_profit:.2f}")
```

---

## 📚 Katso myös

- [get_profit](get_profit.md) - Hae jakson kokonaisvoitto
- [get_daily_stats](get_daily_stats.md) - Kattavat päivätilastot
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Nykyiset positiot
