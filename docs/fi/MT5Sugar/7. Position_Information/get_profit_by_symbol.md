# Hae voitto symbolin mukaan (`get_profit_by_symbol`)

> **Sugar-metodi:** palauttaa tietyn symbolin realisoitumattoman kokonaistuloksen (voitto/tappio).

**API-tiedot:**

* **Metodi:** `sugar.get_profit_by_symbol(symbol)`
* **Palauttaa:** symbolin kelluva P&L yhteensä float-arvona
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Symbolin kelluva P&L yhteensä tilin valuutassa (positiivinen = voitto, negatiivinen = tappio) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Summaa kaikkien määritetyn symbolin positioiden voiton/tappion
- Palauttaa kyseisen symbolin realisoitumattoman kokonais-P&L:n
- Palauttaa 0.0, jos symbolilla ei ole positioita
- Laskettu tilin valuutassa

**Keskeinen toiminta:**

- Symbolin täsmäytys erottaa isot ja pienet kirjaimet
- Sisältää sekä BUY- että SELL-positiot
- Palauttaa 0.0, jos vastaavia positioita ei ole
- Vain kelluva (realisoitumaton) P&L

---

## ⚡ Konepellin alla

```
MT5Sugar.get_profit_by_symbol()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ suodattaa symbolin mukaan
    ↓ summaa pos.profit, kun pos.symbol == symbol
    ↓ palauttaa summan
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Sugar suodattaa position_infos symbolin mukaan
3. Summaa pos.profit vastaaville positioille
4. Palauttaa kokonaissumman (0.0, jos osumia ei ole)

**Liittyvät tiedostot:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `get_profit_by_symbol()`-metodia, kun:**

- Seuraat symbolikohtaista tuottoa
- Symbolipohjainen riskienhallinta
- Vertailet kannattavuutta symbolien välillä
- Symboliin keskittyvät strategiat

**Älä käytä, kun:**

- Tarvitset kokonaisvoiton kaikille symboleille (käytä `get_total_profit()`)
- Tarvitset tietyn position voiton (käytä position.profit)
- Tarvitset realisoituneen voiton (käytä historiametodeja)

---

## 🔗 Esimerkit

### Esimerkki 1: symbolin perus-P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae EURUSD:n voitto
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD-voitto: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD-tappio: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD tasapainossa tai ei positioita")
```

### Esimerkki 2: vertaile symbolien tuottoa

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbolien tuotto:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "voitto" if profit > 0 else "tappio"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ei positioita")
```

### Esimerkki 3: symbolikohtainen stop loss

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Sulje EURUSD, jos tappio ylittää $50

    # Avaa EURUSD-positioita
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Seurataan {symbol}, maksimitappio ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Maksimitappio saavutettu, suljetaan kaikki {symbol}-positiot")

            # Sulje kaikki symbolin positiot
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Suljettu {closed} {symbol}-positiota")
            break

        await asyncio.sleep(5)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: symboli erottaa isot ja pienet kirjaimet**
```python
# VIRHE: symbolin kirjainkoko vaikuttaa
profit = await sugar.get_profit_by_symbol("eurusd")
# Palauttaa 0.0, jos positiot ovat "EURUSD"
```

**Ratkaisu:** käytä isokirjaimisia symboleja
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Sudenkuoppa 2: None:n odottaminen 0:n sijaan**
```python
# Palauttaa 0.0, jos positioita ei ole, ei None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 on falsy
    print("On voittoa/tappiota")
```

**Ratkaisu:** vertaa eksplisiittisesti
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD tasapainossa tai ei positioita")
```

**Sudenkuoppa 3: positioiden olemassaoloa ei tarkisteta**
```python
# Voiton hakeminen symbolille, jolla ei ole positioita
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Palauttaa 0.0, ei voi erottaa:
# 1. Ei positioita
# 2. Positiot tasapainossa
```

**Ratkaisu:** tarkista ensin positioiden määrä
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positiota: ${profit:.2f}")
else:
    print("Ei XAUUSD-positioita")
```

---

## Vinkit

**Vinkki 1: etsi parhaiten/huonoiten tuottava symboli**
```python
# Hae kaikki kaupankäydyt symbolit
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Etsi paras suoriutuja
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Paras: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Huonoin: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Vinkki 2: symbolin riski ja P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Hae symbolin täydet riskitiedot."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Käyttö
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Vinkki 3: sulje symboli, jos tappiollinen**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Sulje positiot symboleille, joiden tappio ylittää kynnyksen."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Suljettu {closed} {symbol}-positiota (tappio: ${profit:.2f})")
```

---

## 📚 Katso myös

- [get_total_profit](get_total_profit.md) - Kokonaisvoitto kaikille symboleille
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hae symbolin positiot
- [count_open_positions](count_open_positions.md) - Laske symbolin mukaan
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Sulje kaikki symbolin positiot
