# Endre bare Stop Loss på posisjon (`modify_position_sl`)

> **Sugar-metode:** bekvem metode for å endre bare Stop Loss på en posisjon.

**API-informasjon:**

* **Metode:** `sugar.modify_position_sl(ticket, sl)`
* **Returverdi:** `True` hvis endringen lyktes, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Posisjonens ticket-nummer |
| `sl` | `float` | Ja | - | Ny Stop Loss-pris |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis endringen lyktes (return_code == 10009), ellers `False` |

**Kaster:**
- `ValueError` hvis posisjon med angitt ticket ikke ble funnet

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Endrer bare Stop Loss-prisen
- Lar Take Profit stå uendret
- Bekvem innpakning rundt `modify_position_sltp()`
- Renere syntaks for endringer som bare gjelder SL

**Viktig oppførsel:**

- Take Profit forblir uendret
- Må respektere brokerens minste stoppnivå
- SL må være gyldig for posisjonens retning
- Kaller `modify_position_sltp(ticket, sl=sl, tp=None)` på innsiden

---

## ⚡ Under panseret

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar kaller modify_position_sltp() med sl-parameter og tp=None
2. Se [modify_position_sltp](modify_position_sltp.md) for hele kjeden
3. Take Profit-verdien bevares fra gjeldende posisjon

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Kall på innsiden: `src/pymt5/mt5_sugar.py:1196`

---

## Når du bruker den

**Bruk `modify_position_sl()` når:**

- du bare trenger å endre Stop Loss
- du implementerer trailing stop
- du flytter SL til breakeven
- Take Profit skal stå uendret

**Ikke bruk den når:**

- du må endre både SL og TP (bruk `modify_position_sltp()`)
- du bare vil endre TP (bruk `modify_position_tp()`)

---

## 🔗 Eksempler

### Eksempel 1: flytt SL til breakeven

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

    # Åpne posisjon til 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Vent på 30 pip gevinst
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Flytt SL til breakeven (TP blir på opprinnelig mål)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL flyttet til breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Eksempel 2: stram inn Stop Loss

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

    # Åpne med 50 pip SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pip

    print(f"Opprinnelig SL: {initial_sl}")

    # Etter en stund, stram inn til 30 pip
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pip
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL strammet inn til: {new_sl}")

```

### Eksempel 3: enkel trailing stop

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

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pip

    current_sl = entry - 0.0050  # Opprinnelig SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Følg stoppen
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Flytt SL bare oppover
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL fulgt til: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Vanlige feil

**Feil 1: glemmer at TP står uendret**
```python
# Hvis posisjonen hadde TP på 1.0950, blir den på 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP er fortsatt 1.0950, ikke fjernet
```

**Løsning:** for å endre TP også, bruk modify_position_sltp()
```python
# Endre begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Feil 2: feil SL-retning**
```python
# BUY-posisjon til 1.0850
ticket = await sugar.buy_market()

# FEIL: SL over inngangsprisen
await sugar.modify_position_sl(ticket, sl=1.0900)  # Feil retning
```

**Løsning:** husk BUY: SL under inngang
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Riktig
```

**Feil 3: returverdien sjekkes ikke**
```python
# Endringen kan feile (broker-grenser, osv.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL kan være uendret hvis kallet feilet
```

**Løsning:** sjekk returverdien
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL-endring feilet")
```

---

## Tips

**Tips 1: fjern SL ved å sette den til 0**
```python
# Fjern Stop Loss (behold TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Tips 2: endre SL for alle posisjoner i batch**
```python
# Flytt alle posisjoner til breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Flytt SL til inngangsprisen
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Posisjon #{pos.ticket} flyttet til breakeven")
```

**Tips 3: stram inn SL stegvis**
```python
# Stram inn SL gradvis mens prisen beveger seg
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Stadig strammere

for new_sl in stops:
    # Vent til prisen rettferdiggjør strammere SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL strammet inn til {new_sl}")
```

---

## 📚 Se også

- [modify_position_tp](modify_position_tp.md) — endre bare Take Profit
- [modify_position_sltp](modify_position_sltp.md) — endre både SL og TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — åpne med SL/TP
- [close_position](close_position.md) — lukk posisjon
