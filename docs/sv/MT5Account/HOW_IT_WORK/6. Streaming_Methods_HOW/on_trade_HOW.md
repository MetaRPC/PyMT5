## on_trade — Så fungerar det

---

## 📌 Översikt

`on_trade()` är en lågnivåmetod för streaming för att prenumerera på **alla kontots handelshändelser** i realtid.

Den tillhandahåller en enhetlig ström av ändringar relaterade till:

* positioner
* order
* affärer

Metoden delar inte upp händelserna i olika strömmar och utför ingen affärslogik. Den **registrerar endast att handelstillståndet har ändrats** och överlåter tolkning och reaktion helt och hållet till användarsidan.

I detta exempel används `on_trade()` som en **universell handelslogger** som spårar och visar alla typer av handelshändelser.

---

## Metodsignatur

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Viktiga egenskaper:

* asynkron metod för streaming (`async for`)
* returnerar en ström av kontots handelshändelser
* kombinerar positioner, order och affärer
* har ingen inbyggd timeout
* kan stoppas via `cancellation_event` eller ett externt avbrott

---

## 🧩 Kodexempel — Logger för handelshändelser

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
                print(f"[{timestamp}] NY_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] STÄNGD_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPPDATERAD_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NY_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATUSÄNDRING | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NY_AFFÄR | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totalt loggade händelser: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStoppar loggern. Totalt antal händelser: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Prenumerera på handelshändelserna

```python
async for trade_data in account.on_trade():
```

En prenumeration på strömmen av handelsändringar skapas:

* servern skickar uppdateringar vid varje handelshändelse
* strömmen är kontinuerligt aktiv
* varje iteration är en **sats av ändringar**, inte en enda händelse

---

### 2️⃣ Händelsebehållaren `event_data`

```python
event = trade_data.event_data
```

`event_data` innehåller listor över ändringar grupperade efter typ:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Varje lista kan vara tom eller innehålla flera element.

---

### 3️⃣ Bearbeta händelser som listor

```python
for pos in event.new_positions:
```

En enda handelsuppdatering kan omfatta **flera händelser av samma typ**.

Därför:

* sker bearbetningen alltid via loopar
* kan man inte anta ett objekt per uppdatering
* är koden motståndskraftig mot hög handelsaktivitet

---

### 4️⃣ Logga händelsefakta

För varje upptäckt händelse:

* registreras den lokala tiden
* ökas händelseräknaren
* visas händelsens typ och dess index

Exempel på logg:

```
[2026-02-05 12:01:22] NY_POSITION | Index: 123456
```

---

### 5️⃣ Händelseräknare

```python
event_count += 1
```

Räknaren används för:

* att övervaka strömmens aktivitet
* statistik för felsökning
* periodisk utskrift av loggerns tillstånd

```python
if event_count % 10 == 0:
```

Var tionde händelse visas en mellanliggande sammanfattning.

---

### 6️⃣ Avsluta strömmen

I detta exempel betraktas strömmen som oändlig:

* avslutningen görs manuellt (`Ctrl+C`)
* `KeyboardInterrupt` fångas uttryckligen
* anslutningen stängs korrekt

---

## Slutgiltig ansvarsmodell

**`on_trade()`**:

* levererar handelshändelser
* kombinerar positioner, order och affärer
* tolkar inga ändringar
* fattar inga handelsbeslut

**Användarkoden**:

* väljer vilka händelser som ska bearbetas
* implementerar logik för reaktion eller loggning
* hanterar strömmens livslängd

---

## Sammanfattning

Detta exempel illustrerar mönstret för enhetlig streaming av handelshändelser:

**prenumerera → ta emot handelshändelser → klassificera efter typ → bearbeta varje kategori**

Viktiga punkter:

* `on_trade()` levererar en enhetlig ström av all handelsaktivitet (positioner, order, affärer)
* varje uppdatering kan innehålla flera händelsetyper samtidigt
* användarkoden ansvarar för att:
  * iterera genom händelselistorna (`new_positions`, `disappeared_positions` osv.)
  * klassificera händelsetyperna
  * implementera affärslogik per händelsetyp
  * logga eller reagera på ändringar

API:et fungerar som en heltäckande källa för handelshändelser och kombinerar positioner, order och affärer i en enda ström, medan all händelsehantering och affärslogik helt och hållet förblir på användarsidan.
