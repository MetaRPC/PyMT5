# Ändra endast positionens Take Profit (`modify_position_tp`)

> **Sugar-metod:** Bekvämlighetsmetod för att endast ändra en positions Take Profit.

**API-information:**

* **Metod:** `sugar.modify_position_tp(ticket, tp)`
* **Returnerar:** `True` om den ändrades framgångsrikt, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `tp` | `float` | Ja | - | Nytt Take Profit-pris |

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

- Ändrar endast Take Profit-priset
- Lämnar Stop Loss oförändrad
- Bekvämlighets-wrapper runt `modify_position_sltp()`
- Renare syntax för ändringar som bara gäller TP

**Viktiga beteenden:**

- Stop Loss förblir oförändrad
- Måste respektera brokerns minsta stop-nivå
- TP måste vara giltig för positionens riktning
- Anropar internt `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Under huven

```
MT5Sugar.modify_position_tp()
    ↓ anropar
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ hämtar positionen
MT5Service.get_opened_orders()
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar anropar modify_position_sltp() med parametern tp och sl=None
2. Se [modify_position_sltp](modify_position_sltp.md) för hela kedjan
3. Stop Loss-värdet bevaras från den aktuella positionen

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internt anrop: `src/pymt5/mt5_sugar.py:1196`

---

## När du ska använda den

**Använd `modify_position_tp()` när:**

- Du bara behöver ändra Take Profit
- Du utökar vinstmålet
- Du lägger till TP på en position utan TP
- Stop Loss ska förbli oförändrad

**Använd den inte när:**

- Du behöver ändra både SL och TP (använd `modify_position_sltp()`)
- Du bara vill ändra SL (använd `modify_position_sl()`)

---

## 🔗 Exempel

### Exempel 1: Lägg till TP på en position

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

    # Öppna position utan TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Ingen TP inledningsvis
    )

    print(f"Position öppnad: #{ticket} med endast SL")

    # Lägg senare till Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP tillagd vid {tp_price}")

```

### Exempel 2: Utöka vinstmålet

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

    # Öppna med konservativ TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konservativ 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Initial TP: {initial_tp} (50 pips)")

    # Om trenden fortsätter, utöka TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Utöka TP till 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP utökad till {new_tp} (100 pips)")

```

### Exempel 3: Dynamisk TP baserad på volatilitet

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

    # Öppna position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Beräkna TP baserat på senaste prisrörelse (förenklat)
    # I ett verkligt scenario, använd ATR eller annat volatilitetsmått
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Sätt TP till 3x aktuell spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamisk TP satt vid {tp_price}")
        print(f"TP-avstånd: {tp_distance:.5f}")

```

---

## Vanliga fallgropar

**Fallgrop 1: Att glömma att SL förblir oförändrad**
```python
# Om positionen hade SL vid 1.0800 stannar den vid 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL är fortfarande 1.0800, inte borttagen
```

**Lösning:** För att även ändra SL, använd modify_position_sltp()
```python
# Ändra båda
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Fallgrop 2: Fel TP-riktning**
```python
# BUY-position vid 1.0850
ticket = await sugar.buy_market()

# FEL: TP under ingångspriset
await sugar.modify_position_tp(ticket, tp=1.0800)  # Fel riktning
```

**Lösning:** Kom ihåg BUY: TP ovanför ingången
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Korrekt
```

**Fallgrop 3: Att sätta TP för nära**
```python
# Brokern kräver ett minimiavstånd
bid = await sugar.get_bid()  # 1.0850

# FEL: TP endast 2 pips bort (brokerns minimum är 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Returnerar False
```

**Lösning:** Respektera brokerns minsta stop-nivå
```python
bid = await sugar.get_bid()

# Använd minst brokerns minimum (t.ex. 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Proffstips

**Tips 1: Ta bort TP genom att sätta den till 0**
```python
# Ta bort Take Profit (behåll SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tips 2: Skala TP efter positionsstorlek**
```python
# Större positioner = närmare TP (mindre risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Stor position: konservativ TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Liten position: aggressiv TP (100 pips)
        tp = pos.price_open + 0.0100

    # För BUY-positioner
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tips 3: Progressiv TP-justering**
```python
# Utöka TP när positionen går i vinst
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressiva mål

for new_tp in tps:
    # Vänta tills priset rör sig närmare aktuell TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP utökad till {new_tp}")
```

---

## 📚 Se även

- [modify_position_sl](modify_position_sl.md) - Ändra endast Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Ändra både SL och TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Öppna med SL/TP
- [close_position](close_position.md) - Stäng position
