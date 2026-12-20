## on_trade_transaction — Så fungerar det

---

## 📌 Översikt

`on_trade_transaction()` är en lågnivåmetod för streaming för att ta emot **atomära handelstransaktioner** i realtid.

Varje transaktion speglar **en specifik handelsåtgärd eller tillståndsövergång**, till exempel:

* att en order dyker upp
* en ändring av en orders tillstånd
* ett utförande
* en stängning

Till skillnad från aggregerade handelsströmmar är denna metod avsedd för **granskning, felsökning och återskapande av fullständig händelsehistorik**.

I detta exempel används `on_trade_transaction()` för att **spåra en orders livscykel** genom att registrera alla dess tillstånd via `order_ticket`.

---

## Metodsignatur

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Viktiga egenskaper:

* asynkron stream (`async for`)
* returnerar atomära handelstransaktioner
* aggregerar inga händelser
* lagrar ingen historik
* avsedd för detaljerad analys av handelsprocesser

---

## 🧩 Kodexempel — Spårning av orderns livscykel

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> lista över tillstånd

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIVSCYKEL] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tillstånd: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Pris: {state['price']}")

    except KeyboardInterrupt:
        print("\nStoppar livscykelspårningen...")
        print(f"\nSpårade {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Prenumerera på strömmen av handelstransaktioner

```python
async for tx_data in account.on_trade_transaction():
```

En prenumeration på handelsströmmen på låg nivå skapas:

* servern skickar varje handelstransaktion
* händelserna anländer allteftersom de inträffar
* strömmen aggregerar eller filtrerar inga data

Varje loop-iteration är **en atomär händelse**.

---

### 2️⃣ Extrahera transaktionen

```python
tx = tx_data.trade_transaction
```

`trade_transaction` beskriver en enda handelsåtgärd och innehåller:

* orderidentifierare (`order_ticket`)
* orderns aktuella tillstånd (`order_state`)
* operationstyp
* pris och volym

Detta är den minsta enheten i handelshistoriken.

---

### 3️⃣ Filtrera ordertransaktioner

```python
if tx.order_ticket > 0:
```

Inte varje handelstransaktion rör order.

Filtreringen gör det möjligt att:

* utesluta service- och irrelevanta händelser
* fokusera på orderns livscykel
* inte blanda olika typer av handelsentiteter

---

### 4️⃣ Initiera orderns historik

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Första gången `order_ticket` dyker upp:

* skapas en ny post
* påbörjas insamlingen av tillståndshistoriken
* läggs efterföljande händelser till i tur och ordning

---

### 5️⃣ Registrera orderns tillstånd

```python
order_states[tx.order_ticket].append({...})
```

Varje transaktion sparas som ett steg i livscykeln:

* orderns tillstånd
* operationstyp
* affärsparametrar

Metoden `on_trade_transaction()` lagrar ingen historik — det är användarens ansvar.

---

### 6️⃣ Rekonstruera livscykeln

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Orderns historik visas i sin helhet vid varje ny händelse:

* sekvensen av övergångar är synlig
* praktiskt för att analysera orderns beteende
* användbart för diagnostik och granskning

Detta är en diagnostisk teknik, inte ett obligatoriskt mönster.

---

### 7️⃣ Avsluta strömmen

I detta exempel körs strömmen på obestämd tid:

* avslutningen är manuell (`Ctrl+C`)
* `KeyboardInterrupt` fångas
* anslutningen stängs korrekt

---

## Slutgiltig ansvarsmodell

**`on_trade_transaction()`**:

* levererar atomära handelstransaktioner
* speglar varje steg i handelsprocessen
* aggregerar eller tolkar inga händelser
* lagrar ingen historik

**Användarkoden**:

* grupperar transaktioner
* rekonstruerar livscykler
* utför granskning och analys
* bygger diagnostikverktyg

---

## Sammanfattning

Detta exempel illustrerar mönstret för event sourcing på transaktionsnivå:

**prenumerera → ta emot atomära händelser → gruppera efter entitet → rekonstruera livscykeln**

Viktiga punkter:

* `on_trade_transaction()` levererar atomära handelshändelser, inte aggregerat tillstånd
* varje händelse representerar ett enda steg i handelsprocessen
* användarkoden ansvarar för att:
  * gruppera händelser (efter `order_ticket`)
  * bevara deras ordning
  * rekonstruera meningen på högre nivå (orderns livscykel)

API:et fungerar enbart som en källa till fakta, medan all tolkning, uppbyggnad av historik och analys helt och hållet förblir på användarsidan.
