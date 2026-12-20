# Kan de positie worden geopend (`can_open_position`)

> **Sugar-methode:** valideert of een positie met de opgegeven parameters kan worden geopend.

**API-informatie:**

* **Methode:** `sugar.can_open_position(symbol, volume)`
* **Retourneert:** tuple van (can_open: bool, reason: str)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |
| `volume` | `float` | Ja | - | Positievolume in lots |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `Tuple[bool, str]` | Eerste element: True als openen mogelijk is, anders False. Tweede element: reden-string ("OK" of foutbeschrijving) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Valideert de order vóór de daadwerkelijke plaatsing
- Controleert de margevereisten
- Controleert de beschikbaarheid van het symbool
- Controleert de volumebeperkingen
- Retourneert het validatieresultaat met reden

**Belangrijkste gedrag:**

- Simuleert een BUY-order tegen de huidige ASK-prijs
- Plaatst de order NIET daadwerkelijk
- Gebruikt de order_check-functie van MT5
- Retourneert een tuple (success, message)
- Return code 0 = OK
- Code ongelijk aan nul = validatie mislukt

---

## ⚡ Onder de motorkap

```
MT5Sugar.can_open_position()
    ↓ roept aan
MT5Service.get_symbol_tick(symbol)
    ↓ maakt MrpcMqlTradeRequest (BUY tegen ASK)
    ↓ verpakt in OrderCheckRequest
    ↓ roept aan
MT5Service.check_order(request)
    ↓ roept aan
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5-terminal valideert de order
    ↓ retourneert (returned_code, comment)
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_tick() aan voor de huidige prijs
2. Sugar maakt MrpcMqlTradeRequest met een BUY-order
3. Sugar verpakt het verzoek in OrderCheckRequest
4. Sugar roept Service.check_order() aan
5. Service stuurt door naar Account.order_check()
6. Account verstuurt een gRPC-ordercontroleverzoek
7. De terminal valideert de orderparameters
8. Retourneert het resultaat met code en comment
9. Sugar retourneert een tuple (success: bool, reason: str)

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Wanneer te gebruiken

**Gebruik `can_open_position()` wanneer:**
- Je orders valideert vóór plaatsing
- Je de beschikbaarheid van marge controleert
- Voor controles vooraf in handelssystemen
- Voor foutpreventie
- Je veilige handelstoepassingen bouwt

**Gebruik het niet wanneer:**
- Je al zeker weet dat de order slaagt
- Prestaties kritiek zijn (voegt een extra aanroep toe)
- Ordervalidatie overbodig is
- Je test met een demo-account

---

## 🔗 Voorbeelden

### Voorbeeld 1: valideren vóór het openen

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

    # Controleer of openen mogelijk is
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validatie geslaagd: {reason}")

        # Veilig om te openen
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order geopend: {ticket}")
    else:
        print(f"Kan positie niet openen: {reason}")

# Uitvoer:
# Validatie geslaagd: OK
# Order geopend: 123456789
```

### Voorbeeld 2: marge controleren vóór het handelen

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

    # Wil een grote positie openen
    desired_volume = 10.0

    # Controleer of het mogelijk is
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Kan {desired_volume} lots niet openen: {reason}")

        # Probeer een kleinere grootte
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Kan {volume} lots openen")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Geopend: {ticket}")
                break
    else:
        print(f"Kan de volledige {desired_volume} lots openen")

# Uitvoer:
# Kan 10.0 lots niet openen: Check failed: code=1
# Kan 2.0 lots openen
# Geopend: 123456789
```

### Voorbeeld 3: meerdere symbolen valideren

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

    # Controleer meerdere symbolen
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Controleren welke symbolen verhandeld kunnen worden:")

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

    print(f"\nVerhandelbaar ({len(tradable)}): {tradable}")
    print(f"Niet verhandelbaar ({len(not_tradable)}): {not_tradable}")
```

---

## Veelgemaakte fouten

**Fout 1: gedetailleerde foutmeldingen verwachten**
```python
# FOUT: de reden-string is mogelijk niet erg beschrijvend
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Kan simpelweg "Check failed: code=1" zijn
```

**Oplossing:** controleer specifieke voorwaarden apart
```python
# Controleer de marge apart
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Onvoldoende marge: nodig ${margin_needed:.2f}, beschikbaar ${free_margin:.2f}")
```

**Fout 2: aannemen dat validatie succes garandeert**
```python
# Validatie geslaagd maar de order kan nog steeds mislukken
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # De marktomstandigheden kunnen tussen controle en uitvoering veranderen
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Kan nog steeds mislukken
```

**Oplossing:** handel orderfouten af
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order mislukt ondanks validatie: {e}")
```

**Fout 3: alleen BUY-orders valideren**
```python
# can_open_position controleert alleen BUY-orders
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Maar je wilt mogelijk SELL openen
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Oplossing:** de validatie is richtingsonafhankelijk voor marge
```python
# Voor marge is de BUY/SELL-validatie vergelijkbaar
# De volume- en margevereisten zijn gelijk
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Beide richtingen zouden moeten werken
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Pro-tips

**Tip 1: veilige handelswrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Open een BUY-positie met validatie."""
    # Valideer eerst
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Kan positie niet openen: {reason}")

    # Open de positie
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Gebruik
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Geopend: {ticket}")
except ValueError as e:
    print(f"Fout: {e}")
```

**Tip 2: het maximaal verhandelbare volume vinden**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Vind het maximale volume dat kan worden geopend."""
    volume = start_volume

    # Binaire zoekactie naar het maximum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Probeer de helft
        volume = volume / 2

    return 0.01  # Minimum

# Gebruik
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximaal volume: {max_vol} lots")
```

**Tip 3: checklist voor validatie vóór de trade**
```python
async def validate_trade(sugar, symbol, volume):
    """Volledige tradevalidatie."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Controle 1: symbool bestaat
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbool niet beschikbaar"

    # Controle 2: positie kan worden geopend
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validatie mislukt: {reason}"

    # Controle 3: margecontrole
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Onvoldoende marge: ${margin_needed:.2f} nodig, ${free_margin:.2f} beschikbaar"

    return checks, "Alle controles geslaagd"

# Gebruik
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validatie: {message}")
print(f"Controles: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Zie ook

- [calculate_required_margin](calculate_required_margin.md) - Benodigde marge berekenen
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Beschikbare marge controleren
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Een BUY-positie openen
- [calculate_position_size](calculate_position_size.md) - Veilige positiegrootte berekenen
