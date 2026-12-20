# Get Profit by Symbol (`get_profit_by_symbol`)

> **Sugar metoda:** Vrací celkový nerealizovaný zisk/ztrátu pro konkrétní symbol.

**Informace o API:**

* **Metoda:** `sugar.get_profit_by_symbol(symbol)`
* **Vrací:** Celkový floating P&L pro symbol jako float
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `float` | Celkový floating P&L pro symbol v měně účtu (kladné = zisk, záporné = ztráta) |

---

## 🏛️ Základy

**Co dělá:**

- Sčítá zisk/ztrátu pro všechny pozice daného symbolu
- Vrací celkový nerealizovaný P&L pro daný symbol
- Vrací 0.0, pokud pro symbol nejsou žádné pozice
- Vypočítáno v měně účtu

**Klíčové chování:**

- Porovnávání symbolu rozlišuje velikost písmen
- Zahrnuje pozice BUY i SELL
- Vrací 0.0, pokud nejsou žádné odpovídající pozice
- Pouze floating (nerealizovaný) P&L

---

## ⚡ Pod kapotou

```
MT5Sugar.get_profit_by_symbol()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtruje podle symbolu
    ↓ sčítá pos.profit kde pos.symbol == symbol
    ↓ vrací součet
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Sugar filtruje position_infos podle symbolu
3. Sčítá pos.profit pro odpovídající pozice
4. Vrací celkový součet (0.0, pokud nejsou žádné shody)

**Související soubory:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `get_profit_by_symbol()`, když:**

- Sledujete výkonnost specifickou pro symbol
- Řízení rizik založené na symbolu
- Porovnáváte ziskovost napříč symboly
- Strategie zaměřené na symbol

**Nepoužívejte, když:**

- Potřebujete celkový zisk za všechny symboly (použijte `get_total_profit()`)
- Potřebujete zisk pro konkrétní pozici (použijte position.profit)
- Potřebujete realizovaný zisk (použijte metody historie)

---

## 🔗 Příklady

### Příklad 1: Základní P&L symbolu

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

    # Získat zisk pro EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Zisk EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Ztráta EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD na nule nebo žádné pozice")
```

### Příklad 2: Porovnání výkonnosti symbolů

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

    print("Výkonnost symbolů:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "zisk" if profit > 0 else "ztráta"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: žádné pozice")
```

### Příklad 3: Stop loss specifický pro symbol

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
    max_loss = -50.0  # Zavřít EURUSD, pokud ztráta přesáhne $50

    # Otevřít pozice EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Sleduji {symbol} na maximální ztrátu ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Dosažena maximální ztráta, zavírám všechny pozice {symbol}")

            # Zavřít všechny pozice symbolu
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Zavřeno {closed} pozic {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Časté chyby

**Chyba 1: Rozlišování velikosti písmen v symbolu**
```python
# CHYBA: Na velikosti písmen symbolu záleží
profit = await sugar.get_profit_by_symbol("eurusd")
# Vrací 0.0, pokud jsou pozice "EURUSD"
```

**Řešení:** Používejte symboly velkými písmeny
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Chyba 2: Očekávání None místo 0**
```python
# Vrací 0.0, pokud nejsou žádné pozice, ne None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 je nepravdivé
    print("Máme zisk/ztrátu")
```

**Řešení:** Porovnávejte explicitně
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD na nule nebo žádné pozice")
```

**Chyba 3: Nekontrolování, zda pozice existují**
```python
# Získání zisku pro symbol bez pozic
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Vrací 0.0, nelze rozlišit mezi:
# 1. Žádné pozice
# 2. Pozice na nule
```

**Řešení:** Nejprve zkontrolujte počet pozic
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} pozic: ${profit:.2f}")
else:
    print("Žádné pozice XAUUSD")
```

---

## Profi tipy

**Tip 1: Nalezení nejlépe/nejhůře si vedoucího symbolu**
```python
# Získat všechny obchodované symboly
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Najít nejlepší výsledek
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Nejlepší: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Nejhorší: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tip 2: Expozice symbolu s P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Získá kompletní informace o expozici symbolu."""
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

# Použití
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} poz, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Tip 3: Zavřít symbol, pokud je ztrátový**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Zavře pozice pro symboly se ztrátou > práh."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Zavřeno {closed} pozic {symbol} (ztráta: ${profit:.2f})")
```

---

## 📚 Viz také

- [get_total_profit](get_total_profit.md) - Celkový zisk všech symbolů
- [get_positions_by_symbol](get_positions_by_symbol.md) - Získat pozice symbolu
- [count_open_positions](count_open_positions.md) - Počítat podle symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Zavřít vše pro symbol
