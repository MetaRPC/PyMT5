# Hent profit efter symbol (`get_profit_by_symbol`)

> **Sugar-metode:** Returnerer den samlede urealiserede profit/tab for et bestemt symbol.

**API-information:**

* **Metode:** `sugar.get_profit_by_symbol(symbol)`
* **Returnerer:** Samlet floating P&L for symbolet som float
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Samlet floating P&L for symbolet i kontovaluta (positiv = profit, negativ = tab) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Summerer profit/tab for alle positioner af det angivne symbol
- Returnerer den samlede urealiserede P&L for det symbol
- Returnerer 0.0, hvis der ikke er positioner for symbolet
- Beregnet i kontovaluta

**Nøgleadfærd:**

- Symbolmatchning skelner mellem store og små bogstaver
- Inkluderer både BUY- og SELL-positioner
- Returnerer 0.0, hvis der ikke er matchende positioner
- Kun floating (urealiseret) P&L

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_profit_by_symbol()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtrerer efter symbol
    ↓ summerer pos.profit hvor pos.symbol == symbol
    ↓ returnerer total
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Sugar filtrerer position_infos efter symbol
3. Summerer pos.profit for matchende positioner
4. Returnerer den samlede sum (0.0 hvis ingen matches)

**Relaterede filer:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `get_profit_by_symbol()`, når:**

- Du overvåger symbolspecifik performance
- Symbolbaseret risikostyring
- Du sammenligner profitabilitet på tværs af symboler
- Symbolfokuserede strategier

**Brug den ikke, når:**

- Du har brug for den samlede profit for alle symboler (brug `get_total_profit()`)
- Du har brug for profit for en bestemt position (brug position.profit)
- Du har brug for realiseret profit (brug history-metoder)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende symbol-P&L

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

    # Hent profit for EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD-profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD-tab: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven eller ingen positioner")
```

### Eksempel 2: Sammenlign symbol-performance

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

    print("Symbol-performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "tab"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ingen positioner")
```

### Eksempel 3: Symbolspecifikt stop loss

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
    max_loss = -50.0  # Luk EURUSD, hvis tabet overstiger $50

    # Åbn EURUSD-positioner
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Overvåger {symbol} for maks. tab ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Maks. tab nået, lukker alle {symbol}-positioner")

            # Luk alle positioner for symbolet
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Lukkede {closed} {symbol}-positioner")
            break

        await asyncio.sleep(5)
```

---

## Almindelige faldgruber

**Faldgrube 1: Symbol skelner mellem store og små bogstaver**
```python
# FEJL: Store/små bogstaver i symbolet betyder noget
profit = await sugar.get_profit_by_symbol("eurusd")
# Returnerer 0.0, hvis positionerne er "EURUSD"
```

**Løsning:** Brug symboler med store bogstaver
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Faldgrube 2: At forvente None i stedet for 0**
```python
# Returnerer 0.0, hvis der ikke er positioner, ikke None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 er falsy
    print("Har profit/tab")
```

**Løsning:** Sammenlign eksplicit
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flad eller ingen positioner")
```

**Faldgrube 3: Ikke at tjekke, om der findes positioner**
```python
# Henter profit for et symbol uden positioner
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Returnerer 0.0, kan ikke skelne mellem:
# 1. Ingen positioner
# 2. Positioner i breakeven
```

**Løsning:** Tjek positionsantallet først
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positioner: ${profit:.2f}")
else:
    print("Ingen XAUUSD-positioner")
```

---

## Pro-tips

**Tip 1: Find det bedst/dårligst performende symbol**
```python
# Hent alle handlede symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Find den bedste performer
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Bedste: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Dårligste: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tip 2: Symboleksponering med P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Hent komplet information om symboleksponering."""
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

# Brug
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tip 3: Luk et symbol, hvis det er tabsgivende**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Luk positioner for symboler med tab > tærskel."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Lukkede {closed} {symbol}-positioner (tab: ${profit:.2f})")
```

---

## 📚 Se også

- [get_total_profit](get_total_profit.md) - Samlet profit for alle symboler
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hent positioner for et symbol
- [count_open_positions](count_open_positions.md) - Tæl efter symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Luk alle for et symbol
