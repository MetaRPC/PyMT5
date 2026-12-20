# Hae kelluva kokonaisvoitto (`get_total_profit`)

> **Sugar-metodi:** palauttaa kaikkien avoimien positioiden realisoitumattoman kokonaistuloksen (voitto/tappio).

**API-tiedot:**

* **Metodi:** `sugar.get_total_profit()`
* **Palauttaa:** kelluva P&L yhteensä float-arvona
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Syöteparametrit

Ei mitään

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `float` | Kelluva kokonaistulos (voitto/tappio) tilin valuutassa (positiivinen = voitto, negatiivinen = tappio) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Summaa kaikkien avoimien positioiden voiton/tappion
- Palauttaa realisoitumattoman kokonais-P&L:n
- Palauttaa 0.0, jos positioita ei ole
- Laskettu tilin valuutassa (USD, EUR jne.)

**Keskeinen toiminta:**

- Sisältää KAIKKI avoimet positiot
- Positiivinen = kokonaisvoitto
- Negatiivinen = kokonaistappio
- Palauttaa 0.0, jos positioita ei ole (ei None)
- Vain kelluva (realisoitumaton) P&L

---

## ⚡ Konepellin alla

```
MT5Sugar.get_total_profit()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ summaa kaikki pos.profit-arvot
    ↓ palauttaa summan
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Sugar käy läpi position_infos
3. Summaa pos.profit jokaiselle positiolle
4. Palauttaa kokonaissumman

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `get_total_profit()`-metodia, kun:**

- Seuraat tilin kokonaistuottoa
- Riskienhallinta (sulje kaikki, jos tappio on liian suuri)
- Päivittäinen voiton/tappion seuranta
- Koko tilin P&L-rajat

**Älä käytä, kun:**

- Tarvitset tietyn symbolin voiton (käytä `get_profit_by_symbol()`)
- Tarvitset realisoituneen voiton (käytä historiametodeja)
- Tarvitset floating profit -ominaisuuden (käytä `get_floating_profit()`)

---

## 🔗 Esimerkit

### Esimerkki 1: perus-P&L-tarkistus

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kokonaisvoitto
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Kokonaisvoitto: ${total:.2f}")
    elif total < 0:
        print(f"Kokonaistappio: ${abs(total):.2f}")
    else:
        print("Tasapainossa tai ei positioita")
```

### Esimerkki 2: stop loss kaikille positioille

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Sulje kaikki, jos tappio ylittää $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Nykyinen P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Maksimitappio saavutettu (${total_profit:.2f}), suljetaan kaikki positiot")
            closed = await sugar.close_all_positions()
            print(f"Suljettu {closed} positiota")
            break

        await asyncio.sleep(5)
```

### Esimerkki 3: voittotavoite

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Avaa useita positioita
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Seurataan ${target_profit} kokonaisvoittoa...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Tavoite saavutettu: ${total:.2f}")

            # Sulje kaikki ja lukitse voitto
            await sugar.close_all_positions()
            break

        print(f"Nykyinen: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: sekoittaminen floating_profit-ominaisuuteen**
```python
# Molemmat tekevät saman, mutta eri syntaksilla
total1 = await sugar.get_total_profit()      # Metodi
total2 = await sugar.get_floating_profit()   # Myös metodi (Account_Properties)

# Käytä get_floating_profit() Account_Properties-ryhmästä
```

**Sudenkuoppa 2: None:n odottaminen 0:n sijaan**
```python
# Palauttaa 0.0, jos positioita ei ole, ei None
profit = await sugar.get_total_profit()

if profit:  # 0.0 on falsy, mutta kelvollinen
    print("On voittoa/tappiota")
```

**Ratkaisu:** vertaa eksplisiittisesti
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Ei P&L:ää tai ei positioita")
```

**Sudenkuoppa 3: käyttö realisoituneeseen voittoon**
```python
# VIRHE: get_total_profit() näyttää vain AVOIMET positiot
# Suljettujen positioiden voittoa ei sisällytetä
profit = await sugar.get_total_profit()
# Tämä on vain kelluva (realisoitumaton) voitto
```

**Ratkaisu:** käytä historiametodeja realisoituneeseen voittoon
```python
# Kelluva voitto (avoimet positiot)
floating = await sugar.get_total_profit()

# Realisoitunut voitto (suljettu tänään)
# realized = await sugar.get_profit_today()

print(f"Kelluva: ${floating:.2f}")
# print(f"Realisoitunut: ${realized:.2f}")
```

---

## Vinkit

**Vinkki 1: laske voittoprosentti**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Kelluva P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Vinkki 2: vertaa käytettyyn marginaaliin**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Marginaalin tuotto: {return_on_margin:+.2f}%")
```

**Vinkki 3: kirjaa voiton muutokset**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Kirjaa, jos muutos >= $1
            print(f"P&L muuttui: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Katso myös

- [get_profit_by_symbol](get_profit_by_symbol.md) - Tietyn symbolin voitto
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Sama kuin get_total_profit
- [get_open_positions](get_open_positions.md) - Hae kaikki positiot
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Sulje kaikki
