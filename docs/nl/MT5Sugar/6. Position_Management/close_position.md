# Een positie volledig sluiten (`close_position`)

> **Sugar-methode:** sluit een open positie via het ticketnummer in één aanroep.

**API-informatie:**

* **Methode:** `sugar.close_position(ticket: int)`
* **Retourneert:** `True` als het sluiten lukt, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de positie die moet worden gesloten |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als de positie is gesloten (return_code == 10009), anders `False` |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Sluit de volledige positie via het ticketnummer
- Maakt automatisch een tegengestelde marktorder aan (BUY→SELL, SELL→BUY)
- Retourneert een booleaanse succesindicatie
- Controleert de return code van de terminal

**Belangrijkste gedrag:**

- BUY-posities worden gesloten met SELL tegen de BID-prijs
- SELL-posities worden gesloten met BUY tegen de ASK-prijs
- Retourneert False als het sluiten is mislukt (geen exception)
- De positie wordt bij succes uit de terminal verwijderd

---

## ⚡ Onder de motorkap

```
MT5Sugar.close_position()
    ↓ bouwt OrderCloseRequest
MT5Service.close_order()
    ↓ roept aan
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar maakt OrderCloseRequest aan met het ticket
2. Sugar roept Service.close_order() aan
3. Service stuurt door naar Account.order_close()
4. Account verstuurt een gRPC-verzoek naar de terminal
5. De terminal maakt een tegengestelde marktorder aan om de positie te sluiten
6. Sugar controleert return_code == 10009 (TRADE_RETCODE_DONE)
7. Retourneert True bij succes, False bij mislukking

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Wanneer te gebruiken

**Gebruik `close_position()` wanneer:**

- Je een positie volledig wilt sluiten
- Je handmatig winst wilt nemen of verlies wilt beperken
- Je een positie met spoed moet sluiten
- Je aan het eind van een handelssessie posities opruimt

**Gebruik het niet wanneer:**

- Je slechts een deel wilt sluiten (gebruik `close_position_partial()`)
- Je alle posities wilt sluiten (gebruik `close_all_positions()`)
- De positie al gesloten is

---

## 🔗 Voorbeelden

### Voorbeeld 1: een positie eenvoudig sluiten

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Positie geopend: #{ticket}")

    # Sluit de positie
    success = await sugar.close_position(ticket)

    if success:
        print(f"Positie #{ticket} is succesvol gesloten")
    else:
        print(f"Kon positie #{ticket} niet sluiten")
```

### Voorbeeld 2: sluiten met winstcontrole

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie
    ticket = await sugar.buy_market(volume=0.1)

    # Volg de winst
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Huidige winst: ${profit:.2f}")

        # Sluit als winst >= $50 of verlies >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Positie gesloten bij ${profit:.2f}")
                break
            else:
                print("Sluiten mislukt, opnieuw proberen...")

        await asyncio.sleep(5)
```

### Voorbeeld 3: meerdere posities sluiten

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open meerdere posities
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Positie {i+1}: #{ticket}")

    # Sluit elke positie
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Gesloten #{ticket}")
        else:
            print(f"Mislukt #{ticket}")
```

---

## Veelgemaakte fouten

**Fout 1: de retourwaarde niet controleren**
```python
# SLECHT: ervan uitgaan dat sluiten altijd lukt
await sugar.close_position(ticket)
# De positie kan nog open zijn als het sluiten is mislukt!
```

**Oplossing:** controleer altijd de retourwaarde
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Positie {ticket} kon niet worden gesloten")
    # Handel de mislukking af (opnieuw proberen, waarschuwen, enz.)
```

**Fout 2: een al gesloten positie proberen te sluiten**
```python
# Sluit de positie
await sugar.close_position(ticket)

# FOUT: opnieuw proberen te sluiten
await sugar.close_position(ticket)  # Retourneert False
```

**Oplossing:** houd gesloten posities bij
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Later: controleer vóór het sluiten
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Fout 3: marktomstandigheden negeren**
```python
# Markt gesloten in het weekend
success = await sugar.close_position(ticket)  # Retourneert False
```

**Oplossing:** controleer de handelstijden of vang het netjes af
```python
success = await sugar.close_position(ticket)

if not success:
    # Kan komen door gesloten markt, verbindingsprobleem, enz.
    print("Sluiten mislukt - controleer de marktstatus")
```

---

## Pro-tips

**Tip 1: gebruik try-except voor robuustheid**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Positie gesloten")
    else:
        print("Sluiten gaf False terug")

except Exception as e:
    print(f"Uitzondering tijdens het sluiten: {e}")
```

**Tip 2: combineer met een winstcontrole van de positie**
```python
# Haal de uiteindelijke winst op vóór het sluiten
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Gesloten met winst: ${profit:.2f}")
```

**Tip 3: posities sluiten op magic number**
```python
# Haal alle posities op
positions_data = await sugar._service.get_opened_orders()

# Sluit alleen posities met een specifieke magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Magic {magic_to_close} gesloten: #{pos.ticket}")
```

---

## 📚 Zie ook

- [close_all_positions](close_all_positions.md) - Alle open posities sluiten
- [close_position_partial](close_position_partial.md) - Een positie gedeeltelijk sluiten
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Een BUY-positie openen
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Een SELL-positie openen
