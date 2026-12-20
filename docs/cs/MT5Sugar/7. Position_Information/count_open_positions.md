# Count Open Positions (`count_open_positions`)

> **Sugar metoda:** Vrací počet otevřených pozic (volitelně filtrovaných podle symbolu).

**Informace o API:**

* **Metoda:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Vrací:** Počet pozic jako celé číslo
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Filtr podle symbolu (None = počítat vše) |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `int` | Počet otevřených pozic (0, pokud žádné nejsou) |

---

## 🏛️ Základy

**Co dělá:**

- Počítá otevřené pozice
- Volitelně filtruje podle symbolu
- Vrací celočíselný počet
- Vrací 0, pokud žádné pozice nejsou

**Klíčové chování:**

- Bez symbolu: počítá VŠECHNY pozice
- Se symbolem: počítá pouze daný symbol
- Porovnávání symbolu rozlišuje velikost písmen
- Vždy vrací celé číslo (nikdy None)

---

## ⚡ Pod kapotou

```
MT5Sugar.count_open_positions()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ počítá len(position_infos)
    ↓ nebo sum(1 for pos if pos.symbol == symbol)
    ↓ vrací počet
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Bez symbolu: vrací len(position_infos)
3. Pokud je zadán symbol: počítá odpovídající pozice
4. Vrací celočíselný počet

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `count_open_positions()`, když:**

- Potřebujete počet pozic
- Omezujete maximální počet pozic
- Sledujete počet pozic
- Statistiky a reporting

**Nepoužívejte, když:**

- Pouze kontrolujete existenci (použijte `has_open_position()`)
- Potřebujete detaily pozice (použijte `get_open_positions()`)
- Potřebujete konkrétní pozici (použijte `get_position_by_ticket()`)

---

## 🔗 Příklady

### Příklad 1: Základní počet pozic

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

    # Spočítat všechny pozice
    total = await sugar.count_open_positions()
    print(f"Celkový počet otevřených pozic: {total}")

    # Spočítat podle symbolu
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Příklad 2: Omezení maximálního počtu pozic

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

    # Kontrola před otevřením
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Otevřena pozice #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Dosažen maximální počet pozic ({max_positions})")
```

### Příklad 3: Limity specifické pro symbol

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

    # Spočítat pozice EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Otevřena pozice {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Dosažen maximální počet pozic {symbol}")
```

---

## Časté chyby

**Chyba 1: Rozlišování velikosti písmen v symbolu**
```python
# CHYBA: Na velikosti písmen symbolu záleží
count = await sugar.count_open_positions("eurusd")
# Vrací 0, pokud jsou pozice "EURUSD"
```

**Řešení:** Používejte symboly velkými písmeny
```python
count = await sugar.count_open_positions("EURUSD")
```

**Chyba 2: Očekávání None místo 0**
```python
# count_open_positions vrací 0, ne None
count = await sugar.count_open_positions()

if count:  # Toto funguje (0 je nepravdivé)
    print("Máme pozice")
```

**Řešení:** Porovnávejte explicitně nebo využijte pravdivostní hodnotu
```python
# Obojí funguje
if count > 0:
    print("Máme pozice")

if count:
    print("Máme pozice")
```

**Chyba 3: Neukládání počtu do mezipaměti**
```python
# Neefektivní: opakované počítání ve smyčce
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Načítá všechny pozice v každé iteraci
        pass
```

**Řešení:** Uložte počet do mezipaměti, pokud kontrolujete vícekrát
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Použít hodnotu z mezipaměti
        pass
```

---

## Profi tipy

**Tip 1: Kontrola volné kapacity pro pozice**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Zjistí, kolik dalších pozic lze otevřít."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Použití
remaining = await get_remaining_capacity(sugar)
print(f"Lze otevřít ještě {remaining} pozic")
```

**Tip 2: Analýza rozložení podle symbolů**
```python
# Analyzovat rozložení pozic napříč symboly
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} pozic")
```

**Tip 3: Čekání, než počet dosáhne cíle**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Čeká, než počet pozic dosáhne očekávané hodnoty."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Dosaženo {current} pozic")
            break

        print(f"Čekání... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Viz také

- [has_open_position](has_open_position.md) - Zkontrolovat, zda pozice existují
- [get_open_positions](get_open_positions.md) - Získat všechny pozice
- [get_positions_by_symbol](get_positions_by_symbol.md) - Získat pozice podle symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Zavřít vše
