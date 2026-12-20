## on_trade_transaction — Sådan fungerer det

---

## 📌 Overblik

`on_trade_transaction()` er en lav-niveau-streaming-metode til at modtage **atomiske handelstransaktioner** i realtid.

Hver transaktion afspejler **én specifik handelshandling eller tilstandsovergang**, for eksempel:

* en ordre dukker op
* ændring af en ordres tilstand
* udførelse
* lukning

I modsætning til aggregerede handelsstrømme er denne metode designet til **revision, debugging og rekonstruktion af den fulde begivenhedshistorik**.

I dette eksempel bruges `on_trade_transaction()` til at **spore en ordres livscyklus** ved at registrere alle dens tilstande efter `order_ticket`.

---

## Metodesignatur

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Nøglefunktioner:

* asynkron stream (`async for`)
* returnerer atomiske handelstransaktioner
* aggregerer ikke begivenheder
* gemmer ingen historik
* designet til detaljeret analyse af handelsprocesser

---

## 🧩 Kodeeksempel — Sporing af en ordres livscyklus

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

    order_states = {}  # order_ticket -> liste af tilstande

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

                print(f"\n[LIFECYCLE] Ordre #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopper livscyklus-sporing...")
        print(f"\nSporede {len(order_states)} ordrer")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Abonnér på strømmen af handelstransaktioner

```python
async for tx_data in account.on_trade_transaction():
```

Der oprettes et abonnement på den lav-niveau-handelsstrøm:

* serveren sender hver handelstransaktion
* begivenheder ankommer, efterhånden som de opstår
* strømmen aggregerer eller filtrerer ikke data

Hver løkke-iteration er **én atomisk begivenhed**.

---

### 2️⃣ Udtrækning af transaktionen

```python
tx = tx_data.trade_transaction
```

`trade_transaction` beskriver en enkelt handelshandling og indeholder:

* ordre-identifikator (`order_ticket`)
* ordrens aktuelle tilstand (`order_state`)
* operationstype
* pris og volumen

Dette er den mindste enhed i handelshistorikken.

---

### 3️⃣ Filtrering af ordre-transaktioner

```python
if tx.order_ticket > 0:
```

Ikke enhver handelstransaktion vedrører ordrer.

Filtreringen gør det muligt at:

* udelukke service- og irrelevante begivenheder
* fokusere på ordrens livscyklus
* ikke blande forskellige typer handelsentiteter sammen

---

### 4️⃣ Initialisering af ordrehistorik

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Ved første forekomst af et `order_ticket`:

* oprettes en ny post
* påbegyndes indsamling af tilstandshistorik
* tilføjes efterfølgende begivenheder sekventielt

---

### 5️⃣ Registrering af ordretilstand

```python
order_states[tx.order_ticket].append({...})
```

Hver transaktion gemmes som et livscyklus-trin:

* ordretilstand
* operationstype
* handelsparametre

Metoden `on_trade_transaction()` gemmer ingen historik — dette er brugerens ansvar.

---

### 6️⃣ Rekonstruktion af livscyklus

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Ordrehistorikken vises komplet ved hver ny begivenhed:

* overgangssekvensen er synlig
* bekvemt til at analysere ordrens adfærd
* nyttigt til diagnostik og revision

Dette er en diagnostisk teknik, ikke et obligatorisk mønster.

---

### 7️⃣ Afslutning af strøm

I dette eksempel kører strømmen i det uendelige:

* afslutningen sker manuelt (`Ctrl+C`)
* `KeyboardInterrupt` fanges
* forbindelsen lukkes korrekt

---

## Endelig ansvarsmodel

**`on_trade_transaction()`**:

* leverer atomiske handelstransaktioner
* afspejler hvert trin i handelsprocessen
* aggregerer eller fortolker ikke begivenheder
* gemmer ingen historik

**Brugerkode**:

* grupperer transaktioner
* rekonstruerer livscyklusser
* udfører revision og analyse
* bygger diagnostiske værktøjer

---

## Opsummering

Dette eksempel illustrerer event sourcing-mønstret på transaktionsniveau:

**abonnér → modtag atomiske begivenheder → gruppér efter entitet → rekonstruér livscyklus**

Nøglepunkter:

* `on_trade_transaction()` leverer atomiske handelsbegivenheder, ikke aggregeret tilstand
* hver begivenhed repræsenterer et enkelt trin i handelsprocessen
* brugerkoden er ansvarlig for:
  * at gruppere begivenheder (efter `order_ticket`)
  * at bevare deres rækkefølge
  * at rekonstruere betydning på højere niveau (ordrens livscyklus)

API'et fungerer udelukkende som en kilde til fakta, mens al fortolkning, opbygning af historik og analyse helt og holdent forbliver på brugersiden.
