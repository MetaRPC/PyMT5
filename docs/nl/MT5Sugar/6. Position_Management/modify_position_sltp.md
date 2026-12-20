# SL/TP van een positie wijzigen (`modify_position_sltp`)

> **Sugar-methode:** wijzigt de Stop Loss en/of de Take Profit van een open positie.

**API-informatie:**

* **Methode:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Retourneert:** `True` als het wijzigen lukt, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de positie |
| `sl` | `Optional[float]` | Nee | `None` | Nieuwe Stop Loss-prijs (None om de huidige te behouden) |
| `tp` | `Optional[float]` | Nee | `None` | Nieuwe Take Profit-prijs (None om de huidige te behouden) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als de wijziging lukt (return_code == 10009), anders `False` |

**Veroorzaakt:**
- `ValueError` als de positie met het opgegeven ticket niet wordt gevonden

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de huidige positie op via het ticket
- Wijzigt de Stop Loss en/of de Take Profit
- Behoudt de niet-gewijzigde waarden
- Valideert de wijziging met de terminal

**Belangrijkste gedrag:**

- Geef `None` door om de huidige SL of TP ongewijzigd te laten
- Moet het minimale stop level van de broker respecteren
- SL/TP moet geldig zijn voor de richting van de positie
- Retourneert False als de wijziging is mislukt

---

## ⚡ Onder de motorkap

```
MT5Sugar.modify_position_sltp()
    ↓ haalt de positie op
MT5Service.get_opened_orders()
    ↓ zoekt de positie, behoudt de huidige SL/TP
    ↓ bouwt OrderModifyRequest
MT5Service.modify_order()
    ↓ roept aan
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar haalt alle posities op via Service.get_opened_orders()
2. Sugar zoekt de positie met het overeenkomende ticket
3. Veroorzaakt ValueError als deze niet wordt gevonden
4. Sugar behoudt de huidige SL/TP als de nieuwe waarden None zijn
5. Sugar maakt OrderModifyRequest aan met het ticket en de nieuwe SL/TP
6. Sugar roept Service.modify_order() aan
7. Service stuurt door naar Account.order_modify()
8. Retourneert True als returned_code == 10009, anders False

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Wanneer te gebruiken

**Gebruik `modify_position_sltp()` wanneer:**

- Je de Stop Loss aanpast nadat de positie in winst komt
- Je een Take Profit instelt na het openen van een positie
- Je trailing stop-strategieën toepast
- Je aanpassingen voor risicobeheer doorvoert

**Gebruik het niet wanneer:**

- Je alleen de SL wilt wijzigen (gebruik `modify_position_sl()` voor duidelijkheid)
- Je alleen de TP wilt wijzigen (gebruik `modify_position_tp()` voor duidelijkheid)
- De positie al gesloten is

---

## 🔗 Voorbeelden

### Voorbeeld 1: SL/TP toevoegen aan een bestaande positie

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie zonder SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Positie geopend: #{ticket}")

    # Voeg na het openen SL/TP toe
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss op 1.0800
        tp=1.0950   # Take Profit op 1.0950
    )

    if success:
        print("SL/TP succesvol toegevoegd")
    else:
        print("Kon SL/TP niet toevoegen")

```

### Voorbeeld 2: Stop Loss naar breakeven verplaatsen

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een BUY-positie op 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Aanvankelijke SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Bewaak de positie
    while True:
        current_price = await sugar.get_bid()

        # Verplaats SL naar breakeven bij 30 pips winst
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Verplaats SL naar de instap (breakeven)
                tp=None          # Houd TP ongewijzigd
            )

            if success:
                print("Stop Loss verplaatst naar breakeven")
                break

        await asyncio.sleep(5)

```

### Voorbeeld 3: trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een BUY-positie
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Aanvankelijke SL 50 pips

    # Stel de aanvankelijke SL in
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Laat de stop meelopen
    while True:
        current_price = await sugar.get_bid()

        # Werk de beste prijs bij
        if current_price > best_price:
            best_price = current_price

            # Bereken de nieuwe SL
            new_sl = best_price - trailing_distance

            # Verplaats SL alleen omhoog, nooit omlaag
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL meegelopen tot {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Veelgemaakte fouten

**Fout 1: verkeerde SL/TP-richting**
```python
# BUY-positie geopend op 1.0850
ticket = await sugar.buy_market()

# FOUT: SL boven de instap, TP onder de instap (omgekeerd!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FOUT: SL boven de instap
    tp=1.0800   # FOUT: TP onder de instap
)
# De wijziging zal waarschijnlijk mislukken
```

**Oplossing:** onthoud dat bij BUY de SL onder en de TP boven ligt
```python
# BUY-positie op 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct: SL onder de instap
    tp=1.0950   # Correct: TP boven de instap
)
```

**Fout 2: niet afhandelen dat de positie niet wordt gevonden**
```python
# Positie al gesloten of ongeldig ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Oplossing:** controleer eerst of de positie bestaat
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Positie {ticket} niet gevonden")
```

**Fout 3: SL/TP te dicht bij de huidige prijs**
```python
# De broker vereist een minimaal stop level van 10 pips
bid = await sugar.get_bid()  # 1.0850

# FOUT: SL slechts 2 pips verwijderd (brokerminimum is 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Te dichtbij!
)
# Retourneert False
```

**Oplossing:** respecteer het minimale stop level van de broker
```python
bid = await sugar.get_bid()

# Gebruik minstens het brokerminimum (bijv. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips verwijderd
)
```

---

## Pro-tips

**Tip 1: wijzig alleen wat je nodig hebt**
```python
# Wijzig alleen de SL, houd de TP ongewijzigd
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Wijzig alleen de TP, houd de SL ongewijzigd
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Wijzig beide
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tip 2: verwijder SL/TP door deze op 0 te zetten**
```python
# Verwijder de Stop Loss en de Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tip 3: meerdere posities in bulk wijzigen**
```python
# Wijzig de SL voor alle posities
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Verplaats de SL naar breakeven voor alle winstgevende posities
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Instapprijs
            tp=None
        )
        print(f"Positie #{pos.ticket} verplaatst naar breakeven")
```

---

## 📚 Zie ook

- [modify_position_sl](modify_position_sl.md) - Alleen de Stop Loss wijzigen
- [modify_position_tp](modify_position_tp.md) - Alleen de Take Profit wijzigen
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Openen met SL/TP
- [close_position](close_position.md) - Positie volledig sluiten
