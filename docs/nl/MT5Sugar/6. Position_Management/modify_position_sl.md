# Alleen de Stop Loss van een positie wijzigen (`modify_position_sl`)

> **Sugar-methode:** handige methode om alleen de Stop Loss van een positie te wijzigen.

**API-informatie:**

* **Methode:** `sugar.modify_position_sl(ticket, sl)`
* **Retourneert:** `True` als het wijzigen lukt, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de positie |
| `sl` | `float` | Ja | - | Nieuwe Stop Loss-prijs |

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

- Wijzigt alleen de Stop Loss-prijs
- Laat de Take Profit ongewijzigd
- Handige wrapper rond `modify_position_sltp()`
- Overzichtelijkere syntaxis voor wijzigingen die alleen de SL betreffen

**Belangrijkste gedrag:**

- De Take Profit blijft ongewijzigd
- Moet het minimale stop level van de broker respecteren
- De SL moet geldig zijn voor de richting van de positie
- Roept intern `modify_position_sltp(ticket, sl=sl, tp=None)` aan

---

## ⚡ Onder de motorkap

```
MT5Sugar.modify_position_sl()
    ↓ roept aan
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ haalt de positie op
MT5Service.get_opened_orders()
    ↓ bouwt OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar roept modify_position_sltp() aan met de parameter sl en tp=None
2. Zie [modify_position_sltp](modify_position_sltp.md) voor de volledige keten
3. De Take Profit-waarde wordt behouden van de huidige positie

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Interne aanroep: `src/pymt5/mt5_sugar.py:1196`

---

## Wanneer te gebruiken

**Gebruik `modify_position_sl()` wanneer:**

- Je alleen de Stop Loss hoeft te wijzigen
- Je trailing stops toepast
- Je de SL naar breakeven verplaatst
- De Take Profit ongewijzigd moet blijven

**Gebruik het niet wanneer:**

- Je zowel de SL als de TP wilt wijzigen (gebruik `modify_position_sltp()`)
- Je alleen de TP wilt wijzigen (gebruik `modify_position_tp()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: SL naar breakeven verplaatsen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie op 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Wacht op 30 pips winst
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Verplaats SL naar breakeven (TP blijft op het oorspronkelijke doel)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL verplaatst naar breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Voorbeeld 2: Stop Loss aanscherpen

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open met een SL van 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Aanvankelijke SL: {initial_sl}")

    # Scherp na enige tijd aan tot 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL aangescherpt tot: {new_sl}")

```

### Voorbeeld 3: eenvoudige trailing stop

```python
async def simple_trailing():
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

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Aanvankelijke SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Laat de stop meelopen
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Verplaats SL alleen omhoog
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL meegelopen tot: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Veelgemaakte fouten

**Fout 1: vergeten dat de TP ongewijzigd blijft**
```python
# Als de positie een TP op 1.0950 had, blijft die op 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP is nog steeds 1.0950, niet verwijderd
```

**Oplossing:** gebruik modify_position_sltp() om ook de TP te wijzigen
```python
# Wijzig beide
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Fout 2: verkeerde SL-richting**
```python
# BUY-positie op 1.0850
ticket = await sugar.buy_market()

# FOUT: SL boven de instapprijs
await sugar.modify_position_sl(ticket, sl=1.0900)  # Verkeerde richting
```

**Oplossing:** onthoud dat bij BUY de SL onder de instap ligt
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**Fout 3: de retourwaarde niet controleren**
```python
# De wijziging kan mislukken (brokerlimieten, enz.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# De SL is mogelijk niet gewijzigd als het is mislukt
```

**Oplossing:** controleer de retourwaarde
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL-wijziging mislukt")
```

---

## Pro-tips

**Tip 1: verwijder de SL door deze op 0 te zetten**
```python
# Verwijder de Stop Loss (behoud de TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tip 2: SL in bulk wijzigen voor alle posities**
```python
# Verplaats alle posities naar breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Verplaats SL naar de instapprijs
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Positie #{pos.ticket} verplaatst naar breakeven")
```

**Tip 3: SL stapsgewijs aanscherpen**
```python
# Scherp de SL geleidelijk aan terwijl de prijs beweegt
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Steeds strakker

for new_sl in stops:
    # Wacht tot de prijs een strakkere SL rechtvaardigt
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL aangescherpt tot {new_sl}")
```

---

## 📚 Zie ook

- [modify_position_tp](modify_position_tp.md) - Alleen de Take Profit wijzigen
- [modify_position_sltp](modify_position_sltp.md) - Zowel de SL als de TP wijzigen
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Openen met SL/TP
- [close_position](close_position.md) - Positie sluiten
