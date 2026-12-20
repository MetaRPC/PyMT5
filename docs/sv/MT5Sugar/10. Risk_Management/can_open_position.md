# Kontrollera om en position kan öppnas (`can_open_position`)

> **Sugar-metod:** Validerar om en position kan öppnas med angivna parametrar.

**API-information:**

* **Metod:** `sugar.can_open_position(symbol, volume)`
* **Returnerar:** Tupel med (can_open: bool, reason: str)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolym i lots |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `Tuple[bool, str]` | Första elementet: True om den kan öppnas, annars False. Andra elementet: motiveringssträng ("OK" eller felbeskrivning) |

---

## 🏛️ Grundläggande

**Vad den gör:**

- Validerar ordern före faktisk läggning
- Kontrollerar marginalkrav
- Kontrollerar symbolens tillgänglighet
- Kontrollerar volymbegränsningar
- Returnerar valideringsresultatet med en motivering

**Viktiga beteenden:**

- Simulerar en BUY-order till aktuellt ASK-pris
- Lägger INTE någon faktisk order
- Använder MT5:s order_check-funktion
- Returnerar en tupel (success, message)
- Returkod 0 = OK
- Kod skild från noll = valideringen misslyckades

---

## ⚡ Bakom kulisserna

```
MT5Sugar.can_open_position()
    ↓ anropar
MT5Service.get_symbol_tick(symbol)
    ↓ skapar MrpcMqlTradeRequest (BUY till ASK)
    ↓ omsluter i OrderCheckRequest
    ↓ anropar
MT5Service.check_order(request)
    ↓ anropar
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5-terminalen validerar ordern
    ↓ returnerar (returned_code, comment)
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_tick() för aktuellt pris
2. Sugar skapar MrpcMqlTradeRequest med en BUY-order
3. Sugar omsluter begäran i OrderCheckRequest
4. Sugar anropar Service.check_order()
5. Service vidarebefordrar till Account.order_check()
6. Account skickar en gRPC-begäran om orderkontroll
7. Terminalen validerar orderparametrarna
8. Returnerar resultatet med kod och kommentar
9. Sugar returnerar en tupel (success: bool, reason: str)

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## När du ska använda den

**Använd `can_open_position()` när:**
- Du validerar order före läggning
- Du kontrollerar tillgänglig marginal
- Du gör förhandskontroller i handelssystem
- Du förebygger fel
- Du bygger säkra handelsapplikationer

**Använd den inte när:**
- Du redan är säker på att ordern lyckas
- Prestanda är avgörande (lägger till ett extra anrop)
- Ordervalidering är överflödig
- Du testar med ett demokonto

---

## 🔗 Exempel

### Exempel 1: Validera före öppning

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

    # Kontrollera om den kan öppnas
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validering godkänd: {reason}")

        # Säkert att öppna
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order öppnad: {ticket}")
    else:
        print(f"Kan inte öppna position: {reason}")

# Output:
# Validering godkänd: OK
# Order öppnad: 123456789
```

### Exempel 2: Kontrollera marginal före handel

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

    # Vill öppna en stor position
    desired_volume = 10.0

    # Kontrollera om det är möjligt
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Kan inte öppna {desired_volume} lots: {reason}")

        # Prova en mindre storlek
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Kan öppna {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Öppnad: {ticket}")
                break
    else:
        print(f"Kan öppna hela {desired_volume} lots")

# Output:
# Kan inte öppna 10.0 lots: Check failed: code=1
# Kan öppna 2.0 lots
# Öppnad: 123456789
```

### Exempel 3: Validera flera symboler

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

    # Kontrollera flera symboler
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Kontrollerar vilka symboler som kan handlas:")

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

    print(f"\nHandlingsbara ({len(tradable)}): {tradable}")
    print(f"Ej handlingsbara ({len(not_tradable)}): {not_tradable}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förvänta sig detaljerade felmeddelanden**
```python
# FEL: Motiveringssträngen kanske inte är särskilt beskrivande
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Kan bara vara "Check failed: code=1"
```

**Lösning:** Kontrollera specifika villkor separat
```python
# Kontrollera marginalen separat
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Otillräcklig marginal: behöver ${margin_needed:.2f}, har ${free_margin:.2f}")
```

**Fallgrop 2: Att anta att validering garanterar framgång**
```python
# Valideringen godkändes men ordern kan ändå misslyckas
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Marknadsförhållandena kan ändras mellan kontroll och utförande
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Kan ändå misslyckas
```

**Lösning:** Hantera orderfel
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Ordern misslyckades trots validering: {e}")
```

**Fallgrop 3: Att bara validera BUY-order**
```python
# can_open_position kontrollerar bara BUY-order
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Men du kanske vill öppna SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Lösning:** Valideringen är riktningsoberoende för marginal
```python
# För marginaländamål är valideringen av BUY/SELL likvärdig
# Volym- och marginalkrav är desamma
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Båda riktningarna bör fungera
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Proffstips

**Tips 1: Säker handels-wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Öppna BUY-position med validering."""
    # Validera först
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Kan inte öppna position: {reason}")

    # Öppna positionen
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Användning
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Öppnad: {ticket}")
except ValueError as e:
    print(f"Fel: {e}")
```

**Tips 2: Hitta största handlingsbara volym**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Hitta den största volym som kan öppnas."""
    volume = start_volume

    # Binärsökning efter maximum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Prova hälften
        volume = volume / 2

    return 0.01  # Minimum

# Användning
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Största volym: {max_vol} lots")
```

**Tips 3: Checklista för validering före handel**
```python
async def validate_trade(sugar, symbol, volume):
    """Fullständig ordervalidering."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Kontroll 1: Symbolen finns
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # Kontroll 2: Positionen kan öppnas
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validering misslyckades: {reason}"

    # Kontroll 3: Marginalkontroll
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Otillräcklig marginal: ${margin_needed:.2f} behövs, ${free_margin:.2f} tillgängligt"

    return checks, "Alla kontroller godkända"

# Användning
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validering: {message}")
print(f"Kontroller: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Se även

- [calculate_required_margin](calculate_required_margin.md) - Beräkna nödvändig marginal
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Kontrollera tillgänglig marginal
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Öppna BUY-position
- [calculate_position_size](calculate_position_size.md) - Beräkna säker positionsstorlek
