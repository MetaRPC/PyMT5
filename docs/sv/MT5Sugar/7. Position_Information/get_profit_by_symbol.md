# Hämta vinst per symbol (`get_profit_by_symbol`)

> **Sugar-metod:** Returnerar total orealiserad vinst/förlust för en specifik symbol.

**API-information:**

* **Metod:** `sugar.get_profit_by_symbol(symbol)`
* **Returnerar:** Total flytande P&L för symbolen som float
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Krävs | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `float` | Total flytande P&L för symbolen i kontovalutan (positivt = vinst, negativt = förlust) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Summerar vinst/förlust för alla positioner med den angivna symbolen
- Returnerar total orealiserad P&L för den symbolen
- Returnerar 0.0 om inga positioner finns för symbolen
- Beräknas i kontovalutan

**Viktiga beteenden:**

- Skiftlägeskänslig symbolmatchning
- Inkluderar både BUY- och SELL-positioner
- Returnerar 0.0 om inga matchande positioner finns
- Endast flytande (orealiserad) P&L

---

## ⚡ Under huven

```
MT5Sugar.get_profit_by_symbol()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtrerar efter symbol
    ↓ summerar pos.profit där pos.symbol == symbol
    ↓ returnerar totalen
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Sugar filtrerar position_infos efter symbol
3. Summerar pos.profit för matchande positioner
4. Returnerar totalsumman (0.0 om inga träffar)

**Relaterade filer:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `get_profit_by_symbol()` när:**

- Du övervakar symbolspecifik prestanda
- Symbolbaserad riskhantering
- Du jämför lönsamhet mellan symboler
- Symbolfokuserade strategier

**Använd den inte när:**

- Du behöver total vinst för alla symboler (använd `get_total_profit()`)
- Du behöver vinst för en specifik position (använd position.profit)
- Du behöver realiserad vinst (använd historikmetoder)

---

## 🔗 Exempel

### Exempel 1: Grundläggande P&L per symbol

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

    # Hämta vinst för EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD-vinst: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD-förlust: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD på noll eller inga positioner")
```

### Exempel 2: Jämför symbolprestanda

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

    print("Symbolprestanda:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "vinst" if profit > 0 else "förlust"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: inga positioner")
```

### Exempel 3: Symbolspecifik stop loss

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
    max_loss = -50.0  # Stäng EURUSD om förlusten överstiger $50

    # Öppna EURUSD-positioner
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Övervakar {symbol} för maxförlust ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Maxförlust uppnådd, stänger alla {symbol}-positioner")

            # Stäng alla positioner för symbolen
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Stängde {closed} {symbol}-positioner")
            break

        await asyncio.sleep(5)
```

---

## Vanliga fallgropar

**Fallgrop 1: Skiftlägeskänslig symbol**
```python
# FEL: Symbolens skiftläge spelar roll
profit = await sugar.get_profit_by_symbol("eurusd")
# Returnerar 0.0 om positionerna är "EURUSD"
```

**Lösning:** Använd symboler med versaler
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Fallgrop 2: Förvänta sig None i stället för 0**
```python
# Returnerar 0.0 om inga positioner finns, inte None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 är falskt
    print("Har vinst/förlust")
```

**Lösning:** Jämför uttryckligen
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat eller inga positioner")
```

**Fallgrop 3: Att inte kontrollera om positioner finns**
```python
# Hämta vinst för en symbol utan positioner
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Returnerar 0.0, går inte att skilja mellan:
# 1. Inga positioner
# 2. Positioner på noll
```

**Lösning:** Kontrollera positionsantalet först
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positioner: ${profit:.2f}")
else:
    print("Inga XAUUSD-positioner")
```

---

## Proffstips

**Tips 1: Hitta bäst/sämst presterande symbol**
```python
# Hämta alla handlade symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Hitta den bäst presterande
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Bäst: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Sämst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tips 2: Symbolexponering med P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Hämta fullständig information om symbolexponering."""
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

# Användning
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tips 3: Stäng en symbol om den är olönsam**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Stäng positioner för symboler med förlust > tröskel."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Stängde {closed} {symbol}-positioner (förlust: ${profit:.2f})")
```

---

## 📚 Se även

- [get_total_profit](get_total_profit.md) - Total vinst för alla symboler
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hämta positioner för en symbol
- [count_open_positions](count_open_positions.md) - Räkna efter symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Stäng alla för en symbol
