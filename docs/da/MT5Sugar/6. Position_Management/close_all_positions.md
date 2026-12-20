# Luk alle positioner (`close_all_positions`)

> **Sugar-metode:** Lukker alle åbne positioner, eventuelt filtreret efter symbol.

**API-information:**

* **Metode:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Returnerer:** Antal lukkede positioner (`int`)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Hvis angivet, lukkes kun positioner for dette symbol |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antal positioner, der blev lukket korrekt |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter alle åbne positioner fra terminalen
- Lukker hver position én efter én
- Filtrerer eventuelt efter symbol
- Fortsætter med at lukke, selv om nogle fejler

**Vigtige adfærdsmønstre:**

- Returnerer antallet af positioner, der blev lukket korrekt
- Filtrerer efter symbol, hvis det er angivet
- Fortsætter ved individuelle fejl (fejlen logges)
- Sikker ved en tom positionsliste (returnerer 0)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.close_all_positions()
    ↓ henter alle positioner
MT5Service.get_opened_orders()
    ↓ itererer og lukker hver enkelt
MT5Sugar.close_position() (for hver)
    ↓ kalder
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders() for at hente alle positioner
2. Sugar itererer gennem position_infos-listen
3. Hvis et symbolfilter er angivet, springes positioner, der ikke matcher symbolet, over
4. For hver position kaldes close_position() internt
5. Tæller de vellykkede lukninger (hvor close_position returnerede True)
6. Fortsætter, selv om individuelle lukninger fejler (logger fejlen)
7. Returnerer det samlede antal vellykkede lukninger

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Intern lukning: `src/pymt5/mt5_sugar.py:1141`

---

## Hvornår skal den bruges

**Brug `close_all_positions()`, når:**

- Oprydning ved afslutning af handelsdag/-session
- Nødudgang af alle positioner
- Nulstilling eller genstart af strategi
- Kontoomfattende risikostyring

**Brug den ikke, når:**

- Du vil lukke en bestemt position (brug `close_position()`)
- Du har brug for delvise lukninger (brug `close_position_partial()`)
- Du vil holde nogle positioner åbne

---

## 🔗 Eksempler

### Eksempel 1: Luk alle positioner (uden filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åbn flere positioner
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Åbnede positioner: #{ticket1}, #{ticket2}, #{ticket3}")

    # Luk alle positioner
    closed_count = await sugar.close_all_positions()

    print(f"Lukkede {closed_count} positioner")

# Output:
# Åbnede positioner: #123456, #123457, #123458
# Lukkede 3 positioner
```

### Eksempel 2: Luk positioner for et bestemt symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Åbn positioner på forskellige symboler
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Luk kun EURUSD-positioner
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Lukkede {eurusd_closed} EURUSD-positioner")
    print("GBPUSD-position er stadig åben")

# Output:
# Lukkede 2 EURUSD-positioner
# GBPUSD-position er stadig åben
```

### Eksempel 3: Oprydning ved dagens afslutning

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Handelslogik i løbet af dagen...
    # (åbn positioner, overvåg osv.)

    # Kl. 17:00 lukkes alle positioner
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # kl. 17:00

        if now >= close_time:
            print("Dagens afslutning - lukker alle positioner")

            closed_count = await sugar.close_all_positions()
            print(f"Lukkede {closed_count} positioner")

            # Vis den endelige saldo
            balance = await sugar.get_balance()
            print(f"Endelig saldo: ${balance}")

            break

        await asyncio.sleep(60)  # Tjek hvert minut
```

---

## Almindelige faldgruber

**Faldgrube 1: At forvente, at alle positioner lukkes**
```python
# Nogle positioner kan fejle under lukning
closed = await sugar.close_all_positions()

# Hvis du havde 5 positioner, kan closed være 4 eller 3
# (nogle kan fejle på grund af markedsforhold osv.)
```

**Løsning:** Tjek returværdien og verificer
```python
# Hent antallet før lukning
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Luk alle
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Advarsel: Kun {closed_count}/{initial_count} lukket")
    # Prøv igen eller undersøg
```

**Faldgrube 2: Lukning af positioner med afventende ordrer**
```python
# close_all_positions() lukker kun POSITIONER, ikke AFVENTENDE ORDRER
await sugar.buy_limit(price=1.0840)  # Afventende ordre
await sugar.buy_market()              # Åben position

closed = await sugar.close_all_positions()  # Lukker kun positionen
# Afventende ordre er stadig aktiv!
```

**Løsning:** Annuller afventende ordrer separat
```python
# Luk positioner
await sugar.close_all_positions()

# Bemærk: close_all_positions() lukker kun åbne positioner; afventende ordrer
# påvirkes ikke og skal annulleres via service-/account-laget.
```

**Faldgrube 3: Ikke at håndtere delvise fejl**
```python
# Hvis 1 ud af 5 fejler, bemærker du det måske ikke
closed = await sugar.close_all_positions()
# Fortsætter stille, returnerer 4 i stedet for 5
```

**Løsning:** Log og tjek
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Kunne ikke lukke {initial - closed} positioner")

    # Tjek hvilke positioner der er tilbage
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} er stadig åben")
```

---

## Pro-tips

**Tip 1: Hent den samlede profit før lukning**
```python
# Tjek den samlede profit/tab før alle lukkes
total_profit = await sugar.get_floating_profit()

print(f"Samlet P&L: ${total_profit:.2f}")

# Luk alle positioner
closed = await sugar.close_all_positions()

print(f"Lukkede {closed} positioner med ${total_profit:.2f} P&L")
```

**Tip 2: Luk symbol for symbol i rækkefølge**
```python
# Luk positioner symbol for symbol for bedre kontrol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: lukkede {count} positioner")
    total_closed += count

print(f"Lukket i alt: {total_closed}")
```

**Tip 3: Prøv igen ved delvis fejl**
```python
# Prøv at lukke de resterende positioner igen
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Alle positioner lukket")
        break

    print(f"Forsøg {attempt + 1}: Lukker {remaining} positioner")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Alle positioner lukket")
        break

    await asyncio.sleep(2)  # Vent før næste forsøg
```

---

## 📚 Se også

- [close_position](close_position.md) - Luk en bestemt position efter ticket
- [close_position_partial](close_position_partial.md) - Luk en position delvist
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Hent den samlede urealiserede profit
