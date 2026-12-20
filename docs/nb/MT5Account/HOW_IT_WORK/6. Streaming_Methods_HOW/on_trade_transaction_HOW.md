## on_trade_transaction — Slik virker det

---

## 📌 Oversikt

`on_trade_transaction()` er en lavnivå stream-metode for å motta **atomiske handelstransaksjoner** i sanntid.

Hver transaksjon gjenspeiler **én bestemt handelshandling eller tilstandsovergang**, for eksempel:

* en ordre dukker opp
* ordrestatus endres
* utførelse
* lukking

I motsetning til aggregerte handelsstrømmer er denne metoden laget for **revisjon, feilsøking og gjenoppretting av fullstendig hendelseshistorikk**.

I dette eksempelet brukes `on_trade_transaction()` til å **følge ordrers livssyklus**, ved å registrere alle tilstandene deres etter `order_ticket`.

---

## Metodesignatur

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Viktige egenskaper:

* asynkron stream (`async for`)
* returnerer atomiske handelstransaksjoner
* aggregerer ikke hendelser
* lagrer ikke historikk
* laget for detaljert analyse av handelsprosesser

---

## 🧩 Kodeeksempel — Sporing av ordrers livssyklus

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

    order_states = {}  # order_ticket -> liste med tilstander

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
                    print(f"   {i}. Tilstand: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Pris: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopper livssyklussporing...")
        print(f"\nSporet {len(order_states)} ordrer")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Abonnere på streamen med handelstransaksjoner

```python
async for tx_data in account.on_trade_transaction():
```

Det opprettes et abonnement på lavnivå-handelsstrømmen:

* serveren sender hver handelstransaksjon
* hendelser kommer etter hvert som de skjer
* streamen aggregerer eller filtrerer ikke data

Hver iterasjon i løkken er **én atomisk hendelse**.

---

### 2️⃣ Hente ut transaksjonen

```python
tx = tx_data.trade_transaction
```

`trade_transaction` beskriver én handelshandling og inneholder:

* ordreidentifikator (`order_ticket`)
* gjeldende ordrestatus (`order_state`)
* operasjonstype
* pris og volum

Dette er den minste enheten i handelshistorikken.

---

### 3️⃣ Filtrere ordretransaksjoner

```python
if tx.order_ticket > 0:
```

Ikke hver handelstransaksjon gjelder ordrer.

Filtreringen gjør det mulig å:

* utelate tjenestehendelser og irrelevante hendelser
* fokusere på ordrens livssyklus
* unngå å blande ulike typer handelsenheter

---

### 4️⃣ Initialisere ordrehistorikk

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Når `order_ticket` dukker opp første gang:

* opprettes en ny post
* innsamling av tilstandshistorikk starter
* påfølgende hendelser legges til i rekkefølge

---

### 5️⃣ Registrere ordrestatus

```python
order_states[tx.order_ticket].append({...})
```

Hver transaksjon lagres som et steg i livssyklusen:

* ordrestatus
* operasjonstype
* handelsparametere

Metoden `on_trade_transaction()` lagrer ikke historikk — dette er brukerens ansvar.

---

### 6️⃣ Gjenopprette livssyklusen

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Ordrehistorikken vises i sin helhet ved hver ny hendelse:

* rekkefølgen på overgangene er synlig
* praktisk for å analysere ordreoppførsel
* nyttig for diagnostikk og revisjon

Dette er en diagnostisk teknikk, ikke et obligatorisk mønster.

---

### 7️⃣ Avslutte streamen

I dette eksempelet kjører streamen uten tidsbegrensning:

* avslutning skjer manuelt (`Ctrl+C`)
* `KeyboardInterrupt` fanges opp
* tilkoblingen lukkes på riktig måte

---

## Endelig ansvarsmodell

**`on_trade_transaction()`**:

* leverer atomiske handelstransaksjoner
* gjenspeiler hvert steg i handelsprosessen
* aggregerer eller tolker ikke hendelser
* lagrer ikke historikk

**Brukerkode**:

* grupperer transaksjoner
* gjenoppretter livssykluser
* utfører revisjon og analyse
* bygger diagnostikkverktøy

---

## Oppsummering

Dette eksempelet illustrerer mønsteret for hendelseskilde på transaksjonsnivå:

**abonner → motta atomiske hendelser → grupper etter enhet → gjenopprett livssyklus**

Viktige punkter:

* `on_trade_transaction()` leverer atomiske handelshendelser, ikke aggregert tilstand
* hver hendelse representerer ett enkelt steg i handelsprosessen
* brukerkoden har ansvar for:
  * å gruppere hendelser (etter `order_ticket`)
  * å bevare rekkefølgen deres
  * å gjenopprette mening på høyere nivå (ordrens livssyklus)

API-et fungerer utelukkende som en kilde til fakta, mens all tolkning, historikkbygging og analyse blir helt og holdent på brukersiden.
