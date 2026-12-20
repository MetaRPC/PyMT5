# Stäng position delvis (`close_position_partial`)

> **Sugar-metod:** Stänger en del av en position efter angiven volym.

**API-information:**

* **Metod:** `sugar.close_position_partial(ticket, volume)`
* **Returnerar:** `True` om den delvisa stängningen lyckades, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `volume` | `float` | Ja | - | Volym att stänga (måste vara mindre än positionens volym) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om den delvisa stängningen lyckades (return_code == 10009), annars `False` |

**Genererar:**

- `ValueError` om positionen inte hittas
- `ValueError` om volume >= positionens volym

---

## 🏛️ Grunderna

**Vad den gör:**

- Stänger angiven volym av en öppen position
- Återstående volym kvarstår som den ursprungliga positionen
- Skapar en marknadsorder i motsatt riktning för den angivna volymen
- Den ursprungliga positionens ticket behålls med reducerad volym

**Viktiga beteenden:**

- Volymen måste vara mindre än positionens volym
- BUY-positioner: stängs med SELL till BID-pris
- SELL-positioner: stängs med BUY till ASK-pris
- Den återstående positionen behåller samma ticketnummer
- Använder standardmässig slippage på 10 points

---

## ⚡ Under huven

```
MT5Sugar.close_position_partial()
    ↓ hämtar positionen
MT5Service.get_opened_orders()
    ↓ validerar volume < position.volume
    ↓ bestämmer motsatt ordertyp
    ↓ hämtar aktuellt pris
MT5Service.get_symbol_tick()
    ↓ bygger OrderSendRequest (motsatt riktning)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar hämtar alla positioner för att hitta matchande ticket
2. Genererar ValueError om positionen inte hittas
3. Validerar volume < position.volume (genererar om >=)
4. Bestämmer motsatt ordertyp (BUY→SELL, SELL→BUY)
5. Hämtar aktuellt tick-pris (BID för SELL, ASK för BUY)
6. Skapar OrderSendRequest med motsatt operation och delvis volym
7. Skickar ordern via Service.place_order()
8. Returnerar True om returned_code == 10009

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## När du ska använda den

**Använd `close_position_partial()` när:**

- Du tar delvinster vid målnivåer
- Du skalar ur positioner gradvis
- Du minskar exponeringen men håller positionen öppen
- Du implementerar stegvisa utgångsstrategier

**Använd den inte när:**

- Du vill stänga hela positionen (använd `close_position()`)
- Volymen är lika med eller överstiger positionens volym
- Positionen redan är stängd

---

## 🔗 Exempel

### Exempel 1: Ta hälften av vinsten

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

    # Öppna position på 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position öppnad: #{ticket}, 0.10 lots")

    # Vänta på vinst (förenklat)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Stäng halva positionen
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Stängde 0.05 lots, 0.05 lots återstår")
    else:
        print("Den delvisa stängningen misslyckades")

```

### Exempel 2: Stegvis utgångsstrategi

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

    # Öppna position på 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots vid {entry_price}")

    # Gå ur i 3 steg
    targets = [
        (entry_price + 0.0030, 0.10, "Mål 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Mål 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Mål 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Vänta på att priset når målet
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Stängde {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Alla mål nådda, positionen helt stängd")

```

### Exempel 3: Riskminskning vid vinst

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

    # Öppna position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Stäng 75 % vid 50 pips vinst, låt 25 % löpa
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Stäng 0.15 lots (75 %), behåll 0.05 lots (25 %)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Stängde 75 %, låter 25 % löpa med trailing stop")

                # Flytta återstående 0.05 lots till breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Vanliga fallgropar

**Fallgrop 1: För stor volym**
```python
# Positionen har 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# FEL: Kan inte stänga 0.10 eller mer
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Lösning:** Stäng alltid mindre än positionens volym
```python
# Stäng en del, inte allt
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Fallgrop 2: Att inte hålla reda på återstående volym**
```python
# Öppna 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Stäng 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# FEL: Kan inte stänga 0.06 (endast 0.05 återstår)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Lösning:** Håll reda på eller kontrollera återstående volym
```python
# Kontrollera positionens volym före stängning
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Återstående volym: {remaining}")

        # Stäng endast det som återstår
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Fallgrop 3: Flera delvisa stängningar uppdaterar inte volymen**
```python
# Öppna 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Stäng i steg
await sugar.close_position_partial(ticket, 0.10)  # 0.20 kvar
await sugar.close_position_partial(ticket, 0.10)  # 0.10 kvar
await sugar.close_position_partial(ticket, 0.10)  # 0.00 kvar

# FEL: Positionen helt stängd, ticket ogiltig för fler delvisa stängningar
await sugar.close_position_partial(ticket, 0.05)
```

**Lösning:** Kontrollera om positionen fortfarande finns
```python
# Efter varje delvis stängning, verifiera att positionen finns
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Kontrollera om positionen fortfarande finns
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position helt stängd")
```

---

## Proffstips

**Tips 1: Skala ur med procent**
```python
# Hämta aktuell positionsvolym
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Stäng 50 % av positionen
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Stängde 50 %: {close_volume} lots")
```

**Tips 2: Kombinera med SL-justering**
```python
# Stäng delvis och flytta SL till breakeven
entry_price = 1.0850

# Stäng 50 %
await sugar.close_position_partial(ticket, volume=0.05)

# Flytta SL till breakeven för återstoden
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tips 3: Pyramidutgångsstrategi**
```python
# Gå ur på pyramidvis (större mängder först)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Stäng hälften
    (0.10, "33%"),  # Stäng en tredjedel av återstoden
    (0.05, "17%")   # Låt en liten mängd löpa
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Stängde {label}: {volume} lots")

    await asyncio.sleep(60)  # Vänta mellan utgångarna
```

---

## 📚 Se även

- [close_position](close_position.md) - Stäng hela positionen
- [close_all_positions](close_all_positions.md) - Stäng alla positioner
- [modify_position_sltp](modify_position_sltp.md) - Ändra SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Öppna BUY-position
