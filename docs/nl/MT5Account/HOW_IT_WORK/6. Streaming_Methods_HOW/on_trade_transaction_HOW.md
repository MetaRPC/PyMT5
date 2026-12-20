## on_trade_transaction — Hoe het werkt

---

## 📌 Overzicht

`on_trade_transaction()` is een low-level streaming-methode om **atomaire trading-transacties** in real-time te ontvangen.

Elke transactie weerspiegelt **één specifieke trading-actie of statusovergang**, bijvoorbeeld:

* het verschijnen van een order
* een statuswijziging van een order
* een uitvoering
* een sluiting

In tegenstelling tot geaggregeerde trading-streams is deze methode ontworpen voor **auditing, debugging en het herstellen van de volledige gebeurtenishistorie**.

In dit voorbeeld wordt `on_trade_transaction()` gebruikt om **de levenscyclus van orders te volgen**, waarbij al hun statussen worden geregistreerd op basis van `order_ticket`.

---

## Methodesignatuur

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Belangrijkste kenmerken:

* asynchrone stream (`async for`)
* geeft atomaire trading-transacties terug
* aggregeert geen gebeurtenissen
* bewaart geen historie
* ontworpen voor gedetailleerde analyse van trading-processen

---

## 🧩 Codevoorbeeld — Tracker van de levenscyclus van orders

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

    order_states = {}  # order_ticket -> lijst met statussen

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

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Status: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Prijs: {state['price']}")

    except KeyboardInterrupt:
        print("\nLifecycle-tracker stoppen...")
        print(f"\n{len(order_states)} orders gevolgd")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Abonneren op de trade-transactiestream

```python
async for tx_data in account.on_trade_transaction():
```

Er wordt een abonnement op de low-level trading-stream gemaakt:

* de server verzendt elke trading-transactie
* de gebeurtenissen komen binnen zodra ze zich voordoen
* de stream aggregeert of filtert de gegevens niet

Elke iteratie van de lus is **één atomaire gebeurtenis**.

---

### 2️⃣ De transactie uitlezen

```python
tx = tx_data.trade_transaction
```

`trade_transaction` beschrijft een enkele trading-actie en bevat:

* de identifier van de order (`order_ticket`)
* de huidige status van de order (`order_state`)
* het type operatie
* prijs en volume

Dit is de minimale eenheid van de trading-historie.

---

### 3️⃣ Order-transacties filteren

```python
if tx.order_ticket > 0:
```

Niet elke trading-transactie heeft betrekking op orders.

Het filteren maakt het mogelijk om:

* service- en irrelevante gebeurtenissen uit te sluiten
* je te richten op de levenscyclus van de order
* verschillende soorten trading-entiteiten niet door elkaar te halen

---

### 4️⃣ De orderhistorie initialiseren

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Bij het eerste verschijnen van `order_ticket`:

* wordt er een nieuw record gemaakt
* begint het verzamelen van de statushistorie
* worden de volgende gebeurtenissen achtereenvolgens toegevoegd

---

### 5️⃣ De orderstatus registreren

```python
order_states[tx.order_ticket].append({...})
```

Elke transactie wordt opgeslagen als een stap in de levenscyclus:

* de status van de order
* het type operatie
* de parameters van de deal

De methode `on_trade_transaction()` bewaart geen historie — dit is de verantwoordelijkheid van de gebruiker.

---

### 6️⃣ De levenscyclus reconstrueren

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

De orderhistorie wordt bij elke nieuwe gebeurtenis volledig weergegeven:

* de volgorde van de overgangen is zichtbaar
* handig voor het analyseren van het gedrag van de order
* nuttig voor diagnostiek en auditing

Dit is een diagnostische techniek, geen verplicht patroon.

---

### 7️⃣ Beëindiging van de stream

In dit voorbeeld loopt de stream oneindig door:

* de beëindiging gebeurt handmatig (`Ctrl+C`)
* `KeyboardInterrupt` wordt opgevangen
* de verbinding wordt correct gesloten

---

## Uiteindelijk verantwoordelijkheidsmodel

**`on_trade_transaction()`**:

* levert atomaire trading-transacties
* weerspiegelt elke stap van het trading-proces
* aggregeert of interpreteert de gebeurtenissen niet
* bewaart geen historie

**Gebruikerscode**:

* groepeert de transacties
* reconstrueert de levenscycli
* voert auditing en analyse uit
* bouwt diagnostische tools

---

## Samenvatting

Dit voorbeeld illustreert het event-sourcing-patroon op transactieniveau:

**abonneren → atomaire gebeurtenissen ontvangen → groeperen per entiteit → levenscyclus reconstrueren**

Belangrijkste punten:

* `on_trade_transaction()` levert atomaire trade-gebeurtenissen, geen geaggregeerde status
* elke gebeurtenis vertegenwoordigt een enkele stap in het trading-proces
* de gebruikerscode is verantwoordelijk voor:
  * het groeperen van de gebeurtenissen (op `order_ticket`)
  * het behouden van hun volgorde
  * het reconstrueren van de betekenis op hoger niveau (de levenscyclus van de order)

De API fungeert puur als bron van feiten, terwijl alle interpretatie, het opbouwen van de historie en de analyse volledig aan de gebruikerskant blijven.
