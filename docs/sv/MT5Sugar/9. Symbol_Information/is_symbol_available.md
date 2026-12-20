# Kontrollera om en symbol finns (`is_symbol_available`)

> **Sugar-metod:** Kontrollerar om en trading-symbol finns och är tillgänglig.

**API-information:**

* **Metod:** `sugar.is_symbol_available(symbol)`
* **Returnerar:** Boolean som anger om symbolen finns
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Trading-symbol att kontrollera (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om symbolen finns och är tillgänglig, annars `False` |

---

## 🏛️ Grunderna

**Vad den gör:**

- Kontrollerar om symbolen finns hos brokern
- Verifierar att symbolen för närvarande är tillgänglig
- Snabb validering innan trading
- Returnerar en boolean (True/False)

**Viktiga beteenden:**

- Returnerar False om symbolen inte finns
- Returnerar False om symbolen är inaktiverad
- Symbolnamnet är skiftlägeskänsligt
- Snabb enskild fråga (inte batch)
- Kontrollerar INTE om symbolen går att handla (bara om den finns)

---

## ⚡ Under huven

```
MT5Sugar.is_symbol_available()
    ↓ anropar
MT5Service.symbol_exist(symbol)
    ↓ anropar
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returnerar (exists: bool, _)
```

**Anropskedja:**

1. Sugar anropar Service.symbol_exist() med symbolnamnet
2. Service vidarebefordrar till Account.symbol_exist()
3. Account skickar en gRPC-begäran till terminalen
4. Terminalen kontrollerar om symbolen finns
5. Returnerar en tuple (exists: bool, unknown)
6. Sugar extraherar och returnerar den booleska exists

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## När du ska använda den

**Använd `is_symbol_available()` när du:**

- Validerar användarinmatning innan trading
- Kontrollerar att en symbol finns innan du hämtar information
- Förebygger fel i trading-loopar
- Validerar symboler i konfiguration
- Bygger säkra trading-applikationer

**Undvik den när:**

- Du redan vet att symbolen finns (hoppa över kontrollen)
- Du behöver fullständig symbolinformation (använd `get_symbol_info()`)
- Du listar alla symboler (använd `get_all_symbols()`)
- Symbolen är hårdkodad och känt giltig

---

## 🔗 Exempel

### Exempel 1: Validera en symbol innan trading

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Kontrollera om symbolen finns
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} är tillgänglig")

        # Säkert att handla
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order lagd: {ticket}")
    else:
        print(f"{symbol} är inte tillgänglig hos denna broker")

# Output:
# EURUSD är tillgänglig
# Order lagd: 123456789
```

### Exempel 2: Validera användarinmatning

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Användaren anger en symbol
    user_symbol = input("Ange symbol: ").upper()

    # Validera
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Fel: '{user_symbol}' är inte tillgänglig")
        print("Kontrollera symbolnamnet och försök igen")
        return

    # Fortsätt med en giltig symbol
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Exempelinteraktion:
# Ange symbol: FAKEUSD
# Fel: 'FAKEUSD' är inte tillgänglig
# Kontrollera symbolnamnet och försök igen
```

### Exempel 3: Validera en symbollista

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

    # Användarens bevakningslista
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validera alla symboler
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Giltiga symboler ({len(valid_symbols)}): {valid_symbols}")
    print(f"Ogiltiga symboler ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Giltiga symboler (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Ogiltiga symboler (1): ['FAKEUSD']
```

---

## Vanliga fallgropar

**Fallgrop 1: Skiftlägeskänslighet**
```python
# FEL: Symbolens skiftläge spelar roll
exists = await sugar.is_symbol_available("eurusd")
# Returnerar False om brokern använder "EURUSD"
```

**Lösning:** Använd alltid versaler
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Fallgrop 2: Att anta att tillgänglig betyder handelsbar**
```python
# Symbolen finns men går kanske inte att handla just nu
if await sugar.is_symbol_available("EURUSD"):
    # Symbolen finns, men kan vara:
    # - Marknaden stängd
    # - Trading inaktiverad
    # - Otillräcklig marginal
    await sugar.buy_market("EURUSD", volume=0.1)  # Kan ändå misslyckas
```

**Lösning:** Hantera trading-fel separat
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trading misslyckades: {e}")
```

**Fallgrop 3: Att kontrollera före varje operation**
```python
# Överflödiga kontroller
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Validerar redan

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Validerar också
```

**Lösning:** Kontrollera en gång, fortsätt sedan
```python
# En enda validering
if await sugar.is_symbol_available("EURUSD"):
    # Alla efterföljande anrop kommer att fungera
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Proffstips

**Tips 1: Validera med reservalternativ**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Prova den primära symbolen, fall tillbaka om den är otillgänglig."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} är inte tillgänglig, använder {fallback}")
        return fallback
    else:
        raise ValueError(f"Varken {primary} eller {fallback} är tillgänglig")

# Användning
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tips 2: Hjälpfunktion för batch-validering**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validera flera symboler effektivt."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Användning
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Giltiga: {valid}")
print(f"Ogiltiga: {invalid}")
```

**Tips 3: Säker hämtning av symbol**
```python
async def get_symbol_info_safe(symbol: str):
    """Hämta symbolinformation med existenskontroll."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Användning
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Fick info: {info.name}")
except ValueError as e:
    print(f"Fel: {e}")
```

---

## 📚 Se även

- [get_symbol_info](get_symbol_info.md) - Hämta fullständig symbolinformation
- [get_all_symbols](get_all_symbols.md) - Lista alla tillgängliga symboler
- [get_symbol_digits](get_symbol_digits.md) - Hämta antalet decimaler
