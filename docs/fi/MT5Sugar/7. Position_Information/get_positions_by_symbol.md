# Hae positiot symbolin mukaan (`get_positions_by_symbol`)

> **Sugar-metodi:** palauttaa kaikki tietyn symbolin positiot.

**API-tiedot:**

* **Metodi:** `sugar.get_positions_by_symbol(symbol)`
* **Palauttaa:** lista symbolin positioista (voi olla tyhjä)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `list[PositionInfo]` | Lista symbolin positioista (tyhjä lista, jos ei yhtään) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Suodattaa kaikki avoimet positiot symbolin mukaan
- Palauttaa listan vastaavista positioista
- Palauttaa tyhjän listan, jos osumia ei ole
- Symbolin täsmäytys erottaa isot ja pienet kirjaimet

**Keskeinen toiminta:**

- Palauttaa listan (voi olla tyhjä)
- Vaatii symbolin tarkan täsmäyksen
- Sisältää sekä BUY- että SELL-positiot
- Tukee useita positioita samalle symbolille

---

## ⚡ Konepellin alla

```
MT5Sugar.get_positions_by_symbol()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ suodattaa position_infos
    ↓ pos.symbol == symbol
    ↓ palauttaa suodatetun listan
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Sugar suodattaa position_infos symbolin mukaan
3. Palauttaa listan vastaavista positioista
4. Palauttaa tyhjän listan, jos osumia ei ole

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `get_positions_by_symbol()`-metodia, kun:**

- Hallitset tietyn symbolin positioita
- Lasket symbolikohtaista riskiä
- Suljet kaikki symbolin positiot
- Symboliin keskittyvät strategiat

**Älä käytä, kun:**

- Tarvitset kaikki positiot (käytä `get_open_positions()`)
- Tarvitset vain määrän (käytä `count_open_positions(symbol)`)
- Tarkistat vain olemassaolon (käytä `has_open_position(symbol)`)

---

## 🔗 Esimerkit

### Esimerkki 1: hae EURUSD-positiot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kaikki EURUSD-positiot
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Ei EURUSD-positioita")
    else:
        print(f"EURUSD-positioita: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Tuloste:
# EURUSD-positioita: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Esimerkki 2: sulje kaikki symbolin positiot

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Hae kaikki GBPUSD-positiot
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Suljetaan {len(positions)} {symbol}-positiota...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Suljettu #{pos.ticket}")

    print(f"Suljettu {closed}/{len(positions)} positiota")
```

### Esimerkki 3: symbolin riskianalyysi

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Laske nettoriski
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Laske P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol}-riski:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: kirjainkoon merkitys**
```python
# VIRHE: symbolin kirjainkoko vaikuttaa
positions = await sugar.get_positions_by_symbol("eurusd")
# Palauttaa [], jos positiot ovat "EURUSD"
```

**Ratkaisu:** käytä isokirjaimisia symbolin nimiä
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# tai
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Sudenkuoppa 2: oletus, että lista ei ole koskaan tyhjä**
```python
# VIRHE: kaatuu, jos positioita ei ole
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError, jos tyhjä
```

**Ratkaisu:** tarkista, onko lista tyhjä
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Ei EURUSD-positioita")
```

**Sudenkuoppa 3: muokkaaminen iteroinnin aikana**
```python
# VIRHE: positioiden sulkeminen iteroinnin aikana
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Lista ei päivity iteroinnin aikana
```

**Ratkaisu:** kerää tiketit ensin
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Vinkit

**Vinkki 1: laske nettopositio**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Laske nettoriski (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Tasapainossa (suojattu)")
```

**Vinkki 2: etsi suurin positio**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Suurin positio: #{largest.ticket} ({largest.volume} lots)")
```

**Vinkki 3: tarkista kaikki symbolit kerralla**
```python
async def analyze_all_symbols(sugar):
    """Analysoi riskiä kaikille kaupankäydyille symboleille."""
    all_positions = await sugar.get_open_positions()

    # Ryhmittele symbolin mukaan
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Katso myös

- [get_open_positions](get_open_positions.md) - Hae kaikki positiot
- [get_position_by_ticket](get_position_by_ticket.md) - Hae tietty positio
- [count_open_positions](count_open_positions.md) - Laske symbolin mukaan
- [get_profit_by_symbol](get_profit_by_symbol.md) - Symbolin voitto
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Sulje kaikki symbolin positiot
