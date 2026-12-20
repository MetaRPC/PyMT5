# Ændr kun positionens Stop Loss (`modify_position_sl`)

> **Sugar-metode:** Hjælpemetode til kun at ændre en positions Stop Loss.

**API-information:**

* **Metode:** `sugar.modify_position_sl(ticket, sl)`
* **Returnerer:** `True` hvis ændringen lykkedes, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `sl` | `float` | Ja | - | Ny Stop Loss-kurs |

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

- Ændrer kun Stop Loss-kursen
- Holder Take Profit uændret
- Praktisk wrapper omkring `modify_position_sltp()`
- Renere syntaks for ændringer kun af SL

**Vigtige adfærdsmønstre:**

- Take Profit forbliver uændret
- Skal overholde brokerens minimum stop-niveau
- SL skal være gyldig for positionens retning
- Kalder internt `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Under motorhjelmen

```
MT5Sugar.modify_position_sl()
    ↓ kalder
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ henter positionen
MT5Service.get_opened_orders()
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar kalder modify_position_sltp() med sl-parameteren og tp=None
2. Se [modify_position_sltp](modify_position_sltp.md) for den fulde kæde
3. Take Profit-værdien bevares fra den aktuelle position

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internt kald: `src/pymt5/mt5_sugar.py:1196`

---

## Hvornår skal den bruges

**Brug `modify_position_sl()`, når:**

- Du kun skal ændre Stop Loss
- Du implementerer trailing stops
- Du flytter SL til break-even
- Take Profit skal forblive uændret

**Brug den ikke, når:**

- Du skal ændre både SL og TP (brug `modify_position_sltp()`)
- Du kun vil ændre TP (brug `modify_position_tp()`)

---

## 🔗 Eksempler

### Eksempel 1: Flyt SL til break-even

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

    # Åbn position ved 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Vent på 30 pips profit
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Flyt SL til break-even (TP forbliver på det oprindelige mål)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL flyttet til break-even: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Eksempel 2: Stram Stop Loss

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

    # Åbn med 50 pip SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Oprindelig SL: {initial_sl}")

    # Efter et stykke tid strammes til 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL strammet til: {new_sl}")

```

### Eksempel 3: Simpel trailing stop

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

    # Åbn position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Oprindelig SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Træk stoppet efter
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Flyt kun SL op
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL trukket efter til: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Almindelige faldgruber

**Faldgrube 1: At glemme, at TP forbliver uændret**
```python
# Hvis positionen havde TP ved 1.0950, forbliver den på 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP er stadig 1.0950, ikke fjernet
```

**Løsning:** For også at ændre TP, brug modify_position_sltp()
```python
# Ændr begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Faldgrube 2: Forkert SL-retning**
```python
# BUY-position ved 1.0850
ticket = await sugar.buy_market()

# FEJL: SL over indgangskursen
await sugar.modify_position_sl(ticket, sl=1.0900)  # Forkert retning
```

**Løsning:** Husk BUY: SL under indgangen
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Korrekt
```

**Faldgrube 3: Ikke at tjekke returværdien**
```python
# Ændringen kan fejle (brokergrænser osv.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL er måske ikke ændret, hvis det fejlede
```

**Løsning:** Tjek returværdien
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL-ændring fejlede")
```

---

## Pro-tips

**Tip 1: Fjern SL ved at sætte den til 0**
```python
# Fjern Stop Loss (behold TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tip 2: Batch-ændr SL for alle positioner**
```python
# Flyt alle positioner til break-even
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Flyt SL til indgangskursen
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} flyttet til break-even")
```

**Tip 3: Trinvis stramning af SL**
```python
# Stram gradvist SL, efterhånden som kursen bevæger sig
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressivt strammere

for new_sl in stops:
    # Vent på, at kursen retfærdiggør en strammere SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL strammet til {new_sl}")
```

---

## 📚 Se også

- [modify_position_tp](modify_position_tp.md) - Ændr kun Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Ændr både SL og TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Åbn med SL/TP
- [close_position](close_position.md) - Luk position
