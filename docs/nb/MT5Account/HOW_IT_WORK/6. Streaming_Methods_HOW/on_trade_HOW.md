## on_trade — Slik virker det

---

## 📌 Oversikt

`on_trade()` er en lavnivå stream-metode for å abonnere på **alle handelshendelser på kontoen** i sanntid.

Den gir én samlet stream med endringer knyttet til:

* posisjoner
* ordrer
* handler

Metoden deler ikke hendelser i ulike strømmer og utfører ikke forretningslogikk. Den **registrerer bare at handelstilstanden har endret seg**, og overlater tolkning og reaksjon helt og holdent til brukersiden.

I dette eksempelet brukes `on_trade()` som en **universell handelslogger**, som følger og viser alle typer handelshendelser.

---

## Metodesignatur

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Viktige egenskaper:

* asynkron stream-metode (`async for`)
* returnerer en stream med handelshendelser på kontoen
* samler posisjoner, ordrer og handler
* har ingen innebygd tidsavbrudd
* kan stoppes via `cancellation_event` eller eksternt avbrudd

---

## 🧩 Kodeeksempel — Logger for handelshendelser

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
                print(f"[{timestamp}] NEW_POSITION | Indeks: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Indeks: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Indeks: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Indeks: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Indeks: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Indeks: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totalt loggede hendelser: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopper loggeren. Totalt hendelser: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Abonnere på handelshendelser

```python
async for trade_data in account.on_trade():
```

Det opprettes et abonnement på streamen med handelsendringer:

* serveren sender oppdateringer ved enhver handelshendelse
* streamen kjører kontinuerlig
* hver iterasjon er en **samling av endringer**, ikke én enkelt hendelse

---

### 2️⃣ Hendelsesbeholderen `event_data`

```python
event = trade_data.event_data
```

`event_data` inneholder lister med endringer gruppert etter type:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Hver liste kan være tom eller inneholde flere elementer.

---

### 3️⃣ Behandle hendelser som lister

```python
for pos in event.new_positions:
```

Én handelsoppdatering kan inneholde **flere hendelser av samme type**.

Derfor:

* behandlingen skjer alltid via løkker
* du kan ikke anta ett objekt per oppdatering
* koden tåler høy handelsaktivitet

---

### 4️⃣ Logge at hendelser har skjedd

For hver oppdaget hendelse:

* registreres lokal tid
* hendelsestelleren økes
* hendelsestype og indeks vises

Eksempel på logg:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Hendelsesteller

```python
event_count += 1
```

Telleren brukes til:

* å overvåke stream-aktivitet
* feilsøkingsstatistikk
* periodisk utskrift av loggerstatus

```python
if event_count % 10 == 0:
```

Hver tiende hendelse vises et mellomliggende sammendrag.

---

### 6️⃣ Avslutte streamen

I dette eksempelet regnes streamen som uendelig:

* avslutning skjer manuelt (`Ctrl+C`)
* `KeyboardInterrupt` fanges eksplisitt opp
* tilkoblingen lukkes på riktig måte

---

## Endelig ansvarsmodell

**`on_trade()`**:

* leverer handelshendelser
* samler posisjoner, ordrer og handler
* tolker ikke endringene
* tar ikke handelsbeslutninger

**Brukerkode**:

* velger hvilke hendelser som skal behandles
* implementerer reaksjons- eller logikk for logging
* styrer hvor lenge streamen lever

---

## Oppsummering

Dette eksempelet illustrerer mønsteret for én samlet stream med handelshendelser:

**abonner → motta handelshendelser → klassifiser etter type → behandle hver kategori**

Viktige punkter:

* `on_trade()` leverer én samlet stream med all handelsaktivitet (posisjoner, ordrer, handler)
* hver oppdatering kan inneholde flere hendelsestyper samtidig
* brukerkoden har ansvar for:
  * å gå gjennom hendelseslistene (`new_positions`, `disappeared_positions` osv.)
  * å klassifisere hendelsestyper
  * å implementere forretningslogikk per hendelsestype
  * å logge eller reagere på endringer

API-et fungerer som en omfattende kilde til handelshendelser og samler posisjoner, ordrer og handler i én stream, mens all hendelseshåndtering og forretningslogikk blir helt og holdent på brukersiden.
