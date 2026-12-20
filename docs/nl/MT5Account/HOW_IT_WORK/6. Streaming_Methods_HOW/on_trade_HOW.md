## on_trade — Hoe het werkt

---

## 📌 Overzicht

`on_trade()` is een low-level streaming-methode om te abonneren op **alle trading-gebeurtenissen van het account** in real-time.

Ze levert een uniforme stream van wijzigingen met betrekking tot:

* posities
* orders
* deals

De methode scheidt de gebeurtenissen niet in verschillende streams en voert geen bedrijfslogica uit. Ze **registreert alleen het feit dat de trading-status is gewijzigd**, en laat de interpretatie en reactie volledig aan de gebruikerskant over.

In dit voorbeeld wordt `on_trade()` gebruikt als een **universele trading-logger**, die alle soorten trading-gebeurtenissen volgt en weergeeft.

---

## Methodesignatuur

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Belangrijkste kenmerken:

* asynchrone streaming-methode (`async for`)
* geeft een stream van trading-gebeurtenissen van het account terug
* combineert posities, orders en deals
* heeft geen ingebouwde time-out
* kan worden gestopt via `cancellation_event` of een externe onderbreking

---

## 🧩 Codevoorbeeld — Logger van trade-gebeurtenissen

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_POSITIE | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] GESLOTEN_POSITIE | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] BIJGEWERKTE_POSITIE | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATUSWIJZIGING | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NIEUWE_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totaal aantal gelogde gebeurtenissen: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nLogger stoppen. Totaal aantal gebeurtenissen: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Abonneren op trading-gebeurtenissen

```python
async for trade_data in account.on_trade():
```

Er wordt een abonnement op de stream van trading-wijzigingen gemaakt:

* de server verzendt updates bij elke trading-gebeurtenis
* de stream werkt continu
* elke iteratie is een **batch wijzigingen**, geen enkele gebeurtenis

---

### 2️⃣ De gebeurteniscontainer `event_data`

```python
event = trade_data.event_data
```

`event_data` bevat lijsten met wijzigingen, gegroepeerd per type:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Elke lijst kan leeg zijn of meerdere elementen bevatten.

---

### 3️⃣ Gebeurtenissen als lijsten verwerken

```python
for pos in event.new_positions:
```

Een enkele trading-update kan **meerdere gebeurtenissen van hetzelfde type** bevatten.

Daarom:

* wordt de verwerking altijd via lussen gedaan
* kun je niet uitgaan van één object per update
* is de code bestand tegen hoge trading-activiteit

---

### 4️⃣ De feiten van gebeurtenissen loggen

Voor elke gedetecteerde gebeurtenis:

* wordt de lokale tijd vastgelegd
* wordt de gebeurtenisteller verhoogd
* worden het gebeurtenistype en de index ervan weergegeven

Logvoorbeeld:

```
[2026-02-05 12:01:22] NIEUWE_POSITIE | Index: 123456
```

---

### 5️⃣ De gebeurtenisteller

```python
event_count += 1
```

De teller wordt gebruikt voor:

* het monitoren van de streamactiviteit
* debug-statistieken
* periodieke uitvoer van de status van de logger

```python
if event_count % 10 == 0:
```

Om de 10 gebeurtenissen wordt er een tussentijdse samenvatting weergegeven.

---

### 6️⃣ Beëindiging van de stream

In dit voorbeeld wordt de stream als oneindig beschouwd:

* de beëindiging gebeurt handmatig (`Ctrl+C`)
* `KeyboardInterrupt` wordt expliciet opgevangen
* de verbinding wordt correct gesloten

---

## Uiteindelijk verantwoordelijkheidsmodel

**`on_trade()`**:

* levert trading-gebeurtenissen
* combineert posities, orders en deals
* interpreteert de wijzigingen niet
* neemt geen trading-beslissingen

**Gebruikerscode**:

* kiest welke gebeurtenissen worden verwerkt
* implementeert de reactie- of logging-logica
* beheert de levensduur van de stream

---

## Samenvatting

Dit voorbeeld illustreert het patroon van het streamen van uniforme trading-gebeurtenissen:

**abonneren → trade-gebeurtenissen ontvangen → classificeren per type → elke categorie verwerken**

Belangrijkste punten:

* `on_trade()` levert een uniforme stream van alle trading-activiteit (posities, orders, deals)
* elke update kan meerdere gebeurtenistypes tegelijk bevatten
* de gebruikerscode is verantwoordelijk voor:
  * het itereren door de gebeurtenislijsten (`new_positions`, `disappeared_positions` enz.)
  * het classificeren van de gebeurtenistypes
  * het implementeren van de bedrijfslogica per gebeurtenistype
  * het loggen van of reageren op de wijzigingen

De API fungeert als een alomvattende bron van trading-gebeurtenissen, die posities, orders en deals combineert in één stream, terwijl alle afhandeling van gebeurtenissen en de bedrijfslogica volledig aan de gebruikerskant blijven.
