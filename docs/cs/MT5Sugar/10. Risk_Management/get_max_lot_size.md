# Získání maximální velikosti lotu (`get_max_lot_size`)

> **Sugar metoda:** Vrátí maximální povolenou velikost pozice pro obchodní symbol.

**Informace o API:**

* **Metoda:** `sugar.get_max_lot_size(symbol)`
* **Vrací:** Maximální objem v lots (float)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Maximální objem v lots (např. 100.0 pro většinu forexových párů) |

---

## 🏛️ Základy

**Co dělá:**

- Získá maximální povolenou velikost lotu od brokera
- Omezení specifické pro symbol
- Zásadní pro validaci objemu
- Součást obchodních parametrů symbolu

**Klíčové chování:**

- Vrátí maximum definované brokerem
- Typicky 100.0 lots pro forexové majors
- Může se lišit podle typu symbolu
- Překročení tohoto limitu způsobí odmítnutí pokynu
- Totéž jako SymbolInfo.volume_max

---

## ⚡ Pod kapotou

```
MT5Sugar.get_max_lot_size()
    ↓ volá
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ volá
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ vrátí maximální objem
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_double() s vlastností SYMBOL_VOLUME_MAX
2. Service předá volání na Account.symbol_info_double()
3. Account odešle gRPC požadavek s enumem vlastnosti
4. Terminal získá maximální objem pro symbol
5. Vrátí hodnotu float (maximum lots)

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Kdy použít

**Použijte `get_max_lot_size()`, když:**

- Ověřujete velké velikosti pozic
- Budujete validátory velikosti pozice
- Kontrolujete obchodní limity
- Omezujete vypočítané objemy
- Budujete systémy řízení rizika

**Nepoužívejte, když:**

- Již máte SymbolInfo (použijte info.volume_max)
- Obchodujete malé pozice (nepravděpodobné dosažení limitu)
- Maximum je napevno zapsané a známé
- Neověřujete objemy

---

## 🔗 Příklady

### Příklad 1: Kontrola maximální velikosti lotu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maximální velikosti lotu:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Výstup:
# Maximální velikosti lotu:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Příklad 2: Ověření objemu před obchodováním

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Příliš velké

    # Získání maxima
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"CHYBA: {desired_volume} lots překračuje maximum {max_volume}")
        print(f"Snižuji na maximum: {max_volume}")
        desired_volume = max_volume

    # Nyní bezpečné obchodovat
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Pokyn zadán: {ticket} ({desired_volume} lots)")

# Výstup:
# CHYBA: 150.0 lots překračuje maximum 100.0
# Snižuji na maximum: 100.0
# Pokyn zadán: 123456789 (100.0 lots)
```

### Příklad 3: Omezení vypočítaného objemu

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Výpočet velikosti pozice na základě rizika
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Vysoké riziko
        sl_pips=10  # Těsný SL
    )

    print(f"Vypočítaný objem: {calculated_volume} lots")

    # Získání limitů
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Omezení do rozsahu
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Objem omezen na: {final_volume} lots")

    # Obchod s bezpečným objemem
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Pokyn zadán: {ticket}")

# Výstup:
# Vypočítaný objem: 200.0 lots
# Objem omezen na: 100.0 lots
# Pokyn zadán: 123456789
```

---

## Časté chyby

**Chyba 1: Předpoklad stejného maxima pro všechny symboly**
```python
# CHYBA: Maximum se liší podle symbolu
max_forex = 100.0  # Napevno zapsané pro forex

# Krypto může mít jiné maximum
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Může selhat
```

**Řešení:** Vždy načítejte dynamicky
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Chyba 2: Nekontrolování také minima**
```python
# Kontrola pouze maxima
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Ale minimum může být 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Selže
```

**Řešení:** Kontrolujte min i max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Chyba 3: Překročení o malou zaokrouhlovací chybu**
```python
# Výpočet může mírně překročit kvůli plovoucí desetinné čárce
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Striktní porovnání selže
if calculated > max_vol:
    # Zbytečně zaokrouhlí dolů
```

**Řešení:** Nejprve zaokrouhlete na krok objemu
```python
info = await sugar.get_symbol_info("EURUSD")

# Zaokrouhlení na krok
volume = round(calculated / info.volume_step) * info.volume_step

# Poté omezit
volume = min(volume, info.volume_max)
```

---

## Pro tipy

**Tip 1: Pomocník pro validaci objemu**
```python
async def validate_volume(sugar, symbol, volume):
    """Validace a úprava objemu podle omezení."""
    info = await sugar.get_symbol_info(symbol)

    # Zaokrouhlení na krok
    volume = round(volume / info.volume_step) * info.volume_step

    # Omezení do rozsahu
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Použití
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Upraveno z {desired} na {safe_volume}")
```

**Tip 2: Získání všech objemových omezení**
```python
async def get_volume_constraints(sugar, symbol):
    """Získání všech omezení souvisejících s objemem."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Použití
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Rozsah objemu: {constraints['range']}")
print(f"Krok: {constraints['step']}")
print(f"Možné hodnoty: {constraints['step_count']}")

# Výstup:
# Rozsah objemu: 0.01 - 100.0
# Krok: 0.01
# Možné hodnoty: 9991
```

**Tip 3: Bezpečný kalkulátor objemu**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Výpočet objemu se zajištěním všech omezení."""
    info = await sugar.get_symbol_info(symbol)

    # Zaokrouhlení na krok
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Omezení do rozsahu
    if volume < info.volume_min:
        print(f"Objem {desired_volume} pod minimem {info.volume_min}, používám minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Objem {desired_volume} nad maximem {info.volume_max}, používám maximum")
        volume = info.volume_max

    # Finální validace
    if volume != desired_volume:
        print(f"Upravený objem: {desired_volume} → {volume}")

    return volume

# Použití
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Výstup: Objem 150.0 nad maximem 100.0, používám maximum
# Výstup: Upravený objem: 150.0 → 100.0
```

---

## 📚 Viz také

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Získání kompletních informací o symbolu (včetně volume_max)
- [calculate_position_size](calculate_position_size.md) - Výpočet velikosti pozice s rizikem
- [can_open_position](can_open_position.md) - Ověření, zda lze pozici otevřít
