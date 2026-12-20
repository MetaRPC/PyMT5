# Endre bare Take Profit på posisjon (`modify_position_tp`)

> **Sugar-metode:** bekvem metode for å endre bare Take Profit på en posisjon.

**API-informasjon:**

* **Metode:** `sugar.modify_position_tp(ticket, tp)`
* **Returverdi:** `True` hvis endringen lyktes, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Posisjonens ticket-nummer |
| `tp` | `float` | Ja | - | Ny Take Profit-pris |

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

- Endrer bare Take Profit-prisen
- Lar Stop Loss stå uendret
- Bekvem innpakning rundt `modify_position_sltp()`
- Renere syntaks for endringer som bare gjelder TP

**Viktig oppførsel:**

- Stop Loss forblir uendret
- Må respektere brokerens minste stoppnivå
- TP må være gyldig for posisjonens retning
- Kaller `modify_position_sltp(ticket, sl=None, tp=tp)` på innsiden

---

## ⚡ Under panseret

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar kaller modify_position_sltp() med tp-parameter og sl=None
2. Se [modify_position_sltp](modify_position_sltp.md) for hele kjeden
3. Stop Loss-verdien bevares fra gjeldende posisjon

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Kall på innsiden: `src/pymt5/mt5_sugar.py:1196`

---

## Når du bruker den

**Bruk `modify_position_tp()` når:**

- du bare trenger å endre Take Profit
- du utvider gevinstmålet
- du legger TP på en posisjon uten TP
- Stop Loss skal stå uendret

**Ikke bruk den når:**

- du må endre både SL og TP (bruk `modify_position_sltp()`)
- du bare vil endre SL (bruk `modify_position_sl()`)

---

## 🔗 Eksempler

### Eksempel 1: legg TP på posisjon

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

    # Åpne posisjon uten TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Ingen TP i starten
    )

    print(f"Posisjon åpnet: #{ticket} bare med SL")

    # Senere, legg til Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pip TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP lagt til på {tp_price}")

```

### Eksempel 2: utvid gevinstmål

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

    # Åpne med konservativ TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Konservativ 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Opprinnelig TP: {initial_tp} (50 pip)")

    # Hvis trenden fortsetter, utvid TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Utvid TP til 100 pip
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP utvidet til {new_tp} (100 pip)")

```

### Eksempel 3: dynamisk TP basert på volatilitet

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

    # Åpne posisjon
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Beregn TP ut fra nylig prisbevegelse (forenklet)
    # I et ekte scenario, bruk ATR eller et annet volatilitetsmål
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Sett TP til 3x gjeldende spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamisk TP satt til {tp_price}")
        print(f"TP-avstand: {tp_distance:.5f}")

```

---

## Vanlige feil

**Feil 1: glemmer at SL står uendret**
```python
# Hvis posisjonen hadde SL på 1.0800, blir den på 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL er fortsatt 1.0800, ikke fjernet
```

**Løsning:** for å endre SL også, bruk modify_position_sltp()
```python
# Endre begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Feil 2: feil TP-retning**
```python
# BUY-posisjon til 1.0850
ticket = await sugar.buy_market()

# FEIL: TP under inngangsprisen
await sugar.modify_position_tp(ticket, tp=1.0800)  # Feil retning
```

**Løsning:** husk BUY: TP over inngang
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Riktig
```

**Feil 3: TP settes for nært**
```python
# Broker krever minste avstand
bid = await sugar.get_bid()  # 1.0850

# FEIL: TP bare 2 pip unna (brokerens minimum er 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Returnerer False
```

**Løsning:** respekter brokerens minste stoppnivå
```python
bid = await sugar.get_bid()

# Bruk minst brokerens minimum (f.eks. 10 pip)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Tips

**Tips 1: fjern TP ved å sette den til 0**
```python
# Fjern Take Profit (behold SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Tips 2: skaler TP etter posisjonsstørrelse**
```python
# Større posisjoner = nærmere TP (mindre risiko)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Stor posisjon: konservativ TP (50 pip)
        tp = pos.price_open + 0.0050
    else:
        # Liten posisjon: aggressiv TP (100 pip)
        tp = pos.price_open + 0.0100

    # For BUY-posisjoner
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Tips 3: juster TP stegvis**
```python
# Utvid TP etter hvert som posisjonen går i gevinst
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive mål

for new_tp in tps:
    # Vent til prisen nærmer seg gjeldende TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP utvidet til {new_tp}")
```

---

## 📚 Se også

- [modify_position_sl](modify_position_sl.md) — endre bare Stop Loss
- [modify_position_sltp](modify_position_sltp.md) — endre både SL og TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — åpne med SL/TP
- [close_position](close_position.md) — lukk posisjon
