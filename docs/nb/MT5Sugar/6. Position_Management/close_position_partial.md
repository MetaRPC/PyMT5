# Lukk posisjon delvis (`close_position_partial`)

> **Sugar-metode:** lukker en del av en posisjon med angitt volum.

**API-informasjon:**

* **Metode:** `sugar.close_position_partial(ticket, volume)`
* **Returverdi:** `True` hvis delvis lukking lyktes, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `ticket` | `int` | Ja | - | Posisjonens ticket-nummer |
| `volume` | `float` | Ja | - | Volum som skal lukkes (må være mindre enn posisjonens volum) |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis delvis lukking lyktes (return_code == 10009), ellers `False` |

**Kaster:**

- `ValueError` hvis posisjonen ikke ble funnet
- `ValueError` hvis volume >= posisjonens volum

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Lukker angitt volum av en åpen posisjon
- Gjenværende volum blir stående som den opprinnelige posisjonen
- Lager en motsatt markedsordre for angitt volum
- Den opprinnelige posisjonens ticket blir stående med redusert volum

**Viktig oppførsel:**

- Volumet må være mindre enn posisjonens volum
- BUY-posisjoner: lukkes med SELL til BID-pris
- SELL-posisjoner: lukkes med BUY til ASK-pris
- Gjenværende posisjon beholder samme ticket-nummer
- Bruker standard slippage på 10 punkter

---

## ⚡ Under panseret

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar henter alle posisjoner for å finne matchende ticket
2. Kaster ValueError hvis posisjonen ikke ble funnet
3. Validerer volume < position.volume (kaster hvis >=)
4. Bestemmer motsatt ordretype (BUY→SELL, SELL→BUY)
5. Henter gjeldende tick-pris (BID for SELL, ASK for BUY)
6. Lager OrderSendRequest med motsatt operasjon og delvolum
7. Sender ordren via Service.place_order()
8. Returnerer True hvis returned_code == 10009

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Når du bruker den

**Bruk `close_position_partial()` når:**

- du tar delvis gevinst ved mål
- du skalerer ut av posisjoner gradvis
- du reduserer eksponering mens posisjonen holdes åpen
- du implementerer trinnvise utgangsstrategier

**Ikke bruk den når:**

- du vil lukke hele posisjonen (bruk `close_position()`)
- volumet er lik eller større enn posisjonens volum
- posisjonen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: ta halv gevinst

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

    # Åpne posisjon på 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Posisjon åpnet: #{ticket}, 0.10 lot")

    # Vent på gevinst (forenklet)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Lukk halvparten av posisjonen
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Lukket 0.05 lot, 0.05 lot gjenstår")
    else:
        print("Delvis lukking feilet")

```

### Eksempel 2: trinnvis utgangsstrategi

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

    # Åpne posisjon på 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Posisjon: #{ticket}, 0.30 lot til {entry_price}")

    # Gå ut i 3 trinn
    targets = [
        (entry_price + 0.0030, 0.10, "Mål 1: +30 pip"),
        (entry_price + 0.0060, 0.10, "Mål 2: +60 pip"),
        (entry_price + 0.0100, 0.10, "Mål 3: +100 pip")
    ]

    for target_price, close_volume, label in targets:
        # Vent til prisen når målet
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — lukket {close_volume} lot")
                    break

            await asyncio.sleep(5)

    print("Alle mål nådd, posisjonen er helt lukket")

```

### Eksempel 3: redusere risiko ved gevinst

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

    # Åpne posisjon
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Lukk 75 % ved 50 pip gevinst, la 25 % løpe
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Lukk 0.15 lot (75 %), behold 0.05 lot (25 %)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Lukket 75 %, lar 25 % løpe med trailing stop")

                # Flytt gjenværende 0.05 lot til breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Vanlige feil

**Feil 1: volumet er for stort**
```python
# Posisjonen har 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# FEIL: Kan ikke lukke 0.10 eller mer
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Løsning:** lukk alltid mindre enn posisjonens volum
```python
# Lukk en del, ikke alt
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Feil 2: gjenværende volum spores ikke**
```python
# Åpne 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# Lukk 0.05 lot
await sugar.close_position_partial(ticket, volume=0.05)

# FEIL: Kan ikke lukke 0.06 (bare 0.05 gjenstår)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Løsning:** spor eller sjekk gjenværende volum
```python
# Sjekk posisjonens volum før lukking
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Gjenværende volum: {remaining}")

        # Lukk bare det som gjenstår
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Feil 3: flere delvise lukkinger uten å oppdatere volum**
```python
# Åpne 0.30 lot
ticket = await sugar.buy_market(volume=0.30)

# Lukk i steg
await sugar.close_position_partial(ticket, 0.10)  # 0.20 igjen
await sugar.close_position_partial(ticket, 0.10)  # 0.10 igjen
await sugar.close_position_partial(ticket, 0.10)  # 0.00 igjen

# FEIL: Posisjonen er helt lukket, ticket er ugyldig for flere delvise lukkinger
await sugar.close_position_partial(ticket, 0.05)
```

**Løsning:** sjekk om posisjonen fortsatt finnes
```python
# Etter hver delvise lukking, verifiser at posisjonen finnes
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Sjekk om posisjonen fortsatt finnes
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Posisjonen er helt lukket")
```

---

## Tips

**Tips 1: skaler ut med prosent**
```python
# Hent gjeldende posisjonsvolum
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Lukk 50 % av posisjonen
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Lukket 50 %: {close_volume} lot")
```

**Tips 2: kombiner med SL-justering**
```python
# Lukk delvis og flytt SL til breakeven
entry_price = 1.0850

# Lukk 50 %
await sugar.close_position_partial(ticket, volume=0.05)

# Flytt SL til breakeven for det som gjenstår
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tips 3: pyramide-utgangsstrategi**
```python
# Gå ut i pyramideform (større beløp først)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Lukk halvparten
    (0.10, "33%"),  # Lukk en tredjedel av det som gjenstår
    (0.05, "17%")   # La et lite beløp løpe
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Lukket {label}: {volume} lot")

    await asyncio.sleep(60)  # Vent mellom utgangene
```

---

## 📚 Se også

- [close_position](close_position.md) — lukk hele posisjonen
- [close_all_positions](close_all_positions.md) — lukk alle posisjoner
- [modify_position_sltp](modify_position_sltp.md) — endre SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — åpne BUY-posisjon
