# Hae historiallinen voitto (`get_profit`)

> **Sugar-metodi:** laskee realisoituneen kokonaistuloksen (voitto/tappio) määritellylle ajanjaksolle.

**API-tiedot:**

* **Metodi:** `sugar.get_profit(period, from_date, to_date)`
* **Palauttaa:** kokonaisvoitto float-arvona
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Realisoitunut kokonaistulos (voitto/tappio) tilin valuutassa (positiivinen = voitto, negatiivinen = tappio) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee jakson suljetut positiot
- Summaa profit-kentän kaikista kaupoista
- Palauttaa realisoituneen kokonais-P&L:n
- Palauttaa 0.0, jos kauppoja ei ole

**Keskeinen toiminta:**

- Vain suljetut positiot (realisoitunut voitto)
- Sisältää sekä voitot että tappiot
- EI vähennä komissiota/swapia (käytä get_daily_stats nettoa varten)
- Palauttaa 0.0, jos kauppoja ei ole (ei None)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_profit()
    ↓ kutsuu
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ summaa order.profit kaikista kaupoista
    ↓ palauttaa summan
```

**Kutsuketju:**

1. Sugar kutsuu get_deals()-metodia hakeakseen positiot
2. Sugar summaa order.profit-kentän kaikista positioista
3. Palauttaa kokonaissumman

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Kutsuu get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Mukavuusmetodit

Kaikki nämä metodit kutsuvat sisäisesti `get_profit()`-metodia eri jaksoilla:

```python
# Tämän päivän voitto
profit = await sugar.get_profit_today()
# Sama kuin: await sugar.get_profit(Period.TODAY)

# Tämän viikon voitto (maanantaista tähän päivään)
profit = await sugar.get_profit_this_week()
# Sama kuin: await sugar.get_profit(Period.THIS_WEEK)

# Tämän kuukauden voitto
profit = await sugar.get_profit_this_month()
# Sama kuin: await sugar.get_profit(Period.THIS_MONTH)

# Mukautettu päivämääräväli
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Milloin käyttää

**Käytä `get_profit()`-metodia, kun:**

- Nopea voiton tarkistus jaksolle
- Päivä-/viikko-/kuukausituoton seuranta
- Kannattavuuden vertailu jaksojen välillä
- Tuottoraportit

**Älä käytä, kun:**

- Tarvitset kauppojen tiedot (käytä `get_deals()`)
- Tarvitset komissio-/swap-erittelyn (käytä `get_daily_stats()`)
- Tarvitset kelluvan voiton (käytä `get_total_profit()`)

---

## 🔗 Esimerkit

### Esimerkki 1: tämän päivän tuotto

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tämän päivän voitto
    profit = await sugar.get_profit(Period.TODAY)
    # Tai: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Tämän päivän voitto: ${profit:.2f}")
    elif profit < 0:
        print(f"Tämän päivän tappio: ${abs(profit):.2f}")
    else:
        print("Tasapainossa tai ei kauppoja tänään")

# Tuloste:
# Tämän päivän voitto: $125.50
```

### Esimerkki 2: viikoittaisen edistymisen seuranta

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae tämän viikon voitto
    weekly = await sugar.get_profit_this_week()

    # Hae saldo prosentin laskemiseksi
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Tämän viikon tuotto:")
    print(f"  Voitto: ${weekly:.2f}")
    print(f"  Tuotto: {weekly_pct:+.2f}%")
```

### Esimerkki 3: kuukausien vertailu

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Vertaile viimeisiä 3 kuukautta
    months = [
        ("Tammikuu", date(2024, 1, 1), date(2024, 1, 31)),
        ("Helmikuu", date(2024, 2, 1), date(2024, 2, 29)),
        ("Maaliskuu", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Kuukausituotto:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Tuloste:
# Kuukausituotto:
#   Tammikuu: $+250.30
#   Helmikuu: $-45.20
#   Maaliskuu: $+180.50
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: sekoittaminen kelluvaan voittoon**
```python
# get_profit() = REALISOITUNUT voitto (suljetut positiot)
realized = await sugar.get_profit_today()

# get_total_profit() = KELLUVA voitto (avoimet positiot)
floating = await sugar.get_total_profit()

# Ne ovat eri asioita!
print(f"Realisoitunut: ${realized:.2f}")
print(f"Kelluva: ${floating:.2f}")
```

**Sudenkuoppa 2: None:n odottaminen 0:n sijaan**
```python
# Palauttaa 0.0, jos kauppoja ei ole, ei None
profit = await sugar.get_profit_today()

if profit:  # 0.0 on falsy, mutta kelvollinen
    print("Tuli voittoa/tappiota")
```

**Ratkaisu:** vertaa eksplisiittisesti
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Voitto: ${profit:.2f}")
elif profit < 0:
    print(f"Tappio: ${abs(profit):.2f}")
else:
    print("Ei kauppoja tai tasapainossa")
```

**Sudenkuoppa 3: komissiota/swapia ei oteta huomioon**
```python
# get_profit() summaa vain order.profit-kentän
# Ei vähennä komissiota ja swapia erikseen
profit = await sugar.get_profit_today()
# Tämä on bruttovoitto, ei netto
```

**Ratkaisu:** käytä get_daily_stats erittelyyn
```python
stats = await sugar.get_daily_stats()
print(f"Bruttovoitto: ${stats.total_profit:.2f}")
print(f"Komissio: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Nettovoitto: ${stats.net_profit:.2f}")
```

---

## Vinkit

**Vinkki 1: päivittäinen voittotavoite**
```python
# Aseta päivittäinen voittotavoite
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Tavoite saavutettu: ${profit:.2f}")

    # Lopeta kaupankäynti päiväksi
    await sugar.close_all_positions()
```

**Vinkki 2: vertaile tätä päivää ja eilistä**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Tänään: ${today:.2f}")
print(f"Eilen: ${yesterday:.2f}")
print(f"Muutos: ${change:+.2f}")
```

**Vinkki 3: voitto viikonpäivittäin**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Laske keskimääräinen voitto viikonpäivittäin."""
    from collections import defaultdict

    # Hae viime kuukauden tiedot
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=ma, 6=su
        by_weekday[weekday].append(deal.profit)

    days = ['Ma', 'Ti', 'Ke', 'To', 'Pe', 'La', 'Su']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} ka")
```

---

## 📚 Katso myös

- [get_deals](get_deals.md) - Hae historialliset kaupat (positiot)
- [get_daily_stats](get_daily_stats.md) - Kattavat päivätilastot komissioineen/swapeineen
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Kelluva voitto (avoimet positiot)
