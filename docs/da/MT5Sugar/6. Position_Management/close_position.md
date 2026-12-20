# Luk position helt (`close_position`)

> **Sugar-metode:** Lukker en åben position efter ticketnummer med ét kald.

**API-information:**

* **Metode:** `sugar.close_position(ticket: int)`
* **Returnerer:** `True` hvis lukningen lykkedes, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer på den position, der skal lukkes |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis positionen blev lukket (return_code == 10009), ellers `False` |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Lukker hele positionen efter ticketnummer
- Opretter automatisk en modsatrettet markedsordre (BUY→SELL, SELL→BUY)
- Returnerer en boolesk statusangivelse for succes
- Validerer returkoden fra terminalen

**Vigtige adfærdsmønstre:**

- BUY-positioner lukkes med SELL til BID-kurs
- SELL-positioner lukkes med BUY til ASK-kurs
- Returnerer False, hvis lukningen fejlede (ingen exception)
- Positionen fjernes fra terminalen ved succes

---

## ⚡ Under motorhjelmen

```
MT5Sugar.close_position()
    ↓ bygger OrderCloseRequest
MT5Service.close_order()
    ↓ kalder
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Kaldkæde:**

1. Sugar opretter OrderCloseRequest med ticket
2. Sugar kalder Service.close_order()
3. Service videresender til Account.order_close()
4. Account sender en gRPC-anmodning til terminalen
5. Terminalen opretter en modsatrettet markedsordre for at lukke positionen
6. Sugar tjekker return_code == 10009 (TRADE_RETCODE_DONE)
7. Returnerer True ved succes, False ved fejl

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Hvornår skal den bruges

**Brug `close_position()`, når:**

- Du har brug for at gå helt ud af en position
- Tag profit eller begræns tab manuelt
- Nødlukning af en position
- Oprydning ved afslutning af en handelssession

**Brug den ikke, når:**

- Du vil lukke delvist (brug `close_position_partial()`)
- Du vil lukke alle positioner (brug `close_all_positions()`)
- Positionen allerede er lukket

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende lukning af position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"Position åbnet: #{ticket}")

    # Luk position
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} lukket korrekt")
    else:
        print(f"Kunne ikke lukke position #{ticket}")
```

### Eksempel 2: Lukning med profittjek

```python
async def close_with_profit_check():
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

    # Overvåg profit
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Aktuel profit: ${profit:.2f}")

        # Luk hvis profit >= $50 eller tab >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position lukket ved ${profit:.2f}")
                break
            else:
                print("Lukning fejlede, prøver igen...")

        await asyncio.sleep(5)
```

### Eksempel 3: Luk flere positioner

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åbn flere positioner
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Luk hver position
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Lukkede #{ticket}")
        else:
            print(f"Fejlede #{ticket}")
```

---

## Almindelige faldgruber

**Faldgrube 1: Ikke at tjekke returværdien**
```python
# DÅRLIGT: At antage, at lukningen altid lykkes
await sugar.close_position(ticket)
# Positionen kan stadig være åben, hvis lukningen fejlede!
```

**Løsning:** Tjek altid returværdien
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} kunne ikke lukkes")
    # Håndter fejlen (prøv igen, alarmer osv.)
```

**Faldgrube 2: At prøve at lukke en allerede lukket position**
```python
# Luk position
await sugar.close_position(ticket)

# FEJL: Prøver at lukke igen
await sugar.close_position(ticket)  # Returnerer False
```

**Løsning:** Hold styr på lukkede positioner
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Senere: tjek før lukning
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Faldgrube 3: At ignorere markedsforhold**
```python
# Markedet er lukket i weekenden
success = await sugar.close_position(ticket)  # Returnerer False
```

**Løsning:** Tjek markedets åbningstider, eller håndter det elegant
```python
success = await sugar.close_position(ticket)

if not success:
    # Kunne være lukket marked, forbindelsesproblem osv.
    print("Lukning fejlede - tjek markedets status")
```

---

## Pro-tips

**Tip 1: Brug med try-except for robusthed**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position lukket")
    else:
        print("Lukning returnerede False")

except Exception as e:
    print(f"Exception under lukning: {e}")
```

**Tip 2: Kombiner med et profittjek på positionen**
```python
# Hent den endelige profit før lukning
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Lukket med profit: ${profit:.2f}")
```

**Tip 3: Luk positioner efter magic number**
```python
# Hent alle positioner
positions_data = await sugar._service.get_opened_orders()

# Luk kun positioner med et bestemt magic
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Lukkede magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Se også

- [close_all_positions](close_all_positions.md) - Luk alle åbne positioner
- [close_position_partial](close_position_partial.md) - Luk en position delvist
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Åbn en BUY-position
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Åbn en SELL-position
