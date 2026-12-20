# Ændr kun positionens Take Profit (`modify_position_tp`)

> **Sugar-metode:** Hjælpemetode til kun at ændre en positions Take Profit.

**API-information:**

* **Metode:** `sugar.modify_position_tp(ticket, tp)`
* **Returnerer:** `True` hvis ændringen lykkedes, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `tp` | `float` | Ja | - | Ny Take Profit-kurs |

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

- Ændrer kun Take Profit-kursen
- Holder Stop Loss uændret
- Praktisk wrapper omkring `modify_position_sltp()`
- Renere syntaks for ændringer kun af TP

**Vigtige adfærdsmønstre:**

- Stop Loss forbliver uændret
- Skal overholde brokerens minimum stop-niveau
- TP skal være gyldig for positionens retning
- Kalder internt `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Under motorhjelmen

```
MT5Sugar.modify_position_tp()
    ↓ kalder
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ henter positionen
MT5Service.get_opened_orders()
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar kalder modify_position_sltp() med tp-parameteren og sl=None
2. Se [modify_position_sltp](modify_position_sltp.md) for den fulde kæde
3. Stop Loss-værdien bevares fra den aktuelle position

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internt kald: `src/pymt5/mt5_sugar.py:1196`

---

## Hvornår skal den bruges

**Brug `modify_position_tp()`, når:**

- Du kun skal ændre Take Profit
- Du udvider profitmålet
- Du tilføjer TP til en position uden TP
- Stop Loss skal forblive uændret

**Brug den ikke, når:**

- Du skal ændre både SL og TP (brug `modify_position_sltp()`)
- Du kun vil ændre SL (brug `modify_position_sl()`)

---

## 🔗 Eksempler

### Eksempel 1: Tilføj TP til en position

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

    # Åbn position uden TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Ingen TP til at begynde med
    )

    print(f"Position åbnet: #{ticket} med kun SL")

    # Tilføj Take Profit senere
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP tilføjet ved {tp_price}")

```

### Eksempel 2: Udvid profitmålet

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

    # Åbn med et konservativt TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konservativt 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Oprindelig TP: {initial_tp} (50 pips)")

    # Hvis trenden fortsætter, udvides TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Udvid TP til 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP udvidet til {new_tp} (100 pips)")

```

### Eksempel 3: Dynamisk TP baseret på volatilitet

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

    # Åbn position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Beregn TP baseret på nylige kursbevægelser (forenklet)
    # I et reelt scenarie bruges ATR eller et andet volatilitetsmål
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Sæt TP til 3x den aktuelle spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamisk TP sat ved {tp_price}")
        print(f"TP-afstand: {tp_distance:.5f}")

```

---

## Almindelige faldgruber

**Faldgrube 1: At glemme, at SL forbliver uændret**
```python
# Hvis positionen havde SL ved 1.0800, forbliver den på 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL er stadig 1.0800, ikke fjernet
```

**Løsning:** For også at ændre SL, brug modify_position_sltp()
```python
# Ændr begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Faldgrube 2: Forkert TP-retning**
```python
# BUY-position ved 1.0850
ticket = await sugar.buy_market()

# FEJL: TP under indgangskursen
await sugar.modify_position_tp(ticket, tp=1.0800)  # Forkert retning
```

**Løsning:** Husk BUY: TP over indgangen
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Korrekt
```

**Faldgrube 3: At sætte TP for tæt på**
```python
# Brokeren kræver en minimumsafstand
bid = await sugar.get_bid()  # 1.0850

# FEJL: TP kun 2 pips væk (brokerens minimum er 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Returnerer False
```

**Løsning:** Overhold brokerens minimum stop-niveau
```python
bid = await sugar.get_bid()

# Brug mindst brokerens minimum (f.eks. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Pro-tips

**Tip 1: Fjern TP ved at sætte den til 0**
```python
# Fjern Take Profit (behold SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tip 2: Skaler TP efter positionsstørrelse**
```python
# Større positioner = tættere TP (mindre risiko)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Stor position: konservativt TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Lille position: aggressivt TP (100 pips)
        tp = pos.price_open + 0.0100

    # For BUY-positioner
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tip 3: Progressiv justering af TP**
```python
# Udvid TP, efterhånden som positionen går i profit
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive mål

for new_tp in tps:
    # Vent på, at kursen bevæger sig tættere på det aktuelle TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP udvidet til {new_tp}")
```

---

## 📚 Se også

- [modify_position_sl](modify_position_sl.md) - Ændr kun Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Ændr både SL og TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Åbn med SL/TP
- [close_position](close_position.md) - Luk position
