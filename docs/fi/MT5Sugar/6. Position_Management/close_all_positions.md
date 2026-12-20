# Sulje kaikki positiot (`close_all_positions`)

> **Sugar-metodi:** sulkee kaikki avoimet positiot, valinnaisesti symbolin mukaan suodatettuna.

**API-tiedot:**

* **Metodi:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Palauttaa:** suljettujen positioiden määrä (`int`)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Jos annettu, sulkee vain tämän symbolin positiot |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Onnistuneesti suljettujen positioiden määrä |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee kaikki avoimet positiot terminaalista
- Sulkee jokaisen position yksitellen
- Suodattaa valinnaisesti symbolin mukaan
- Jatkaa sulkemista, vaikka osa epäonnistuu

**Keskeinen toiminta:**

- Palauttaa onnistuneesti suljettujen positioiden määrän
- Suodattaa symbolin mukaan, jos se on annettu
- Jatkaa yksittäisten epäonnistumisten jälkeen (virhe kirjataan)
- Turvallinen tyhjälle positiolistalle (palauttaa 0)

---

## ⚡ Konepellin alla

```
MT5Sugar.close_all_positions()
    ↓ hakee kaikki positiot
MT5Service.get_opened_orders()
    ↓ käy läpi ja sulkee jokaisen
MT5Sugar.close_position() (jokaiselle)
    ↓ kutsuu
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders() hakeakseen kaikki positiot
2. Sugar käy läpi position_infos-listan
3. Jos symbolisuodatin on annettu, ohittaa positiot, jotka eivät vastaa symbolia
4. Jokaiselle positiolle kutsuu sisäisesti close_position()-metodia
5. Laskee onnistuneet sulkemiset (joissa close_position palautti True)
6. Jatkaa, vaikka yksittäiset sulkemiset epäonnistuvat (kirjaa virheen)
7. Palauttaa onnistuneiden sulkemisten kokonaismäärän

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Sisäinen sulkeminen: `src/pymt5/mt5_sugar.py:1141`

---

## Milloin käyttää

**Käytä `close_all_positions()`-metodia, kun:**

- Kaupankäyntipäivän/-istunnon lopun siivous
- Hätäpoistuminen kaikista positioista
- Strategian nollaus tai uudelleenkäynnistys
- Koko tilin kattava riskienhallinta

**Älä käytä, kun:**

- Haluat sulkea tietyn position (käytä `close_position()`)
- Tarvitset osittaisia sulkemisia (käytä `close_position_partial()`)
- Haluat pitää osan positioista auki

---

## 🔗 Esimerkit

### Esimerkki 1: sulje kaikki positiot (ilman suodatusta)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa useita positioita
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Avatut positiot: #{ticket1}, #{ticket2}, #{ticket3}")

    # Sulje kaikki positiot
    closed_count = await sugar.close_all_positions()

    print(f"Suljettu {closed_count} positiota")

# Tuloste:
# Avatut positiot: #123456, #123457, #123458
# Suljettu 3 positiota
```

### Esimerkki 2: sulje tietyn symbolin positiot

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Avaa positioita eri symboleilla
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Sulje vain EURUSD-positiot
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Suljettu {eurusd_closed} EURUSD-positiota")
    print("GBPUSD-positio on yhä auki")

# Tuloste:
# Suljettu 2 EURUSD-positiota
# GBPUSD-positio on yhä auki
```

### Esimerkki 3: päivän päätteeksi tehtävä siivous

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kaupankäyntilogiikka päivän aikana...
    # (avaa positioita, seuraa jne.)

    # Klo 17 sulje kaikki positiot
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # klo 17.00

        if now >= close_time:
            print("Päivän päätös – suljetaan kaikki positiot")

            closed_count = await sugar.close_all_positions()
            print(f"Suljettu {closed_count} positiota")

            # Näytä lopullinen saldo
            balance = await sugar.get_balance()
            print(f"Lopullinen saldo: ${balance}")

            break

        await asyncio.sleep(60)  # Tarkista minuutin välein
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: oletus, että kaikki positiot sulkeutuvat**
```python
# Joidenkin positioiden sulkeminen voi epäonnistua
closed = await sugar.close_all_positions()

# Jos sinulla oli 5 positiota, suljettuja voi olla 4 tai 3
# (osa voi epäonnistua markkinatilanteen tms. vuoksi)
```

**Ratkaisu:** tarkista paluuarvo ja varmista tulos
```python
# Hae lukumäärä ennen sulkemista
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Sulje kaikki
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Varoitus: vain {closed_count}/{initial_count} suljettu")
    # Yritä uudelleen tai selvitä syy
```

**Sudenkuoppa 2: positioiden sulkeminen odottavilla toimeksiannoilla**
```python
# close_all_positions() sulkee vain POSITIOT, ei ODOTTAVIA TOIMEKSIANTOJA
await sugar.buy_limit(price=1.0840)  # Odottava toimeksianto
await sugar.buy_market()              # Avoin positio

closed = await sugar.close_all_positions()  # Sulkee vain position
# Odottava toimeksianto on yhä aktiivinen!
```

**Ratkaisu:** peruuta odottavat toimeksiannot erikseen
```python
# Sulje positiot
await sugar.close_all_positions()

# Huomaa: close_all_positions() sulkee vain avoimet positiot; odottaviin
# toimeksiantoihin se ei vaikuta, ja ne on peruutettava service/account-kerroksen kautta.
```

**Sudenkuoppa 3: osittaisten epäonnistumisten käsittelemättä jättäminen**
```python
# Jos 1 viidestä epäonnistuu, et ehkä huomaa sitä
closed = await sugar.close_all_positions()
# Jatkaa hiljaa ja palauttaa 4 eikä 5
```

**Ratkaisu:** kirjaa ja tarkista
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Ei voitu sulkea {initial - closed} positiota")

    # Tarkista, mitkä positiot ovat yhä auki
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Positio #{pos.ticket} on yhä auki")
```

---

## Vinkit

**Vinkki 1: hae kokonaisvoitto ennen sulkemista**
```python
# Tarkista kokonaistulos ennen kaikkien sulkemista
total_profit = await sugar.get_floating_profit()

print(f"Kokonais-P&L: ${total_profit:.2f}")

# Sulje kaikki positiot
closed = await sugar.close_all_positions()

print(f"Suljettu {closed} positiota, P&L ${total_profit:.2f}")
```

**Vinkki 2: sulje symboli kerrallaan järjestyksessä**
```python
# Sulje positiot symboli kerrallaan paremman hallinnan vuoksi
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: suljettu {count} positiota")
    total_closed += count

print(f"Yhteensä suljettu: {total_closed}")
```

**Vinkki 3: yritä uudelleen osittaisen epäonnistumisen jälkeen**
```python
# Yritä sulkea jäljellä olevat positiot uudelleen
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Kaikki positiot suljettu")
        break

    print(f"Yritys {attempt + 1}: suljetaan {remaining} positiota")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Kaikki positiot suljettu")
        break

    await asyncio.sleep(2)  # Odota ennen uutta yritystä
```

---

## 📚 Katso myös

- [close_position](close_position.md) - Sulje tietty positio tiketin perusteella
- [close_position_partial](close_position_partial.md) - Sulje positio osittain
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Hae realisoitumaton kokonaisvoitto
