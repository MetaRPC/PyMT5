# Ändra endast positionens Stop Loss (`modify_position_sl`)

> **Sugar-metod:** Bekvämlighetsmetod för att endast ändra en positions Stop Loss.

**API-information:**

* **Metod:** `sugar.modify_position_sl(ticket, sl)`
* **Returnerar:** `True` om den ändrades framgångsrikt, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `sl` | `float` | Ja | - | Nytt Stop Loss-pris |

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

- Ändrar endast Stop Loss-priset
- Lämnar Take Profit oförändrad
- Bekvämlighets-wrapper runt `modify_position_sltp()`
- Renare syntax för ändringar som bara gäller SL

**Viktiga beteenden:**

- Take Profit förblir oförändrad
- Måste respektera brokerns minsta stop-nivå
- SL måste vara giltig för positionens riktning
- Anropar internt `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Under huven

```
MT5Sugar.modify_position_sl()
    ↓ anropar
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ hämtar positionen
MT5Service.get_opened_orders()
    ↓ bygger OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar anropar modify_position_sltp() med parametern sl och tp=None
2. Se [modify_position_sltp](modify_position_sltp.md) för hela kedjan
3. Take Profit-värdet bevaras från den aktuella positionen

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internt anrop: `src/pymt5/mt5_sugar.py:1196`

---

## När du ska använda den

**Använd `modify_position_sl()` när:**

- Du bara behöver ändra Stop Loss
- Du implementerar trailing stops
- Du flyttar SL till breakeven
- Take Profit ska förbli oförändrad

**Använd den inte när:**

- Du behöver ändra både SL och TP (använd `modify_position_sltp()`)
- Du bara vill ändra TP (använd `modify_position_tp()`)

---

## 🔗 Exempel

### Exempel 1: Flytta SL till breakeven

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

    # Öppna position vid 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Vänta på 30 pips vinst
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Flytta SL till breakeven (TP stannar vid ursprungligt mål)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL flyttad till breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Exempel 2: Dra åt Stop Loss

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

    # Öppna med 50 pips SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Initial SL: {initial_sl}")

    # Efter en tid, dra åt till 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL åtdragen till: {new_sl}")

```

### Exempel 3: Enkel trailing stop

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

    # Öppna position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Följ efter med stoppen
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Flytta endast SL uppåt
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL följd till: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Vanliga fallgropar

**Fallgrop 1: Att glömma att TP förblir oförändrad**
```python
# Om positionen hade TP vid 1.0950 stannar den vid 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP är fortfarande 1.0950, inte borttagen
```

**Lösning:** För att även ändra TP, använd modify_position_sltp()
```python
# Ändra båda
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Fallgrop 2: Fel SL-riktning**
```python
# BUY-position vid 1.0850
ticket = await sugar.buy_market()

# FEL: SL ovanför ingångspriset
await sugar.modify_position_sl(ticket, sl=1.0900)  # Fel riktning
```

**Lösning:** Kom ihåg BUY: SL under ingången
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Korrekt
```

**Fallgrop 3: Att inte kontrollera returvärdet**
```python
# Ändringen kan misslyckas (brokergränser osv.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL kanske inte ändrades om det misslyckades
```

**Lösning:** Kontrollera returvärdet
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL-ändringen misslyckades")
```

---

## Proffstips

**Tips 1: Ta bort SL genom att sätta den till 0**
```python
# Ta bort Stop Loss (behåll TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tips 2: Ändra SL för alla positioner i grupp**
```python
# Flytta alla positioner till breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Flytta SL till ingångspriset
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} flyttad till breakeven")
```

**Tips 3: Stegvis åtdragning av SL**
```python
# Dra gradvis åt SL när priset rör sig
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressivt snävare

for new_sl in stops:
    # Vänta tills priset motiverar en snävare SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL åtdragen till {new_sl}")
```

---

## 📚 Se även

- [modify_position_tp](modify_position_tp.md) - Ändra endast Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Ändra både SL och TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Öppna med SL/TP
- [close_position](close_position.md) - Stäng position
