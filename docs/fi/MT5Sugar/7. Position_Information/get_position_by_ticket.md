# Hae positio tiketin perusteella (`get_position_by_ticket`)

> **Sugar-metodi:** palauttaa tietyn position tiketin numeron perusteella.

**API-tiedot:**

* **Metodi:** `sugar.get_position_by_ticket(ticket)`
* **Palauttaa:** positio-olio tai `None`, jos ei löydy
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Kyllä | - | Haettavan position tiketin numero |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `PositionInfo \| None` | Positio-olio, jos löytyy, `None`, jos ei löydy |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Etsii positiota tietyllä tiketin numerolla
- Palauttaa täydet position tiedot, jos löytyy
- Palauttaa `None`, jos positiota ei löydy
- Käy läpi kaikki avoimet positiot

**Keskeinen toiminta:**

- Palauttaa None (ei poikkeusta), jos ei löydy
- Etsii vain avoimista positioista (ei suljetuista)
- Palauttaa ensimmäisen osuman (tiketit ovat yksilöllisiä)
- Täysi positio-olio kaikilla kentillä

---

## ⚡ Konepellin alla

```
MT5Sugar.get_position_by_ticket()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iteroi position_infos
    ↓ täsmää tiketin
    ↓ palauttaa position tai None
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Sugar käy läpi position_infos-listan
3. Vertaa jokaista pos.ticket-arvoa kohdetikettiin
4. Palauttaa positio-olion osuman kohdalla
5. Palauttaa None, jos osumaa ei löydy

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `get_position_by_ticket()`-metodia, kun:**

- Tarvitset tietyn position tiedot
- Sinulla on tiketin numero aiemmasta operaatiosta
- Tarkistat, onko tietty positio yhä auki
- Seuraat tiettyä kauppaa

**Älä käytä, kun:**

- Tarvitset kaikki positiot (käytä `get_open_positions()`)
- Tarkistat vain olemassaolon (käytä `has_open_position()`)
- Tarvitset positiot symbolin mukaan (käytä `get_positions_by_symbol()`)

---

## 🔗 Esimerkit

### Esimerkki 1: tarkista position tila

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Avaa positio
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Avattu positio #{ticket}")

    # Myöhemmin: hae position tiedot
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Positio löytyi:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Voitto: ${position.profit:.2f}")
    else:
        print(f"Positiota #{ticket} ei löydy (jo suljettu?)")
```

### Esimerkki 2: seuraa positiota tavoitteeseen asti

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Avaa positio
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Seurataan positiota #{ticket}, kunnes voitto on ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Positio suljettu (SL/TP osui tai suljettu manuaalisesti)")
            break

        print(f"Nykyinen voitto: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Tavoite saavutettu, suljetaan positio")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Esimerkki 3: varmista useita positioita

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Avaa useita positioita
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Myöhemmin: varmista, että kaikki ovat yhä auki
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Yhä auki: {len(still_open)}")
    print(f"Suljettu: {len(closed)}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: None:n tarkistamatta jättäminen**
```python
# VIRHE: kaatuu, jos positio on suljettu
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError, jos None
```

**Ratkaisu:** tarkista aina None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Positiota ei löydy")
```

**Sudenkuoppa 2: väärän tiketin käyttö**
```python
# Tiketti toimeksiannon tekemisestä (odottava toimeksianto)
order_ticket = await sugar.buy_limit(price=1.0840)

# VIRHE: odottavan toimeksiannon tiketti != position tiketti
position = await sugar.get_position_by_ticket(order_ticket)
# Palauttaa None, kunnes toimeksianto toteutuu
```

**Ratkaisu:** erota toimeksiannon ja position tiketit toisistaan
```python
# Kun limit-toimeksianto toteutuu, siitä tulee positio SAMALLA tiketillä
order_ticket = await sugar.buy_limit(price=1.0840)

# Odota, että toimeksianto toteutuu...
# Sitten siitä tulee positio
position = await sugar.get_position_by_ticket(order_ticket)
```

**Sudenkuoppa 3: toistuvat kutsut tiukassa silmukassa**
```python
# Tehotonta: kaikkien positioiden hakeminen toistuvasti
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Hakee KAIKKI positiot joka kierroksella
    await asyncio.sleep(0.1)  # 10 kertaa sekunnissa!
```

**Ratkaisu:** käytä kohtuullista kyselyväliä
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Kerran 5 sekunnissa
```

---

## Vinkit

**Vinkki 1: välimuistita position tiedot**

```python
# Vältä toistuvia hakuja
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Käytä välimuistissa olevia tietoja useisiin operaatioihin
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Vinkki 2: seuraa positiota operaatioiden välillä**
```python
# Avaa ja seuraa positiota
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Jonkin ajan kuluttua
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Liikkunut {pips_moved:.1f} pips entrystä")
```

**Vinkki 3: tarkista useita tikettejä kerralla**

```python
async def check_tickets(sugar, tickets):
    """Tarkista useita tikettejä tehokkaasti."""
    # Hae kaikki positiot kerran
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Suodata muistissa
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Käyttö
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Löytyi {len(positions)} / {len(tickets)} positiota")
```

---

## 📚 Katso myös

- [get_open_positions](get_open_positions.md) - Hae kaikki positiot
- [get_positions_by_symbol](get_positions_by_symbol.md) - Suodata symbolin mukaan
- [has_open_position](has_open_position.md) - Tarkista, onko positioita
- [close_position](../6.%20Position_Management/close_position.md) - Sulje positio
