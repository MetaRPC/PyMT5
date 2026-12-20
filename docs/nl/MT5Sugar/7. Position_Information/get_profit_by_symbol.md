# Winst ophalen per symbool (`get_profit_by_symbol`)

> **Sugar-methode:** retourneert de totale niet-gerealiseerde winst/verlies voor een specifiek symbool.

**API-informatie:**

* **Methode:** `sugar.get_profit_by_symbol(symbol)`
* **Retourneert:** totale floating P&L voor het symbool als float
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Totale floating P&L voor het symbool in de accountvaluta (positief = winst, negatief = verlies) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Telt winst/verlies op van alle posities van het opgegeven symbool
- Retourneert de totale niet-gerealiseerde P&L voor dat symbool
- Retourneert 0.0 als er geen posities voor het symbool zijn
- Berekend in de accountvaluta

**Belangrijkste gedrag:**

- Hoofdlettergevoelige symboolvergelijking
- Bevat zowel BUY- als SELL-posities
- Retourneert 0.0 als er geen overeenkomende posities zijn
- Alleen floating (niet-gerealiseerde) P&L

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_profit_by_symbol()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtert op symbool
    ↓ telt pos.profit op waar pos.symbol == symbol
    ↓ retourneert het totaal
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Sugar filtert position_infos op symbool
3. Telt pos.profit op voor overeenkomende posities
4. Retourneert de totale som (0.0 als er geen overeenkomsten zijn)

**Gerelateerde bestanden:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `get_profit_by_symbol()` wanneer:**

- Je de prestatie per symbool bewaakt
- Voor risicobeheer op symboolniveau
- Je de winstgevendheid tussen symbolen vergelijkt
- Voor strategieën gericht op één symbool

**Gebruik het niet wanneer:**

- Je de totale winst voor alle symbolen nodig hebt (gebruik `get_total_profit()`)
- Je de winst voor een specifieke positie nodig hebt (gebruik position.profit)
- Je de gerealiseerde winst nodig hebt (gebruik de history-methodes)

---

## 🔗 Voorbeelden

### Voorbeeld 1: eenvoudige P&L per symbool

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

    # Haal de winst voor EURUSD op
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD-winst: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD-verlies: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven of geen posities")
```

### Voorbeeld 2: prestatie van symbolen vergelijken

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

    print("Prestatie per symbool:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "winst" if profit > 0 else "verlies"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: geen posities")
```

### Voorbeeld 3: Stop Loss per symbool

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
    max_loss = -50.0  # Sluit EURUSD als het verlies $50 overschrijdt

    # Open EURUSD-posities
    await sugar.buy_market(symbol, volume=0.1)

    print(f"{symbol} bewaken op max. verlies ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max. verlies bereikt, alle {symbol}-posities sluiten")

            # Sluit alle posities van het symbool
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} {symbol}-posities gesloten")
            break

        await asyncio.sleep(5)
```

---

## Veelgemaakte fouten

**Fout 1: hoofdlettergevoelig symbool**
```python
# FOUT: hoofdlettergebruik van het symbool is belangrijk
profit = await sugar.get_profit_by_symbol("eurusd")
# Retourneert 0.0 als de posities "EURUSD" zijn
```

**Oplossing:** gebruik symbolen in hoofdletters
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Fout 2: None verwachten in plaats van 0**
```python
# Retourneert 0.0 als er geen posities zijn, niet None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Winst/verlies aanwezig")
```

**Oplossing:** vergelijk expliciet
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat of geen posities")
```

**Fout 3: niet controleren of er posities bestaan**
```python
# De winst ophalen voor een symbool zonder posities
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Retourneert 0.0, kan geen onderscheid maken tussen:
# 1. Geen posities
# 2. Posities op breakeven
```

**Oplossing:** controleer eerst het aantal posities
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posities: ${profit:.2f}")
else:
    print("Geen XAUUSD-posities")
```

---

## Pro-tips

**Tip 1: het best/slechtst presterende symbool vinden**
```python
# Haal alle verhandelde symbolen op
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Vind de beste presteerder
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Beste: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Slechtste: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tip 2: symboolblootstelling met P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Haal volledige informatie over de symboolblootstelling op."""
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

# Gebruik
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tip 3: een symbool sluiten als het verlieslatend is**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Sluit posities voor symbolen met verlies > drempel."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} {symbol}-posities gesloten (verlies: ${profit:.2f})")
```

---

## 📚 Zie ook

- [get_total_profit](get_total_profit.md) - Totale winst van alle symbolen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Posities per symbool ophalen
- [count_open_positions](count_open_positions.md) - Tellen per symbool
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alles sluiten voor een symbool
