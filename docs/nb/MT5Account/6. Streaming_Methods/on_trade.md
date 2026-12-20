# Stream handelshendelser

> **Forespørsel:** abonner på alle handelsrelaterte hendelser: ordre, handler, posisjoner.

**API-informasjon:**

* **Python API:** `MT5Account.on_trade(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.SubscriptionService`
* **Proto-definisjon:** `OnTrade` (definert i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Lavnivåklient (generert):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Abonnerer på alle handelsrelaterte hendelser: ordre, handler, posisjoner.

        Gir:
            OnTradeData: Data for handelshendelse.
        """
```

**Forespørselsmelding:**

```protobuf
message OnTradeRequest {
  // Ingen parametere - abonnerer på alle handelshendelser
}
```

## 💬 Det viktigste

* **Hva det er.** Sanntids stream av all handelsaktivitet på kontoen.
* **Hvorfor du trenger det.** Overvåk handler, oppdag posisjonsendringer, følg ordreutførelse.
* **Hendelsesstyrt.** Oppdateringer utløses med en gang når handelshendelser skjer.

---

## 🎯 Formål

Bruk den til å:

* Overvåke all handelsaktivitet i sanntid
* Oppdage når posisjoner åpnes eller lukkes
* Følge livssyklusen til ventende ordre
* Bygge systemer for logging av handelshendelser
* Lage handelsvarsler
* Synkronisere lokal tilstand med MT5


---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte strømming (valgfritt)  |

---

## ⬆️ Utdata - async-generator

Returnerer en async-generator som gir `OnTradeData`-objekter.

**Felt i OnTradeData:**

| Felt                          | Type                      | Beskrivelse                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Hendelsestype                        |
| `event_data`                  | `OnTradeEventData`        | Detaljert hendelsesinformasjon       |
| `account_info`                | `OnEventAccountInfo`      | Gjeldende kontotilstand              |
| `terminal_instance_guid_id`   | `str`                     | Identifikator for terminalinstans    |

**Felt i OnTradeEventData (alle er repeated/lister):**

| Felt                          | Type                              | Beskrivelse                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nye ventende ordre opprettet         |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Ventende ordre fjernet               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordre med tilstandsendringer         |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nye posisjoner åpnet                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Posisjoner lukket                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Posisjoner endret                    |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nye historiske ordre                 |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Historiske ordre fjernet             |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Historiske ordre oppdatert         |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nye handler i historikken             |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Handler fjernet fra historikken       |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Handler oppdatert i historikken      |

**Struktur og bruk av ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Hendelsesgruppetype
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Bruker: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Bruker: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Bruker: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Bruker: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Bruker: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Bruker: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Bruker: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Bruker: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum for hendelsesgruppetype (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Brukes i feltet `OnTradeData.type`:

| Navn           | Verdi | Beskrivelse                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Hendelse for ordreresultat           |
| `OrderUpdate`  | 1     | Hendelse for ordreoppdatering        |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum som brukes i nestede strukturer:**

Følgende enum brukes av de nestede meldingstypene inne i `OnTradeEventData`:

| Nestet struktur               | Brukes i felt                                     | Enum som brukes                                                                                                 |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum for posisjonstype (SUB_ENUM_POSITION_TYPE):**

| Navn                       | Verdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Kjøpsposisjon                        |
| `SUB_POSITION_TYPE_SELL`   | 1     | Salgsposisjon                        |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum for posisjonsårsak (SUB_ENUM_POSITION_REASON):**

| Navn                           | Verdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posisjon åpnet fra skrivebordsterminal|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Posisjon åpnet fra mobilapp          |
| `SUB_POSITION_REASON_WEB`      | 2     | Posisjon åpnet fra webterminal       |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Posisjon åpnet av Expert Advisor     |
| `SUB_POSITION_REASON_SL`       | 4     | Posisjon lukket av Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | Posisjon lukket av Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | Posisjon lukket av Stop Out          |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum for ordretype (SUB_ENUM_ORDER_TYPE):**

| Navn                              | Verdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Markedskjøpsordre                    |
| `SUB_ORDER_TYPE_SELL`             | 1     | Markedssalgsordre                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ventende buy limit-ordre             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ventende sell limit-ordre            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ventende buy stop-ordre              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ventende sell stop-ordre             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ventende buy stop limit-ordre        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ventende sell stop limit-ordre       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum for ordretilstand (SUB_ENUM_ORDER_STATE):**

| Navn                              | Verdi | Beskrivelse                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordre sjekket, men ennå ikke godtatt |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordre godtatt                        |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordre kansellert av klient           |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordre delvis utført                  |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordre fullt utført                   |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordre avvist                         |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordre utløpt                         |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordre registreres                    |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordre endres                         |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordre slettes                        |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum for dealtype (SUB_ENUM_DEAL_TYPE):**

| Navn                                  | Verdi | Beskrivelse                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Kjøpsdeal                            |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Salgsdeal                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldooperasjon                       |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kredittoperasjon                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Tilleggsgebyr                        |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korreksjon                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Kommisjon                            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum for ordretidstype (SUB_ENUM_ORDER_TYPE_TIME):**

| Navn                           | Verdi | Beskrivelse                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Gyldig til kansellering              |
| `SUB_ORDER_TIME_DAY`           | 1     | Gyldig til gjeldende handelsdag      |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Gyldig til angitt dato               |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Gyldig til angitt dag                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum for ordrefyllingstype (SUB_ENUM_ORDER_TYPE_FILLING):**

| Navn                         | Verdi | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum for ordreårsak (SUB_ENUM_ORDER_REASON):**

| Navn                         | Verdi | Beskrivelse                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordre lagt inn fra skrivebordsterminal |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordre lagt inn fra mobilapp          |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordre lagt inn fra webterminal       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordre lagt inn av Expert Advisor     |
| `SUB_ORDER_REASON_SL`        | 5     | Ordre utløst av Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Ordre utløst av Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Ordre utløst av Stop Out             |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum for deal-inngangstype (SUB_ENUM_DEAL_ENTRY):**

| Navn                       | Verdi | Beskrivelse                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Inngang i markedet                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Utgang fra markedet                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Reversering                          |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum for dealårsak (SUB_ENUM_DEAL_REASON):**

| Navn                                 | Verdi | Beskrivelse                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal fra skrivebordsterminal         |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal fra mobilapp                    |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal fra webterminal                 |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal av Expert Advisor               |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal av Stop Loss                    |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal av Take Profit                  |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal av Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal av rollover                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal av variasjonsmargin             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal av split                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal av selskapshendelse             |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Veiledning

For en detaljert linje-for-linje-forklaring med eksempler, se:
**[OnTrade - Slik virker det](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle strømmemetoder i `MT5Account` har innebygd beskyttelse mot forbigående gRPC-feil, med automatisk ny tilkobling via `execute_stream_with_reconnect`.
* **Async-generator:** Metoden returnerer en async-generator - bruk `async for` for å konsumere data.
* **Ingen parametere:** Denne streamen abonnerer automatisk på ALLE handelshendelser.
* **Omfattende:** Følger ordre, posisjoner og handler (både aktive og historiske).
* **Hendelsesstyrt:** Oppdateringer kommer med en gang når hendelser skjer (ikke periodisk).
* **Flere lister:** Hver oppdatering kan inneholde flere typer hendelser samtidig.
* **Ressursstyring:** Avbryt alltid streamer når du er ferdig, slik at ressurser frigjøres.

---

## 🔗 Brukseksempler

### 1) Overvåk alle handelshendelser

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Nye posisjoner
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Lukkede posisjoner
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Oppdaterte posisjoner
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # Nye ventende ordre
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # Fjernede ventende ordre
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # Kontoinfo
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Egenkapital: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Stopper handelsovervåking...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger for handelshendelser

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

            # Logg nye posisjoner
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Logg lukkede posisjoner
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Logg oppdaterte posisjoner
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Logg nye ventende ordre
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Logg tilstandsendringer for ordre
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Logg nye handler
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totalt antall hendelser logget: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopper logger. Totalt antall hendelser: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Sporing av åpnede/lukkede posisjoner

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Følg nye posisjoner
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Posisjon #{pos.index}")
                print(f"   Aktive: {len(active_positions)}, "
                      f"Totalt åpnet: {total_opened}")

            # Følg lukkede posisjoner
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Posisjon #{pos.index}")
                print(f"   Aktive: {len(active_positions)}, "
                      f"Totalt lukket: {total_closed}")

            # Vis gjeldende tilstand
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Gjeldende tilstand:")
                print(f"   Aktive posisjoner: {len(active_positions)}")
                print(f"   Totalt åpnet: {total_opened}")
                print(f"   Totalt lukket: {total_closed}")
                print(f"   Gevinstrate: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nStopper sporing...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Sanntids handelsvarsler

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Varsle om nye posisjoner
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} ny(e) posisjon(er) åpnet")

                if trade_data.account_info:
                    print(f"   Gjeldende saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Gjeldende egenkapital: ${trade_data.account_info.equity:.2f}")

            # Varsle om lukkede posisjoner
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} posisjon(er) lukket")

                if trade_data.account_info:
                    print(f"   Gjeldende saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Totalt resultat: ${trade_data.account_info.profit:.2f}")

            # Varsle om ventende ordre
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} ventende ordre opprettet")

            # Varsle om ordreutførelse
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} ventende ordre utført/kansellert")

    except KeyboardInterrupt:
        print("\nStopper varsler...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Innsamler for handelsstatistikk

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Skriv ut endelig statistikk
        print("\n" + "=" * 60)
        print("RAPPORT FOR HANDELSSTATISTIKK")
        print("=" * 60)
        print(f"Posisjoner åpnet:     {stats['positions_opened']:>6,}")
        print(f"Posisjoner lukket:     {stats['positions_closed']:>6,}")
        print(f"Posisjoner endret:   {stats['positions_modified']:>6,}")
        print(f"Ordre opprettet:       {stats['orders_created']:>6,}")
        print(f"Ordre fjernet:       {stats['orders_removed']:>6,}")
        print(f"Handler utført:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Samle statistikk i 5 minutter
asyncio.run(collect_trade_statistics(300))
```

### 6) Sanntids handelssynkronisering

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> posisjonsdata
        self.orders = {}     # index -> ordredata

    async def sync_trades(self, account):
        """Synkroniser lokal tilstand med MT5-kontoen"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synkroniser posisjoner
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] La til posisjon #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Fjernet posisjon #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Oppdater posisjonsdata
                    print(f"[SYNC] Oppdaterte posisjon #{pos.index}")

            # Synkroniser ordre
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] La til ordre #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Fjernet ordre #{order.index}")

            # Vis gjeldende tilstand
            print(f"\n[STATE] Lokal tilstand: {len(self.positions)} posisjoner, "
                  f"{len(self.orders)} ordre\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nStopper synkronisering...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OnTradeTransaction](./on_trade_transaction.md) - Mer detaljerte transaksjonshendelser
* [OnPositionProfit](./on_position_profit.md) - Stream oppdateringer av posisjonsresultat
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent øyeblikksbilde av gjeldende posisjoner
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hent historiske ordre
