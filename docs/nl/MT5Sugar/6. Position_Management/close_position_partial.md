# Een positie gedeeltelijk sluiten (`close_position_partial`)

> **Sugar-methode:** sluit een deel van een positie volgens het opgegeven volume.

**API-informatie:**

* **Methode:** `sugar.close_position_partial(ticket, volume)`
* **Retourneert:** `True` als het gedeeltelijk sluiten lukt, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer van de positie |
| `volume` | `float` | Ja | - | Te sluiten volume (moet kleiner zijn dan het positievolume) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als het gedeeltelijk sluiten lukt (return_code == 10009), anders `False` |

**Veroorzaakt:**

- `ValueError` als de positie niet wordt gevonden
- `ValueError` als volume >= positievolume

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Sluit het opgegeven volume van een open positie
- Het resterende volume blijft als de oorspronkelijke positie
- Maakt een tegengestelde marktorder aan voor het opgegeven volume
- Het oorspronkelijke positieticket blijft behouden met een verlaagd volume

**Belangrijkste gedrag:**

- Het volume moet kleiner zijn dan het positievolume
- BUY-posities: sluiten met SELL tegen de BID-prijs
- SELL-posities: sluiten met BUY tegen de ASK-prijs
- De resterende positie behoudt hetzelfde ticketnummer
- Gebruikt standaard 10 points slippage

---

## ⚡ Onder de motorkap

```
MT5Sugar.close_position_partial()
    ↓ haalt de positie op
MT5Service.get_opened_orders()
    ↓ valideert volume < position.volume
    ↓ bepaalt het tegengestelde ordertype
    ↓ haalt de huidige prijs op
MT5Service.get_symbol_tick()
    ↓ bouwt OrderSendRequest (tegengestelde richting)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar haalt alle posities op om het overeenkomende ticket te vinden
2. Veroorzaakt ValueError als de positie niet wordt gevonden
3. Valideert volume < position.volume (veroorzaakt een fout als >=)
4. Bepaalt het tegengestelde ordertype (BUY→SELL, SELL→BUY)
5. Haalt de huidige tickprijs op (BID voor SELL, ASK voor BUY)
6. Maakt OrderSendRequest aan met de tegengestelde bewerking en het gedeeltelijke volume
7. Verstuurt de order via Service.place_order()
8. Retourneert True als returned_code == 10009

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Wanneer te gebruiken

**Gebruik `close_position_partial()` wanneer:**

- Je gedeeltelijk winst neemt bij doelen
- Je geleidelijk uit posities afbouwt
- Je de blootstelling verlaagt terwijl de positie open blijft
- Je gefaseerde exitstrategieën toepast

**Gebruik het niet wanneer:**

- Je de volledige positie wilt sluiten (gebruik `close_position()`)
- Het volume gelijk is aan of groter is dan het positievolume
- De positie al gesloten is

---

## 🔗 Voorbeelden

### Voorbeeld 1: de helft van de winst nemen

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie van 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Positie geopend: #{ticket}, 0.10 lots")

    # Wacht op winst (vereenvoudigd)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Sluit de helft van de positie
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots gesloten, 0.05 lots resterend")
    else:
        print("Gedeeltelijk sluiten mislukt")

```

### Voorbeeld 2: gefaseerde exitstrategie

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie van 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Positie: #{ticket}, 0.30 lots bij {entry_price}")

    # Exit in 3 fasen
    targets = [
        (entry_price + 0.0030, 0.10, "Doel 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Doel 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Doel 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Wacht tot de prijs het doel bereikt
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lots gesloten")
                    break

            await asyncio.sleep(5)

    print("Alle doelen geraakt, positie volledig gesloten")

```

### Voorbeeld 3: risicoverlaging bij winst

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open een positie
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Sluit 75% bij 50 pips winst, laat 25% doorlopen
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Sluit 0.15 lots (75%), houd 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% gesloten, 25% blijft doorlopen met trailing stop")

                # Verplaats de resterende 0.05 lots naar breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Veelgemaakte fouten

**Fout 1: volume te groot**
```python
# Positie heeft 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# FOUT: kan 0.10 of meer niet sluiten
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Oplossing:** sluit altijd minder dan het positievolume
```python
# Sluit een deel, niet alles
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Fout 2: het resterende volume niet bijhouden**
```python
# Open 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Sluit 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# FOUT: kan 0.06 niet sluiten (slechts 0.05 resterend)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Oplossing:** houd het resterende volume bij of controleer het
```python
# Controleer het positievolume vóór het sluiten
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Resterend volume: {remaining}")

        # Sluit alleen wat resteert
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Fout 3: meerdere gedeeltelijke sluitingen zonder het volume bij te werken**
```python
# Open 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Sluit in stappen
await sugar.close_position_partial(ticket, 0.10)  # 0.20 resterend
await sugar.close_position_partial(ticket, 0.10)  # 0.10 resterend
await sugar.close_position_partial(ticket, 0.10)  # 0.00 resterend

# FOUT: positie volledig gesloten, ticket ongeldig voor verdere gedeeltelijke sluitingen
await sugar.close_position_partial(ticket, 0.05)
```

**Oplossing:** controleer of de positie nog bestaat
```python
# Controleer na elke gedeeltelijke sluiting of de positie bestaat
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Controleer of de positie nog bestaat
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Positie volledig gesloten")
```

---

## Pro-tips

**Tip 1: afbouwen met een percentage**
```python
# Haal het huidige positievolume op
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Sluit 50% van de positie
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% gesloten: {close_volume} lots")
```

**Tip 2: combineer met een SL-aanpassing**
```python
# Sluit gedeeltelijk en verplaats SL naar breakeven
entry_price = 1.0850

# Sluit 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Verplaats SL naar breakeven voor het resterende deel
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tip 3: piramide-exitstrategie**
```python
# Exit in piramidevorm (grotere hoeveelheden eerst)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Sluit de helft
    (0.10, "33%"),  # Sluit een derde van het resterende deel
    (0.05, "17%")   # Laat een klein deel doorlopen
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} gesloten: {volume} lots")

    await asyncio.sleep(60)  # Wacht tussen exits
```

---

## 📚 Zie ook

- [close_position](close_position.md) - Volledige positie sluiten
- [close_all_positions](close_all_positions.md) - Alle posities sluiten
- [modify_position_sltp](modify_position_sltp.md) - SL/TP wijzigen
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Een BUY-positie openen
