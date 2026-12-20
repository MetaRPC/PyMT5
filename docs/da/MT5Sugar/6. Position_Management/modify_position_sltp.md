# Ændr positionens SL/TP (`modify_position_sltp`)

> **Sugar-metode:** Ændrer Stop Loss og/eller Take Profit på en åben position.

**API-information:**

* **Metode:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Returnerer:** `True` hvis ændringen lykkedes, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `sl` | `Optional[float]` | Nej | `None` | Ny Stop Loss-kurs (None for at beholde den nuværende) |
| `tp` | `Optional[float]` | Nej | `None` | Ny Take Profit-kurs (None for at beholde den nuværende) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis ændringen lykkedes (return_code == 10009), ellers `False` |

**Kaster:**
- `ValueError` hvis en position med den angivne ticket ikke findes

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter den aktuelle position efter ticket
- Ændrer Stop Loss og/eller Take Profit
- Bevarer uændrede værdier
- Validerer ændringen med terminalen

**Vigtige adfærdsmønstre:**

- Send `None` for at beholde den nuværende SL eller TP uændret
- Skal overholde brokerens minimum stop-niveau
- SL/TP skal være gyldige for positionens retning
- Returnerer False, hvis ændringen fejlede

---

## ⚡ Under motorhjelmen

```
MT5Sugar.modify_position_sltp()
    ↓ henter positionen
MT5Service.get_opened_orders()
    ↓ finder positionen, bevarer aktuel SL/TP
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ kalder
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar henter alle positioner via Service.get_opened_orders()
2. Sugar søger efter positionen med den matchende ticket
3. Hvis den ikke findes, kastes ValueError
4. Sugar bevarer aktuel SL/TP, hvis de nye værdier er None
5. Sugar opretter OrderModifyRequest med ticket og ny SL/TP
6. Sugar kalder Service.modify_order()
7. Service videresender til Account.order_modify()
8. Returnerer True, hvis returned_code == 10009, ellers False

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Hvornår skal den bruges

**Brug `modify_position_sltp()`, når:**

- Du justerer Stop Loss, efter at en position er gået i profit
- Du sætter Take Profit efter åbning af en position
- Du implementerer trailing stop-strategier
- Risikostyringsjusteringer

**Brug den ikke, når:**

- Du kun vil ændre SL (brug `modify_position_sl()` for klarhed)
- Du kun vil ændre TP (brug `modify_position_tp()` for klarhed)
- Positionen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: Tilføj SL/TP til en eksisterende position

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

    # Åbn position uden SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position åbnet: #{ticket}")

    # Tilføj SL/TP efter åbning
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss ved 1.0800
        tp=1.0950   # Take Profit ved 1.0950
    )

    if success:
        print("SL/TP tilføjet korrekt")
    else:
        print("Kunne ikke tilføje SL/TP")

```

### Eksempel 2: Flyt Stop Loss til break-even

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

    # Åbn BUY-position ved 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Oprindelig SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Overvåg positionen
    while True:
        current_price = await sugar.get_bid()

        # Flyt SL til break-even ved 30 pips profit
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Flyt SL til indgangen (break-even)
                tp=None          # Behold TP uændret
            )

            if success:
                print("Stop Loss flyttet til break-even")
                break

        await asyncio.sleep(5)

```

### Eksempel 3: Trailing stop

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

    # Åbn BUY-position
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Oprindelig SL 50 pips

    # Sæt den oprindelige SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Træk stoppet efter
    while True:
        current_price = await sugar.get_bid()

        # Opdater den bedste kurs
        if current_price > best_price:
            best_price = current_price

            # Beregn ny SL
            new_sl = best_price - trailing_distance

            # Flyt kun SL op, aldrig ned
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL trukket efter til {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Almindelige faldgruber

**Faldgrube 1: Forkert SL/TP-retning**
```python
# BUY-position åbnet ved 1.0850
ticket = await sugar.buy_market()

# FEJL: SL over indgangen, TP under indgangen (omvendt!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FORKERT: SL over indgangen
    tp=1.0800   # FORKERT: TP under indgangen
)
# Ændringen vil sandsynligvis fejle
```

**Løsning:** Husk BUY: SL under, TP over
```python
# BUY-position ved 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Korrekt: SL under indgangen
    tp=1.0950   # Korrekt: TP over indgangen
)
```

**Faldgrube 2: Ikke at håndtere, at positionen ikke findes**
```python
# Positionen allerede lukket eller ugyldig ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Løsning:** Tjek først, at positionen eksisterer
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} ikke fundet")
```

**Faldgrube 3: SL/TP for tæt på den aktuelle kurs**
```python
# Brokeren kræver et minimum stop-niveau på 10 pips
bid = await sugar.get_bid()  # 1.0850

# FEJL: SL kun 2 pips væk (brokerens minimum er 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # For tæt på!
)
# Returnerer False
```

**Løsning:** Overhold brokerens minimum stop-niveau
```python
bid = await sugar.get_bid()

# Brug mindst brokerens minimum (f.eks. 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips væk
)
```

---

## Pro-tips

**Tip 1: Ændr kun det, du har brug for**
```python
# Ændr kun SL, behold TP uændret
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Ændr kun TP, behold SL uændret
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Ændr begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tip 2: Fjern SL/TP ved at sætte dem til 0**
```python
# Fjern Stop Loss og Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tip 3: Batch-ændr flere positioner**
```python
# Ændr SL for alle positioner
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Flyt SL til break-even for alle positioner i profit
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Indgangskurs
            tp=None
        )
        print(f"Position #{pos.ticket} flyttet til break-even")
```

---

## 📚 Se også

- [modify_position_sl](modify_position_sl.md) - Ændr kun Stop Loss
- [modify_position_tp](modify_position_tp.md) - Ændr kun Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Åbn med SL/TP
- [close_position](close_position.md) - Luk position helt
