# Kan åbne position (`can_open_position`)

> **Sugar-metode:** Validerer, om en position kan åbnes med angivne parametre.

**API-information:**

* **Metode:** `sugar.can_open_position(symbol, volume)`
* **Returnerer:** Tuple af (can_open: bool, reason: str)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `volume` | `float` | Ja | - | Positionsvolumen i lots |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `Tuple[bool, str]` | Første element: True hvis den kan åbnes, ellers False. Andet element: en reason-streng ("OK" eller en fejlbeskrivelse) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Validerer ordren før den faktiske placering
- Tjekker margin-krav
- Tjekker symbolets tilgængelighed
- Tjekker volumenbegrænsninger
- Returnerer valideringsresultatet med en begrundelse

**Vigtige adfærdstræk:**

- Simulerer en BUY-ordre til den aktuelle ASK-pris
- Placerer IKKE reelt en ordre
- Bruger MT5's order_check-funktion
- Returnerer en tuple (success, message)
- Returkode 0 = OK
- Kode forskellig fra nul = valideringen mislykkedes

---

## ⚡ Under motorhjelmen

```
MT5Sugar.can_open_position()
    ↓ kalder
MT5Service.get_symbol_tick(symbol)
    ↓ opretter MrpcMqlTradeRequest (BUY til ASK)
    ↓ pakker ind i OrderCheckRequest
    ↓ kalder
MT5Service.check_order(request)
    ↓ kalder
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5-terminalen validerer ordren
    ↓ returnerer (returned_code, comment)
```

**Kaldekæde:**

1. Sugar kalder Service.get_symbol_tick() for den aktuelle pris
2. Sugar opretter MrpcMqlTradeRequest med en BUY-ordre
3. Sugar pakker anmodningen ind i OrderCheckRequest
4. Sugar kalder Service.check_order()
5. Service videresender til Account.order_check()
6. Account sender en gRPC-anmodning om ordretjek
7. Terminalen validerer ordreparametrene
8. Returnerer et resultat med kode og comment
9. Sugar returnerer en tuple (success: bool, reason: str)

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Hvornår skal den bruges

**Brug `can_open_position()`, når:**
- Du validerer ordrer før placering
- Du tjekker margin-tilgængelighed
- Du laver preflight-tjek i handelssystemer
- Du forebygger fejl
- Du bygger sikre handelsapplikationer

**Brug den ikke, når:**
- Du allerede er sikker på, at ordren vil lykkes
- Ydelsen er kritisk (tilføjer et ekstra kald)
- Ordrevalidering er overflødig
- Du tester med en demokonto

---

## 🔗 Eksempler

### Eksempel 1: Valider før åbning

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

    # Tjek, om den kan åbnes
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validering bestået: {reason}")

        # Sikkert at åbne
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre åbnet: {ticket}")
    else:
        print(f"Kan ikke åbne position: {reason}")

# Output:
# Validering bestået: OK
# Ordre åbnet: 123456789
```

### Eksempel 2: Tjek margin før handel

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

    # Vil åbne en stor position
    desired_volume = 10.0

    # Tjek, om det er muligt
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Kan ikke åbne {desired_volume} lots: {reason}")

        # Prøv en mindre størrelse
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Kan åbne {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Åbnet: {ticket}")
                break
    else:
        print(f"Kan åbne hele {desired_volume} lots")

# Output:
# Kan ikke åbne 10.0 lots: Check failed: code=1
# Kan åbne 2.0 lots
# Åbnet: 123456789
```

### Eksempel 3: Valider flere symboler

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

    # Tjek flere symboler
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Tjekker hvilke symboler der kan handles:")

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

    print(f"\nHandelbare ({len(tradable)}): {tradable}")
    print(f"Ikke handelbare ({len(not_tradable)}): {not_tradable}")
```

---

## Almindelige faldgruber

**Faldgrube 1: At forvente detaljerede fejlbeskeder**
```python
# FEJL: reason-strengen er måske ikke særlig beskrivende
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Kan blot være "Check failed: code=1"
```

**Løsning:** Tjek specifikke betingelser separat
```python
# Tjek margin separat
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Utilstrækkelig margin: skal bruge ${margin_needed:.2f}, har ${free_margin:.2f}")
```

**Faldgrube 2: At antage, at validering garanterer succes**
```python
# Valideringen bestod, men ordren kan stadig mislykkes
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Markedsforholdene kan ændre sig mellem tjek og udførelse
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Kan stadig mislykkes
```

**Løsning:** Håndter ordrefejl
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Ordren mislykkedes trods validering: {e}")
```

**Faldgrube 3: Kun at validere BUY-ordrer**
```python
# can_open_position tjekker kun BUY-ordrer
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Men du vil måske åbne SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Løsning:** Valideringen er retningsneutral for margin
```python
# Hvad margin angår, er BUY/SELL-validering ens
# Volumen- og margin-krav er de samme
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Begge retninger bør virke
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Pro Tips

**Tip 1: Sikker handels-wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Åbn en BUY-position med validering."""
    # Valider først
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Kan ikke åbne position: {reason}")

    # Åbn position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Brug
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Åbnet: {ticket}")
except ValueError as e:
    print(f"Fejl: {e}")
```

**Tip 2: Find den maksimale handelbare volumen**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Find den maksimale volumen, der kan åbnes."""
    volume = start_volume

    # Binær søgning efter maksimum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Prøv halvdelen
        volume = volume / 2

    return 0.01  # Minimum

# Brug
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maksimal volumen: {max_vol} lots")
```

**Tip 3: Tjekliste til validering før handel**
```python
async def validate_trade(sugar, symbol, volume):
    """Fuldstændig handelsvalidering."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Tjek 1: Symbolet findes
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol ikke tilgængelig"

    # Tjek 2: Positionen kan åbnes
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validering mislykkedes: {reason}"

    # Tjek 3: Margin-tjek
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Utilstrækkelig margin: ${margin_needed:.2f} nødvendig, ${free_margin:.2f} tilgængelig"

    return checks, "Alle tjek bestået"

# Brug
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validering: {message}")
print(f"Tjek: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Se også

- [calculate_required_margin](calculate_required_margin.md) - Beregn den nødvendige margin
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Tjek tilgængelig margin
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Åbn en BUY-position
- [calculate_position_size](calculate_position_size.md) - Beregn en sikker positionsstørrelse
