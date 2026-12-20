# Kan åpne posisjon (`can_open_position`)

> **Sugar-metode:** validerer om en posisjon kan åpnes med angitte parametere.

**API-informasjon:**

* **Metode:** `sugar.can_open_position(symbol, volume)`
* **Returverdi:** tuppel med (can_open: bool, reason: str)
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |
| `volume` | `float` | Ja | - | Posisjonsvolum i lot |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `Tuple[bool, str]` | Første element: True hvis den kan åpnes, ellers False. Andre element: årsaksstreng ("OK" eller feilbeskrivelse) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Validerer ordren før den faktisk legges inn
- Sjekker marginkrav
- Sjekker om symbolet er tilgjengelig
- Sjekker volumbegrensninger
- Returnerer valideringsresultat med årsak

**Viktig oppførsel:**

- Simulerer BUY-ordre til gjeldende ASK-pris
- Legger IKKE inn ordren
- Bruker MT5s order_check-funksjon
- Returnerer tuppel (suksess, melding)
- Returkode 0 = OK
- Kode som ikke er null = valideringen feilet

---

## ⚡ Under panseret

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Kallkjede:**

1. Sugar kaller Service.get_symbol_tick() for gjeldende pris
2. Sugar lager MrpcMqlTradeRequest med BUY-ordre
3. Sugar pakker forespørselen inn i OrderCheckRequest
4. Sugar kaller Service.check_order()
5. Service sender videre til Account.order_check()
6. Account sender en gRPC-forespørsel om ordresjekk
7. Terminalen validerer ordreparametrene
8. Returnerer resultat med kode og kommentar
9. Sugar returnerer tuppel (success: bool, reason: str)

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Når du bruker den

**Bruk `can_open_position()` når:**
- du validerer ordre før de legges inn
- du sjekker om margin er tilgjengelig
- du gjør forhåndssjekker i handelssystemer
- du vil unngå feil
- du bygger trygge handelsapplikasjoner

**Ikke bruk den når:**
- du allerede er sikker på at ordren vil lykkes
- ytelse er kritisk (legger til et ekstra kall)
- ordrevalideringen er overflødig
- du tester med demokonto

---

## 🔗 Eksempler

### Eksempel 1: valider før åpning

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

    # Sjekk om den kan åpnes
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validering godkjent: {reason}")

        # Trygt å åpne
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre åpnet: {ticket}")
    else:
        print(f"Kan ikke åpne posisjon: {reason}")

# Utdata:
# Validering godkjent: OK
# Ordre åpnet: 123456789
```

### Eksempel 2: sjekk margin før handel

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

    # Vil åpne stor posisjon
    desired_volume = 10.0

    # Sjekk om det er mulig
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Kan ikke åpne {desired_volume} lot: {reason}")

        # Prøv mindre størrelse
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Kan åpne {volume} lot")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Åpnet: {ticket}")
                break
    else:
        print(f"Kan åpne hele {desired_volume} lot")

# Utdata:
# Kan ikke åpne 10.0 lot: Check failed: code=1
# Kan åpne 2.0 lot
# Åpnet: 123456789
```

### Eksempel 3: valider flere symboler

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

    # Sjekk flere symboler
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Sjekker hvilke symboler som kan handles:")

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

    print(f"\nKan handles ({len(tradable)}): {tradable}")
    print(f"Kan ikke handles ({len(not_tradable)}): {not_tradable}")
```

---

## Vanlige feil

**Feil 1: forvente detaljerte feilmeldinger**
```python
# FEIL: Årsaksstrengen er kanskje ikke særlig beskrivende
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Kan bare være "Check failed: code=1"
```

**Løsning:** sjekk konkrete forhold separat
```python
# Sjekk margin separat
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Utilstrekkelig margin: trenger ${margin_needed:.2f}, har ${free_margin:.2f}")
```

**Feil 2: anta at validering garanterer suksess**
```python
# Valideringen ble godkjent, men ordren kan likevel feile
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Markedsforholdene kan endre seg mellom sjekk og utførelse
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Kan likevel feile
```

**Løsning:** håndter ordrefeil
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Ordren feilet til tross for validering: {e}")
```

**Feil 3: validere bare BUY-ordre**
```python
# can_open_position sjekker bare BUY-ordre
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Men du vil kanskje åpne SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Løsning:** valideringen er retningsuavhengig for margin
```python
# For marginformål er BUY/SELL-validering lik
# Volum- og marginkrav er de samme
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Begge retninger bør fungere
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Tips

**Tips 1: trygg handelsinnpakning**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Åpne BUY-posisjon med validering."""
    # Valider først
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Kan ikke åpne posisjon: {reason}")

    # Åpne posisjon
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Bruk
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Åpnet: {ticket}")
except ValueError as e:
    print(f"Feil: {e}")
```

**Tips 2: finn største volum som kan handles**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Finn største volum som kan åpnes."""
    volume = start_volume

    # Binærsøk etter maksimum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Prøv halvparten
        volume = volume / 2

    return 0.01  # Minimum

# Bruk
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Største volum: {max_vol} lot")
```

**Tips 3: sjekkliste for validering før handel**
```python
async def validate_trade(sugar, symbol, volume):
    """Fullstendig handelsvalidering."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Sjekk 1: Symbolet finnes
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbolet er ikke tilgjengelig"

    # Sjekk 2: Kan åpne posisjon
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validering feilet: {reason}"

    # Sjekk 3: Marginsjekk
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Utilstrekkelig margin: ${margin_needed:.2f} trengs, ${free_margin:.2f} tilgjengelig"

    return checks, "Alle sjekker godkjent"

# Bruk
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validering: {message}")
print(f"Sjekker: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Se også

- [calculate_required_margin](calculate_required_margin.md) — beregn margin som trengs
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — sjekk tilgjengelig margin
- [buy_market](../4.%20Simple_Trading/buy_market.md) — åpne BUY-posisjon
- [calculate_position_size](calculate_position_size.md) — beregn trygg posisjonsstørrelse
