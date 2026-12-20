# Stäng position helt (`close_position`)

> **Sugar-metod:** Stänger en öppen position via ticketnummer i ett enda anrop.

**API-information:**

* **Metod:** `sugar.close_position(ticket: int)`
* **Returnerar:** `True` om den stängdes framgångsrikt, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer som ska stängas |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om positionen stängdes (return_code == 10009), annars `False` |

---

## 🏛️ Grunderna

**Vad den gör:**

- Stänger hela positionen via ticketnummer
- Skapar automatiskt en marknadsorder i motsatt riktning (BUY→SELL, SELL→BUY)
- Returnerar en boolesk statusindikator
- Validerar returkoden från terminalen

**Viktiga beteenden:**

- BUY-positioner stängs med SELL till BID-pris
- SELL-positioner stängs med BUY till ASK-pris
- Returnerar False om stängningen misslyckades (ingen exception)
- Positionen tas bort från terminalen vid framgång

---

## ⚡ Under huven

```
MT5Sugar.close_position()
    ↓ bygger OrderCloseRequest
MT5Service.close_order()
    ↓ anropar
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar skapar OrderCloseRequest med ticket
2. Sugar anropar Service.close_order()
3. Service vidarebefordrar till Account.order_close()
4. Account skickar en gRPC-begäran till terminalen
5. Terminalen skapar en marknadsorder i motsatt riktning för att stänga positionen
6. Sugar kontrollerar return_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerar True vid framgång, False vid misslyckande

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## När du ska använda den

**Använd `close_position()` när:**

- Du behöver stänga en position helt
- Ta vinst eller begränsa förluster manuellt
- Akut stängning av en position
- Städning i slutet av en handelssession

**Använd den inte när:**

- Du vill göra en delvis stängning (använd `close_position_partial()`)
- Du vill stänga alla positioner (använd `close_all_positions()`)
- Positionen redan är stängd

---

## 🔗 Exempel

### Exempel 1: Grundläggande stängning av en position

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

    # Öppna position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position öppnad: #{ticket}")

    # Stäng position
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} stängdes framgångsrikt")
    else:
        print(f"Misslyckades med att stänga position #{ticket}")
```

### Exempel 2: Stäng med vinstkontroll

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

    # Öppna position
    ticket = await sugar.buy_market(volume=0.1)

    # Övervaka vinst
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Aktuell vinst: ${profit:.2f}")

        # Stäng om vinst >= $50 eller förlust >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position stängd vid ${profit:.2f}")
                break
            else:
                print("Stängningen misslyckades, försöker igen...")

        await asyncio.sleep(5)
```

### Exempel 3: Stäng flera positioner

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

    # Öppna flera positioner
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Stäng varje position
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Stängde #{ticket}")
        else:
            print(f"Misslyckades #{ticket}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att inte kontrollera returvärdet**
```python
# DÅLIGT: Att anta att stängningen alltid lyckas
await sugar.close_position(ticket)
# Positionen kan fortfarande vara öppen om stängningen misslyckades!
```

**Lösning:** Kontrollera alltid returvärdet
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} misslyckades med att stängas")
    # Hantera misslyckandet (försök igen, varna osv.)
```

**Fallgrop 2: Att försöka stänga en redan stängd position**
```python
# Stäng position
await sugar.close_position(ticket)

# FEL: Försöker stänga igen
await sugar.close_position(ticket)  # Returnerar False
```

**Lösning:** Håll reda på stängda positioner
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Senare: kontrollera före stängning
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Fallgrop 3: Att ignorera marknadsförhållanden**
```python
# Marknaden stängd under helgen
success = await sugar.close_position(ticket)  # Returnerar False
```

**Lösning:** Kontrollera marknadens öppettider eller hantera det på ett smidigt sätt
```python
success = await sugar.close_position(ticket)

if not success:
    # Kan vara stängd marknad, anslutningsproblem osv.
    print("Stängningen misslyckades - kontrollera marknadsstatus")
```

---

## Proffstips

**Tips 1: Använd med try-except för robusthet**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position stängd")
    else:
        print("Stängningen returnerade False")

except Exception as e:
    print(f"Exception vid stängning: {e}")
```

**Tips 2: Kombinera med kontroll av positionsvinst**
```python
# Hämta slutlig vinst före stängning
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Stängd med vinst: ${profit:.2f}")
```

**Tips 3: Stäng positioner via magic number**
```python
# Hämta alla positioner
positions_data = await sugar._service.get_opened_orders()

# Stäng endast positioner med ett specifikt magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Stängde magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Se även

- [close_all_positions](close_all_positions.md) - Stäng alla öppna positioner
- [close_position_partial](close_position_partial.md) - Stäng en position delvis
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Öppna BUY-position
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Öppna SELL-position
