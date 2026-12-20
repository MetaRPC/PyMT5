# Check if Positions Exist (`has_open_position`)

> **Sugar metoda:** Rychlá kontrola, zda jsou otevřené nějaké pozice (volitelně filtrované podle symbolu).

**Informace o API:**

* **Metoda:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Vrací:** `True`, pokud pozice existují, jinak `False`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Filtr podle symbolu (None = kontrolovat libovolný symbol) |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True`, pokud pozice existují (odpovídající filtru), jinak `False` |

---

## 🏛️ Základy

**Co dělá:**

- Kontroluje, zda existují nějaké otevřené pozice
- Volitelně filtruje podle symbolu
- Vrací boolean (True/False)
- Efektivní kontrola bez načítání úplných detailů

**Klíčové chování:**

- Bez symbolu: kontroluje JAKOUKOLIV otevřenou pozici
- Se symbolem: kontroluje pouze pozice pro daný symbol
- Porovnávání symbolu rozlišuje velikost písmen
- Vrací False, pokud nejsou žádné pozice

---

## ⚡ Pod kapotou

```
MT5Sugar.has_open_position()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ kontroluje len(position_infos) > 0
    ↓ nebo any(pos.symbol == symbol)
    ↓ vrací boolean
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Bez symbolu: kontroluje, zda je délka position_infos > 0
3. Pokud je zadán symbol: kontroluje, zda nějaká pozice odpovídá symbolu
4. Vrací True při nalezení, jinak False

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `has_open_position()`, když:**

- Rychlá kontrola existence před operacemi
- Ověření, že před akcí nejsou žádné pozice
- Podmíněná logika založená na pozicích
- Přípravné (pre-flight) kontroly

**Nepoužívejte, když:**

- Potřebujete počet pozic (použijte `count_open_positions()`)
- Potřebujete detaily pozice (použijte `get_open_positions()`)
- Potřebujete konkrétní pozici (použijte `get_position_by_ticket()`)

---

## 🔗 Příklady

### Příklad 1: Kontrola před otevřením

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otevřít pouze pokud nejsou žádné pozice
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Otevřena pozice #{ticket}")
    else:
        print("Již máme otevřené pozice, přeskakuji")
```

### Příklad 2: Kontrola specifická pro symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Zkontrolovat konkrétní symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Pozice EURUSD: {'Ano' if has_eurusd else 'Ne'}")
    print(f"Pozice GBPUSD: {'Ano' if has_gbpusd else 'Ne'}")

    # Otevřít pouze pokud není žádné EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Příklad 3: Čekání, než se vše zavře

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Zavřít všechny pozice
    await sugar.close_all_positions()

    print("Čekám, až se všechny pozice zavřou...")

    # Čekat, dokud nezůstanou žádné pozice
    while await sugar.has_open_position():
        print("Stále máme otevřené pozice...")
        await asyncio.sleep(2)

    print("Všechny pozice zavřeny")
```

---

## Časté chyby

**Chyba 1: Rozlišování velikosti písmen v symbolu**
```python
# CHYBA: Na velikosti písmen symbolu záleží
has_pos = await sugar.has_open_position("eurusd")
# Vrací False, pokud jsou pozice "EURUSD"
```

**Řešení:** Používejte symboly velkými písmeny
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Chyba 2: Záměna s počtem**
```python
# has_open_position vrací bool, ne počet
if await sugar.has_open_position():
    # Nevíme, KOLIK pozic
    pass
```

**Řešení:** Pokud potřebujete číslo, použijte count
```python
count = await sugar.count_open_positions()
print(f"Máme {count} pozic")
```

**Chyba 3: Chybějící await (asynchronní metoda)**
```python
# CHYBA: Zapomenutý await
if sugar.has_open_position():  # Chybí await
    pass
```

**Řešení:** Vždy použijte await u asynchronních metod
```python
if await sugar.has_open_position():
    pass
```

---

## Profi tipy

**Tip 1: Vzor rychlé předběžné kontroly**
```python
# Běžný vzor: kontrola před akcí
if await sugar.has_open_position("EURUSD"):
    print("EURUSD se již obchoduje")
else:
    # Bezpečné otevřít novou pozici
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tip 2: Kontrola více symbolů**
```python
# Efektivně zkontrolovat více symbolů
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: obchoduje se")
    else:
        print(f"{symbol}: bez pozic")
```

**Tip 3: Použití jako aserce**
```python
# Zajistit, že před testem nejsou žádné pozice
assert not await sugar.has_open_position(), "Musí začínat bez pozic"

# Spustit testovací logiku
ticket = await sugar.buy_market(volume=0.01)

# Ověřit, že se pozice otevřela
assert await sugar.has_open_position(), "Pozice by měla být otevřená"
```

---

## 📚 Viz také

- [count_open_positions](count_open_positions.md) - Získat počet pozic
- [get_open_positions](get_open_positions.md) - Získat všechny pozice
- [get_positions_by_symbol](get_positions_by_symbol.md) - Získat pozice podle symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Zavřít vše
