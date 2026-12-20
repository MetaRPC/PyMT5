# Endre SL/TP på posisjon (`modify_position_sltp`)

> **Sugar-metode:** endrer Stop Loss og/eller Take Profit på en åpen posisjon.

**API-informasjon:**

* **Metode:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Returverdi:** `True` hvis endringen lyktes, ellers `False`
* **Lag:** høyt (MT5Sugar)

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

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Posisjonens ticket-nummer |
| `sl` | `Optional[float]` | Nei | `None` | Ny Stop Loss-pris (None for å beholde gjeldende) |
| `tp` | `Optional[float]` | Nei | `None` | Ny Take Profit-pris (None for å beholde gjeldende) |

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

- Henter gjeldende posisjon etter ticket
- Endrer Stop Loss og/eller Take Profit
- Bevarer verdier som ikke endres
- Validerer endringen mot terminalen

**Viktig oppførsel:**

- Send `None` for å la gjeldende SL eller TP stå uendret
- Må respektere brokerens minste stoppnivå
- SL/TP må være gyldig for posisjonens retning
- Returnerer False hvis endringen feilet

---

## ⚡ Under panseret

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar henter alle posisjoner via Service.get_opened_orders()
2. Sugar søker etter posisjon med matchende ticket
3. Hvis den ikke finnes, kastes ValueError
4. Sugar bevarer gjeldende SL/TP hvis nye verdier er None
5. Sugar lager OrderModifyRequest med ticket og ny SL/TP
6. Sugar kaller Service.modify_order()
7. Service sender videre til Account.order_modify()
8. Returnerer True hvis returned_code == 10009, ellers False

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Når du bruker den

**Bruk `modify_position_sltp()` når:**

- du justerer Stop Loss etter at posisjonen har gått i gevinst
- du setter Take Profit etter at posisjonen er åpnet
- du implementerer trailing stop-strategier
- du justerer risikostyring

**Ikke bruk den når:**

- du vil endre bare SL (bruk `modify_position_sl()` for klarhet)
- du vil endre bare TP (bruk `modify_position_tp()` for klarhet)
- posisjonen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: legg SL/TP på eksisterende posisjon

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

    # Åpne posisjon uten SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posisjon åpnet: #{ticket}")

    # Legg til SL/TP etter åpning
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss på 1.0800
        tp=1.0950   # Take Profit på 1.0950
    )

    if success:
        print("SL/TP lagt til")
    else:
        print("Kunne ikke legge til SL/TP")

```

### Eksempel 2: flytt Stop Loss til breakeven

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

    # Åpne BUY-posisjon til 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Opprinnelig SL 50 pip
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Overvåk posisjonen
    while True:
        current_price = await sugar.get_bid()

        # Flytt SL til breakeven ved 30 pip gevinst
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Flytt SL til inngang (breakeven)
                tp=None          # La TP stå uendret
            )

            if success:
                print("Stop Loss flyttet til breakeven")
                break

        await asyncio.sleep(5)

```

### Eksempel 3: trailing stop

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

    # Åpne BUY-posisjon
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pip

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Opprinnelig SL 50 pip

    # Sett opprinnelig SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Følg stoppen
    while True:
        current_price = await sugar.get_bid()

        # Oppdater beste pris
        if current_price > best_price:
            best_price = current_price

            # Beregn ny SL
            new_sl = best_price - trailing_distance

            # Flytt SL bare oppover, aldri nedover
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL fulgt til {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Vanlige feil

**Feil 1: feil SL/TP-retning**
```python
# BUY-posisjon åpnet til 1.0850
ticket = await sugar.buy_market()

# FEIL: SL over inngang, TP under inngang (baklengs!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # FEIL: SL over inngang
    tp=1.0800   # FEIL: TP under inngang
)
# Endringen vil trolig feile
```

**Løsning:** husk BUY: SL under, TP over
```python
# BUY-posisjon til 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Riktig: SL under inngang
    tp=1.0950   # Riktig: TP over inngang
)
```

**Feil 2: posisjon som ikke finnes håndteres ikke**
```python
# Posisjonen er allerede lukket eller ticket er ugyldig
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Løsning:** sjekk først at posisjonen finnes
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Posisjon {ticket} ble ikke funnet")
```

**Feil 3: SL/TP for nær gjeldende pris**
```python
# Broker krever minst 10 pip stoppnivå
bid = await sugar.get_bid()  # 1.0850

# FEIL: SL bare 2 pip unna (brokerens minimum er 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # For nært!
)
# Returnerer False
```

**Løsning:** respekter brokerens minste stoppnivå
```python
bid = await sugar.get_bid()

# Bruk minst brokerens minimum (f.eks. 10 pip)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pip unna
)
```

---

## Tips

**Tips 1: endre bare det du trenger**
```python
# Endre bare SL, la TP stå uendret
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Endre bare TP, la SL stå uendret
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Endre begge
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Tips 2: fjern SL/TP ved å sette dem til 0**
```python
# Fjern Stop Loss og Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Tips 3: endre flere posisjoner i batch**
```python
# Endre SL for alle posisjoner
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Flytt SL til breakeven for alle posisjoner i gevinst
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Inngangspris
            tp=None
        )
        print(f"Posisjon #{pos.ticket} flyttet til breakeven")
```

---

## 📚 Se også

- [modify_position_sl](modify_position_sl.md) — endre bare Stop Loss
- [modify_position_tp](modify_position_tp.md) — endre bare Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — åpne med SL/TP
- [close_position](close_position.md) — lukk posisjon helt
