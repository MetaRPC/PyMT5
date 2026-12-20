# Lze otevřít pozici (`can_open_position`)

> **Sugar metoda:** Ověří, zda lze otevřít pozici se zadanými parametry.

**Informace o API:**

* **Metoda:** `sugar.can_open_position(symbol, volume)`
* **Vrací:** Dvojici (can_open: bool, reason: str)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |
| `volume` | `float` | Ano | - | Objem pozice v lots |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `Tuple[bool, str]` | První prvek: True, pokud lze otevřít, jinak False. Druhý prvek: řetězec s důvodem ("OK" nebo popis chyby) |

---

## 🏛️ Základy

**Co dělá:**

- Ověří pokyn před skutečným zadáním
- Kontroluje požadavky na marži
- Kontroluje dostupnost symbolu
- Kontroluje objemová omezení
- Vrátí výsledek validace s důvodem

**Klíčové chování:**

- Simuluje pokyn BUY za aktuální cenu ASK
- Pokyn ve skutečnosti NEzadá
- Používá funkci order_check z MT5
- Vrátí dvojici (success, message)
- Návratový kód 0 = OK
- Nenulový kód = validace selhala

---

## ⚡ Pod kapotou

```
MT5Sugar.can_open_position()
    ↓ volá
MT5Service.get_symbol_tick(symbol)
    ↓ vytvoří MrpcMqlTradeRequest (BUY za ASK)
    ↓ zabalí do OrderCheckRequest
    ↓ volá
MT5Service.check_order(request)
    ↓ volá
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal ověří pokyn
    ↓ vrátí (returned_code, comment)
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_tick() pro aktuální cenu
2. Sugar vytvoří MrpcMqlTradeRequest s pokynem BUY
3. Sugar zabalí požadavek do OrderCheckRequest
4. Sugar volá Service.check_order()
5. Service předá volání na Account.order_check()
6. Account odešle gRPC požadavek na kontrolu pokynu
7. Terminal ověří parametry pokynu
8. Vrátí výsledek s kódem a komentářem
9. Sugar vrátí dvojici (success: bool, reason: str)

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Kdy použít

**Použijte `can_open_position()`, když:**
- Ověřujete pokyny před zadáním
- Kontrolujete dostupnost marže
- Provádíte předběžné kontroly v obchodních systémech
- Předcházíte chybám
- Budujete bezpečné obchodní aplikace

**Nepoužívejte, když:**
- Jste si již jistí, že pokyn uspěje
- Výkon je kritický (přidává další volání)
- Validace pokynu je nadbytečná
- Testujete na demo účtu

---

## 🔗 Příklady

### Příklad 1: Ověření před otevřením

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

    symbol = "EURUSD"
    volume = 1.0

    # Kontrola, zda lze otevřít
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validace prošla: {reason}")

        # Bezpečné otevřít
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Pokyn otevřen: {ticket}")
    else:
        print(f"Nelze otevřít pozici: {reason}")

# Výstup:
# Validace prošla: OK
# Pokyn otevřen: 123456789
```

### Příklad 2: Kontrola marže před obchodováním

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Chceme otevřít velkou pozici
    desired_volume = 10.0

    # Kontrola, zda je to možné
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Nelze otevřít {desired_volume} lots: {reason}")

        # Zkusit menší velikost
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Lze otevřít {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Otevřeno: {ticket}")
                break
    else:
        print(f"Lze otevřít celých {desired_volume} lots")

# Výstup:
# Nelze otevřít 10.0 lots: Check failed: code=1
# Lze otevřít 2.0 lots
# Otevřeno: 123456789
```

### Příklad 3: Ověření více symbolů

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kontrola více symbolů
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Kontrola, které symboly lze obchodovat:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nObchodovatelné ({len(tradable)}): {tradable}")
    print(f"Neobchodovatelné ({len(not_tradable)}): {not_tradable}")
```

---

## Časté chyby

**Chyba 1: Očekávání podrobných chybových zpráv**
```python
# CHYBA: Řetězec s důvodem nemusí být příliš popisný
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Může to být jen "Check failed: code=1"
```

**Řešení:** Kontrolujte konkrétní podmínky samostatně
```python
# Kontrola marže samostatně
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Nedostatečná marže: potřeba ${margin_needed:.2f}, k dispozici ${free_margin:.2f}")
```

**Chyba 2: Předpoklad, že validace zaručuje úspěch**
```python
# Validace prošla, ale pokyn přesto může selhat
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Tržní podmínky se mohou mezi kontrolou a provedením změnit
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Přesto může selhat
```

**Řešení:** Ošetřete chyby pokynu
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Pokyn selhal navzdory validaci: {e}")
```

**Chyba 3: Ověřování pouze pokynů BUY**
```python
# can_open_position kontroluje pouze pokyny BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Ale možná chcete otevřít SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Řešení:** Validace je z hlediska marže nezávislá na směru
```python
# Pro účely marže je validace BUY/SELL podobná
# Objem a požadavky na marži jsou stejné
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Oba směry by měly fungovat
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Pro tipy

**Tip 1: Bezpečný wrapper pro obchodování**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Otevření pozice BUY s validací."""
    # Nejprve ověřit
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Nelze otevřít pozici: {reason}")

    # Otevřít pozici
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Použití
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Otevřeno: {ticket}")
except ValueError as e:
    print(f"Chyba: {e}")
```

**Tip 2: Nalezení maximálního obchodovatelného objemu**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Nalezení maximálního objemu, který lze otevřít."""
    volume = start_volume

    # Binární vyhledávání maxima
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Zkusit polovinu
        volume = volume / 2

    return 0.01  # Minimum

# Použití
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximální objem: {max_vol} lots")
```

**Tip 3: Kontrolní seznam validace před obchodem**
```python
async def validate_trade(sugar, symbol, volume):
    """Kompletní validace obchodu."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Kontrola 1: Symbol existuje
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol není dostupný"

    # Kontrola 2: Lze otevřít pozici
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validace selhala: {reason}"

    # Kontrola 3: Kontrola marže
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Nedostatečná marže: potřeba ${margin_needed:.2f}, k dispozici ${free_margin:.2f}"

    return checks, "Všechny kontroly prošly"

# Použití
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validace: {message}")
print(f"Kontroly: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Viz také

- [calculate_required_margin](calculate_required_margin.md) - Výpočet potřebné marže
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Kontrola dostupné marže
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Otevření pozice BUY
- [calculate_position_size](calculate_position_size.md) - Výpočet bezpečné velikosti pozice
