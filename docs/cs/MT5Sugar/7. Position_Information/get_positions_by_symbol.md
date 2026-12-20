# Get Positions by Symbol (`get_positions_by_symbol`)

> **Sugar metoda:** Vrací všechny pozice pro konkrétní symbol.

**Informace o API:**

* **Metoda:** `sugar.get_positions_by_symbol(symbol)`
* **Vrací:** Seznam pozic pro symbol (může být prázdný)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Seznam pozic pro symbol (prázdný seznam, pokud žádné nejsou) |

---

## 🏛️ Základy

**Co dělá:**

- Filtruje všechny otevřené pozice podle symbolu
- Vrací seznam odpovídajících pozic
- Vrací prázdný seznam, pokud nejsou žádné shody
- Porovnávání symbolu rozlišuje velikost písmen

**Klíčové chování:**

- Vrací seznam (může být prázdný)
- Vyžaduje přesnou shodu symbolu
- Zahrnuje pozice BUY i SELL
- Podporuje více pozic pro stejný symbol

---

## ⚡ Pod kapotou

```
MT5Sugar.get_positions_by_symbol()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtruje position_infos
    ↓ pos.symbol == symbol
    ↓ vrací filtrovaný seznam
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Sugar filtruje position_infos podle symbolu
3. Vrací seznam odpovídajících pozic
4. Vrací prázdný seznam, pokud nejsou žádné shody

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `get_positions_by_symbol()`, když:**

- Spravujete pozice pro konkrétní symbol
- Počítáte expozici specifickou pro symbol
- Zavíráte všechny pozice pro symbol
- Strategie zaměřené na symbol

**Nepoužívejte, když:**

- Potřebujete všechny pozice (použijte `get_open_positions()`)
- Potřebujete jen počet (použijte `count_open_positions(symbol)`)
- Pouze kontrolujete existenci (použijte `has_open_position(symbol)`)

---

## 🔗 Příklady

### Příklad 1: Získat pozice EURUSD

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

    # Získat všechny pozice EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Žádné pozice EURUSD")
    else:
        print(f"Pozice EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Výstup:
# Pozice EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Příklad 2: Zavřít všechny pozice symbolu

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

    # Získat všechny pozice GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Zavírám {len(positions)} pozic {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Zavřena #{pos.ticket}")

    print(f"Zavřeno {closed}/{len(positions)} pozic")
```

### Příklad 3: Analýza expozice symbolu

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
        # Vypočítat čistou expozici
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Vypočítat P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Expozice {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Časté chyby

**Chyba 1: Rozlišování velikosti písmen**
```python
# CHYBA: Na velikosti písmen symbolu záleží
positions = await sugar.get_positions_by_symbol("eurusd")
# Vrací [], pokud jsou pozice "EURUSD"
```

**Řešení:** Používejte názvy symbolů velkými písmeny
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# nebo
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Chyba 2: Předpoklad, že seznam nikdy není prázdný**
```python
# CHYBA: Spadne, pokud nejsou žádné pozice
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError, pokud je prázdný
```

**Řešení:** Zkontrolujte, zda je seznam prázdný
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Žádné pozice EURUSD")
```

**Chyba 3: Úprava během iterace**
```python
# CHYBA: Zavírání pozic během iterace
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Seznam se během iterace neaktualizuje
```

**Řešení:** Nejprve posbírejte tickety
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Profi tipy

**Tip 1: Výpočet čisté pozice**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Vypočítat čistou expozici (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Čistý LONG: {net} lots")
elif net < 0:
    print(f"Čistý SHORT: {abs(net)} lots")
else:
    print("Vyrovnáno (zajištěno)")
```

**Tip 2: Nalezení největší pozice**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Největší pozice: #{largest.ticket} ({largest.volume} lots)")
```

**Tip 3: Kontrola všech symbolů najednou**
```python
async def analyze_all_symbols(sugar):
    """Analyzuje expozici pro všechny obchodované symboly."""
    all_positions = await sugar.get_open_positions()

    # Seskupit podle symbolu
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} poz, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Viz také

- [get_open_positions](get_open_positions.md) - Získat všechny pozice
- [get_position_by_ticket](get_position_by_ticket.md) - Získat konkrétní pozici
- [count_open_positions](count_open_positions.md) - Počítat podle symbolu
- [get_profit_by_symbol](get_profit_by_symbol.md) - Zisk symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Zavřít vše pro symbol
