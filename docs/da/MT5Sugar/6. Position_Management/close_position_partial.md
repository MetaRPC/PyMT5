# Luk position delvist (`close_position_partial`)

> **Sugar-metode:** Lukker en del af en position efter angivet volumen.

**API-information:**

* **Metode:** `sugar.close_position_partial(ticket, volume)`
* **Returnerer:** `True` hvis den delvise lukning lykkedes, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Positionens ticketnummer |
| `volume` | `float` | Ja | - | Volumen, der skal lukkes (skal være mindre end positionens volumen) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis den delvise lukning lykkedes (return_code == 10009), ellers `False` |

**Kaster:**

- `ValueError` hvis positionen ikke findes
- `ValueError` hvis volume >= positionens volumen

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Lukker en angivet volumen af en åben position
- Den resterende volumen forbliver som den oprindelige position
- Opretter en modsatrettet markedsordre for den angivne volumen
- Den oprindelige positions ticket bevares med reduceret volumen

**Vigtige adfærdsmønstre:**

- Volumen skal være mindre end positionens volumen
- BUY-positioner: lukkes med SELL til BID-kurs
- SELL-positioner: lukkes med BUY til ASK-kurs
- Den resterende position beholder samme ticketnummer
- Bruger standard-slippage på 10 points

---

## ⚡ Under motorhjelmen

```
MT5Sugar.close_position_partial()
    ↓ henter positionen
MT5Service.get_opened_orders()
    ↓ validerer volume < position.volume
    ↓ bestemmer modsat ordretype
    ↓ henter den aktuelle kurs
MT5Service.get_symbol_tick()
    ↓ bygger OrderSendRequest (modsat retning)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar henter alle positioner for at finde den matchende ticket
2. Kaster ValueError, hvis positionen ikke findes
3. Validerer volume < position.volume (kaster hvis >=)
4. Bestemmer modsat ordretype (BUY→SELL, SELL→BUY)
5. Henter den aktuelle tick-kurs (BID for SELL, ASK for BUY)
6. Opretter OrderSendRequest med modsat operation og delvis volumen
7. Sender ordren via Service.place_order()
8. Returnerer True, hvis returned_code == 10009

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Hvornår skal den bruges

**Brug `close_position_partial()`, når:**

- Du tager delvis profit ved mål
- Du gradvist skalerer ud af positioner
- Du reducerer eksponering, mens positionen holdes åben
- Du implementerer trinvise exit-strategier

**Brug den ikke, når:**

- Du vil lukke hele positionen (brug `close_position()`)
- Volumen er lig med eller overstiger positionens volumen
- Positionen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: Tag halv profit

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

    # Åbn en position på 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position åbnet: #{ticket}, 0.10 lots")

    # Vent på profit (forenklet)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Luk halvdelen af positionen
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Lukkede 0.05 lots, 0.05 lots tilbage")
    else:
        print("Delvis lukning fejlede")

```

### Eksempel 2: Trinvis exit-strategi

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

    # Åbn en position på 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots ved {entry_price}")

    # Gå ud i 3 trin
    targets = [
        (entry_price + 0.0030, 0.10, "Mål 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Mål 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Mål 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Vent på, at kursen når målet
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Lukkede {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("Alle mål nået, positionen er helt lukket")

```

### Eksempel 3: Risikoreduktion ved profit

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

    # Åbn position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Luk 75% ved 50 pips profit, lad 25% løbe
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Luk 0.15 lots (75%), behold 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Lukkede 75%, lader 25% løbe med trailing stop")

                # Flyt de resterende 0.05 lots til break-even
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Almindelige faldgruber

**Faldgrube 1: Volumen for stor**
```python
# Positionen har 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# FEJL: Kan ikke lukke 0.10 eller mere
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Løsning:** Luk altid mindre end positionens volumen
```python
# Luk en del, ikke det hele
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Faldgrube 2: Ikke at holde styr på den resterende volumen**
```python
# Åbn 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Luk 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# FEJL: Kan ikke lukke 0.06 (kun 0.05 tilbage)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Løsning:** Hold styr på eller tjek den resterende volumen
```python
# Tjek positionens volumen før lukning
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Resterende volumen: {remaining}")

        # Luk kun det, der er tilbage
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Faldgrube 3: Flere delvise lukninger opdaterer ikke volumen**
```python
# Åbn 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Luk i trin
await sugar.close_position_partial(ticket, 0.10)  # 0.20 tilbage
await sugar.close_position_partial(ticket, 0.10)  # 0.10 tilbage
await sugar.close_position_partial(ticket, 0.10)  # 0.00 tilbage

# FEJL: Positionen er helt lukket, ticket ugyldig til yderligere delvise lukninger
await sugar.close_position_partial(ticket, 0.05)
```

**Løsning:** Tjek om positionen stadig eksisterer
```python
# Efter hver delvis lukning verificeres, at positionen eksisterer
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Tjek om positionen stadig eksisterer
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Positionen er helt lukket")
```

---

## Pro-tips

**Tip 1: Skaler ud med procent**
```python
# Hent positionens aktuelle volumen
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Luk 50% af positionen
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Lukkede 50%: {close_volume} lots")
```

**Tip 2: Kombiner med SL-justering**
```python
# Luk delvist og flyt SL til break-even
entry_price = 1.0850

# Luk 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Flyt SL til break-even for resten
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Tip 3: Pyramide-exit-strategi**
```python
# Gå ud i pyramideform (større mængder først)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Luk halvdelen
    (0.10, "33%"),  # Luk en tredjedel af resten
    (0.05, "17%")   # Lad en lille mængde løbe
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Lukkede {label}: {volume} lots")

    await asyncio.sleep(60)  # Vent mellem exits
```

---

## 📚 Se også

- [close_position](close_position.md) - Luk hele positionen
- [close_all_positions](close_all_positions.md) - Luk alle positioner
- [modify_position_sltp](modify_position_sltp.md) - Ændr SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Åbn en BUY-position
