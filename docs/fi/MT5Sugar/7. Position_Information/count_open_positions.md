# Laske avoimet positiot (`count_open_positions`)

> **Sugar-metodi:** palauttaa avoimien positioiden määrän (valinnaisesti symbolin mukaan suodatettuna).

**API-tiedot:**

* **Metodi:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Palauttaa:** positioiden määrä kokonaislukuna
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Suodata symbolin mukaan (None = laske kaikki) |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Avoimien positioiden määrä (0, jos ei yhtään) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Laskee avoimet positiot
- Suodattaa valinnaisesti symbolin mukaan
- Palauttaa kokonaislukumäärän
- Palauttaa 0, jos positioita ei ole

**Keskeinen toiminta:**

- Ei symbolia: laskee KAIKKI positiot
- Symbolilla: laskee vain kyseisen symbolin
- Symbolin täsmäytys erottaa isot ja pienet kirjaimet
- Palauttaa aina kokonaisluvun (ei koskaan None)

---

## ⚡ Konepellin alla

```
MT5Sugar.count_open_positions()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ laskee len(position_infos)
    ↓ tai sum(1 for pos if pos.symbol == symbol)
    ↓ palauttaa määrän
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Jos ei symbolia: palauttaa len(position_infos)
3. Jos symboli on annettu: laskee vastaavat positiot
4. Palauttaa kokonaislukumäärän

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `count_open_positions()`-metodia, kun:**

- Tarvitset positioiden määrän
- Rajoitat positioiden enimmäismäärää
- Seuraat positioiden määrää
- Tilastot ja raportointi

**Älä käytä, kun:**

- Tarkistat vain olemassaolon (käytä `has_open_position()`)
- Tarvitset positioiden tiedot (käytä `get_open_positions()`)
- Tarvitset tietyn position (käytä `get_position_by_ticket()`)

---

## 🔗 Esimerkit

### Esimerkki 1: positioiden peruslaskenta

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Laske kaikki positiot
    total = await sugar.count_open_positions()
    print(f"Avoimia positioita yhteensä: {total}")

    # Laske symbolin mukaan
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Esimerkki 2: rajoita positioiden enimmäismäärää

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Tarkista ennen avaamista
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Avattu positio #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Positioiden enimmäismäärä saavutettu ({max_positions})")
```

### Esimerkki 3: symbolikohtaiset rajat

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Laske EURUSD-positiot
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Avattu {symbol}-positio ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol}-positioiden enimmäismäärä saavutettu")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: symboli erottaa isot ja pienet kirjaimet**
```python
# VIRHE: symbolin kirjainkoko vaikuttaa
count = await sugar.count_open_positions("eurusd")
# Palauttaa 0, jos positiot ovat "EURUSD"
```

**Ratkaisu:** käytä isokirjaimisia symboleja
```python
count = await sugar.count_open_positions("EURUSD")
```

**Sudenkuoppa 2: None:n odottaminen 0:n sijaan**
```python
# count_open_positions palauttaa 0, ei None
count = await sugar.count_open_positions()

if count:  # Tämä toimii (0 on falsy)
    print("On positioita")
```

**Ratkaisu:** vertaa eksplisiittisesti tai käytä totuusarvoa
```python
# Molemmat toimivat
if count > 0:
    print("On positioita")

if count:
    print("On positioita")
```

**Sudenkuoppa 3: määrää ei välimuistiteta**
```python
# Tehotonta: laskeminen toistuvasti silmukassa
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Hakee kaikki positiot joka kierroksella
        pass
```

**Ratkaisu:** välimuistita määrä, jos tarkistat useita kertoja
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Käytä välimuistissa olevaa arvoa
        pass
```

---

## Vinkit

**Vinkki 1: positiokapasiteetin tarkistus**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Kerro, kuinka monta positiota voi vielä avata."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Käyttö
remaining = await get_remaining_capacity(sugar)
print(f"Voi avata vielä {remaining} positiota")
```

**Vinkki 2: symbolijakauman analyysi**
```python
# Analysoi positioiden jakautumista symbolien kesken
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positiota")
```

**Vinkki 3: odota, kunnes määrä saavuttaa tavoitteen**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Odota, kunnes positioiden määrä saavuttaa odotetun."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Saavutettu {current} positiota")
            break

        print(f"Odotetaan... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Katso myös

- [has_open_position](has_open_position.md) - Tarkista, onko positioita
- [get_open_positions](get_open_positions.md) - Hae kaikki positiot
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hae symbolin positiot
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Sulje kaikki
