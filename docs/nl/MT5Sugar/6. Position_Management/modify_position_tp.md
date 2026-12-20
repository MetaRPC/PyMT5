# Alleen de Take Profit van een positie wijzigen (`modify_position_tp`)

> **Sugar-methode:** handige methode om alleen de Take Profit van een positie te wijzigen.

**API-informatie:**

* **Methode:** `sugar.modify_position_tp(ticket, tp)`
* **Retourneert:** `True` als het wijzigen lukt, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de positie |
| `tp` | `float` | Ja | - | Nieuwe Take Profit-prijs |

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

- Wijzigt alleen de Take Profit-prijs
- Laat de Stop Loss ongewijzigd
- Handige wrapper rond `modify_position_sltp()`
- Overzichtelijkere syntaxis voor wijzigingen die alleen de TP betreffen

**Belangrijkste gedrag:**

- De Stop Loss blijft ongewijzigd
- Moet het minimale stop level van de broker respecteren
- De TP moet geldig zijn voor de richting van de positie
- Roept intern `modify_position_sltp(ticket, sl=None, tp=tp)` aan

---

## ⚡ Onder de motorkap

```
MT5Sugar.modify_position_tp()
    ↓ roept aan
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ haalt de positie op
MT5Service.get_opened_orders()
    ↓ bouwt OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar roept modify_position_sltp() aan met de parameter tp en sl=None
2. Zie [modify_position_sltp](modify_position_sltp.md) voor de volledige keten
3. De Stop Loss-waarde wordt behouden van de huidige positie

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Interne aanroep: `src/pymt5/mt5_sugar.py:1196`

---

## Wanneer te gebruiken

**Gebruik `modify_position_tp()` wanneer:**

- Je alleen de Take Profit hoeft te wijzigen
- Je het winstdoel verruimt
- Je een TP toevoegt aan een positie zonder TP
- De Stop Loss ongewijzigd moet blijven

**Gebruik het niet wanneer:**

- Je zowel de SL als de TP wilt wijzigen (gebruik `modify_position_sltp()`)
- Je alleen de SL wilt wijzigen (gebruik `modify_position_sl()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: TP aan een positie toevoegen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie zonder TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # In het begin geen TP
    )

    print(f"Positie geopend: #{ticket} met alleen SL")

    # Voeg later een Take Profit toe
    entry = 1.0850
    tp_price = entry + 0.0100  # TP van 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP toegevoegd op {tp_price}")

```

### Voorbeeld 2: het winstdoel verruimen

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open met een conservatieve TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservatieve 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Aanvankelijke TP: {initial_tp} (50 pips)")

    # Verruim de TP als de trend doorzet
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Verruim de TP naar 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP verruimd naar {new_tp} (100 pips)")

```

### Voorbeeld 3: dynamische TP op basis van volatiliteit

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Bereken de TP op basis van de recente prijsbeweging (vereenvoudigd)
    # Gebruik in de praktijk ATR of een andere volatiliteitsmaat
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Stel de TP in op 3x de huidige spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamische TP ingesteld op {tp_price}")
        print(f"TP-afstand: {tp_distance:.5f}")

```

---

## Veelgemaakte fouten

**Fout 1: vergeten dat de SL ongewijzigd blijft**
```python
# Als de positie een SL op 1.0800 had, blijft die op 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL is nog steeds 1.0800, niet verwijderd
```

**Oplossing:** gebruik modify_position_sltp() om ook de SL te wijzigen
```python
# Wijzig beide
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Fout 2: verkeerde TP-richting**
```python
# BUY-positie op 1.0850
ticket = await sugar.buy_market()

# FOUT: TP onder de instapprijs
await sugar.modify_position_tp(ticket, tp=1.0800)  # Verkeerde richting
```

**Oplossing:** onthoud dat bij BUY de TP boven de instap ligt
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**Fout 3: de TP te dichtbij instellen**
```python
# De broker vereist een minimale afstand
bid = await sugar.get_bid()  # 1.0850

# FOUT: TP slechts 2 pips verwijderd (brokerminimum is 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Retourneert False
```

**Oplossing:** respecteer het minimale stop level van de broker
```python
bid = await sugar.get_bid()

# Gebruik minstens het brokerminimum (bijv. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Pro-tips

**Tip 1: verwijder de TP door deze op 0 te zetten**
```python
# Verwijder de Take Profit (behoud de SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tip 2: TP schalen op basis van de positiegrootte**
```python
# Grotere posities = dichterbij liggende TP (minder risico)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Grote positie: conservatieve TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Kleine positie: agressieve TP (100 pips)
        tp = pos.price_open + 0.0100

    # Voor BUY-posities
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tip 3: progressieve TP-aanpassing**
```python
# Verruim de TP naarmate de positie in winst komt
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressieve doelen

for new_tp in tps:
    # Wacht tot de prijs dichter bij de huidige TP komt
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP verruimd naar {new_tp}")
```

---

## 📚 Zie ook

- [modify_position_sl](modify_position_sl.md) - Alleen de Stop Loss wijzigen
- [modify_position_sltp](modify_position_sltp.md) - Zowel de SL als de TP wijzigen
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Openen met SL/TP
- [close_position](close_position.md) - Positie sluiten
