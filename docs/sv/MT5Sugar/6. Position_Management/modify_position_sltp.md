# Ändra positionens SL/TP (`modify_position_sltp`)

> **Sugar-metod:** Ändrar Stop Loss och/eller Take Profit för en öppen position.

**API-information:**

* **Metod:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Returnerar:** `True` om den ändrades framgångsrikt, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `sl` | `Optional[float]` | Nej | `None` | Nytt Stop Loss-pris (None för att behålla det aktuella) |
| `tp` | `Optional[float]` | Nej | `None` | Nytt Take Profit-pris (None för att behålla det aktuella) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om ändringen lyckades (return_code == 10009), annars `False` |

**Genererar:**
- `ValueError` om positionen med angiven ticket inte hittas

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar den aktuella positionen via ticket
- Ändrar Stop Loss och/eller Take Profit
- Bevarar oförändrade värden
- Validerar ändringen med terminalen

**Viktiga beteenden:**

- Skicka `None` för att behålla aktuell SL eller TP oförändrad
- Måste respektera brokerns minsta stop-nivå
- SL/TP måste vara giltiga för positionens riktning
- Returnerar False om ändringen misslyckades

---

## ⚡ Under huven

```
MT5Sugar.modify_position_sltp()
    ↓ hämtar positionen
MT5Service.get_opened_orders()
    ↓ hittar positionen, bevarar aktuell SL/TP
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ anropar
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar hämtar alla positioner via Service.get_opened_orders()
2. Sugar söker efter positionen med matchande ticket
3. Om den inte hittas genereras ValueError
4. Sugar bevarar aktuell SL/TP om de nya värdena är None
5. Sugar skapar OrderModifyRequest med ticket och ny SL/TP
6. Sugar anropar Service.modify_order()
7. Service vidarebefordrar till Account.order_modify()
8. Returnerar True om returned_code == 10009, annars False

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## När du ska använda den

**Använd `modify_position_sltp()` när:**

- Du justerar Stop Loss efter att positionen gått i vinst
- Du sätter Take Profit efter att positionen öppnats
- Du implementerar trailing stop-strategier
- Riskhanteringsjusteringar

**Använd den inte när:**

- Du bara vill ändra SL (använd `modify_position_sl()` för tydlighet)
- Du bara vill ändra TP (använd `modify_position_tp()` för tydlighet)
- Positionen redan är stängd

---

## 🔗 Exempel

### Exempel 1: Lägg till SL/TP på en befintlig position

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

    # Öppna position utan SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position öppnad: #{ticket}")

    # Lägg till SL/TP efter öppning
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss vid 1.0800
        tp=1.0950   # Take Profit vid 1.0950
    )

    if success:
        print("SL/TP tillagda framgångsrikt")
    else:
        print("Misslyckades med att lägga till SL/TP")

```

### Exempel 2: Flytta Stop Loss till breakeven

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

    # Öppna BUY-position vid 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Övervaka positionen
    while True:
        current_price = await sugar.get_bid()

        # Flytta SL till breakeven vid 30 pips vinst
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Flytta SL till ingången (breakeven)
                tp=None          # Behåll TP oförändrad
            )

            if success:
                print("Stop Loss flyttad till breakeven")
                break

        await asyncio.sleep(5)

```

### Exempel 3: Trailing stop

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

    # Öppna BUY-position
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # Sätt initial SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Följ efter med stoppen
    while True:
        current_price = await sugar.get_bid()

        # Uppdatera bästa pris
        if current_price > best_price:
            best_price = current_price

            # Beräkna ny SL
            new_sl = best_price - trailing_distance

            # Flytta endast SL uppåt, aldrig nedåt
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL följd till {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Vanliga fallgropar

**Fallgrop 1: Fel SL/TP-riktning**
```python
# BUY-position öppnad vid 1.0850
ticket = await sugar.buy_market()

# FEL: SL ovanför ingången, TP under ingången (bakvänt!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FEL: SL ovanför ingången
    tp=1.0800   # FEL: TP under ingången
)
# Ändringen misslyckas sannolikt
```

**Lösning:** Kom ihåg BUY: SL under, TP ovanför
```python
# BUY-position vid 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Korrekt: SL under ingången
    tp=1.0950   # Korrekt: TP ovanför ingången
)
```

**Fallgrop 2: Att inte hantera att positionen inte hittas**
```python
# Positionen redan stängd eller ogiltig ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Lösning:** Kontrollera först att positionen finns
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} hittades inte")
```

**Fallgrop 3: SL/TP för nära aktuellt pris**
```python
# Brokern kräver minst 10 pips stop-nivå
bid = await sugar.get_bid()  # 1.0850

# FEL: SL endast 2 pips bort (brokerns minimum är 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # För nära!
)
# Returnerar False
```

**Lösning:** Respektera brokerns minsta stop-nivå
```python
bid = await sugar.get_bid()

# Använd minst brokerns minimum (t.ex. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips bort
)
```

---

## Proffstips

**Tips 1: Ändra bara det du behöver**
```python
# Ändra endast SL, behåll TP oförändrad
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Ändra endast TP, behåll SL oförändrad
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Ändra båda
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tips 2: Ta bort SL/TP genom att sätta dem till 0**
```python
# Ta bort Stop Loss och Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tips 3: Ändra flera positioner i grupp**
```python
# Ändra SL för alla positioner
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Flytta SL till breakeven för alla lönsamma positioner
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Ingångspris
            tp=None
        )
        print(f"Position #{pos.ticket} flyttad till breakeven")
```

---

## 📚 Se även

- [modify_position_sl](modify_position_sl.md) - Ändra endast Stop Loss
- [modify_position_tp](modify_position_tp.md) - Ändra endast Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Öppna med SL/TP
- [close_position](close_position.md) - Stäng position helt
