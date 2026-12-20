# Suoratoista kaupankäyntitapahtumia

> **Pyyntö:** tilaa kaikki kaupankäyntiin liittyvät tapahtumat: toimeksiannot, kaupat, positiot.

**API-tiedot:**

* **Python API:** `MT5Account.on_trade(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.SubscriptionService`
* **Proto-määritys:** `OnTrade` (määritelty tiedostossa `mt5-term-api-subscriptions.proto`)

### RPC

* **Palvelu:** `mt5_term_api.SubscriptionService`
* **Menetelmä:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Matalan tason asiakas (generoitu):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Tilaa kaikki kaupankäyntiin liittyvät tapahtumat: toimeksiannot, kaupat, positiot.

        Yields:
            OnTradeData: Kaupankäyntitapahtuman tiedot.
        """
```

**Pyyntöviesti:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Vain olennainen

* **Mikä se on.** Reaaliaikainen stream kaikesta tilin kaupankäyntiaktiivisuudesta.
* **Miksi tarvitset sitä.** Valvo kauppoja, havaitse positiomuutokset, seuraa toimeksiantojen toteutusta.
* **Tapahtumapohjainen.** Päivitykset laukeavat välittömästi, kun kaupankäyntitapahtumia esiintyy.

---

## 🎯 Tarkoitus

Käytä sitä:

* Valvoaksesi kaikkea kaupankäyntiaktiivisuutta reaaliajassa
* Havaitaksesi, kun positioita avataan tai suljetaan
* Seurataksesi odottavien toimeksiantojen elinkaarta
* Rakentaaksesi kaupankäyntitapahtumien lokitusjärjestelmiä
* Toteuttaaksesi kaupankäynti-ilmoituksia
* Synkronoidaksesi paikallisen tilan MT5:n kanssa


---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma suoratoiston peruuttamiseen (valinnainen) |

---

## ⬆️ Tuloste - Asynkroninen generaattori

Palauttaa asynkronisen generaattorin, joka tuottaa `OnTradeData`-objekteja.

**OnTradeData-kentät:**

| Kenttä                        | Tyyppi                    | Kuvaus                               |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tapahtuman tyyppi                    |
| `event_data`                  | `OnTradeEventData`        | Yksityiskohtaiset tapahtumatiedot    |
| `account_info`                | `OnEventAccountInfo`      | Tilin nykyinen tila                  |
| `terminal_instance_guid_id`   | `str`                     | Terminaali-instanssin tunniste       |

**OnTradeEventData-kentät (kaikki ovat repeated/listoja):**

| Kenttä                        | Tyyppi                            | Kuvaus                               |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Uudet luodut odottavat toimeksiannot |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Poistetut odottavat toimeksiannot    |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Toimeksiannot, joiden tila on muuttunut |
| `new_positions`               | `repeated OnTradePositionInfo`    | Uudet avatut positiot                |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Suljetut positiot                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Muokatut positiot                    |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Uudet historialliset toimeksiannot   |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Poistetut historialliset toimeksiannot |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Päivitetyt historialliset toimeksiannot |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Uudet kaupat historiassa             |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Historiasta poistetut kaupat         |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Historiassa päivitetyt kaupat       |

**Rakenne ja ENUMien käyttö:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Tapahtumaryhmän tyyppi
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Käyttää: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Käyttää: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Käyttää: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Käyttää: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Käyttää: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Käyttää: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Käyttää: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Käyttää: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Tapahtumaryhmän tyyppi -enum (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Käytetään `OnTradeData.type`-kentässä:

| Nimi           | Arvo  | Kuvaus                               |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Toimeksiannon voittotapahtuma        |
| `OrderUpdate`  | 1     | Toimeksiannon päivitystapahtuma      |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Sisäkkäisissä rakenteissa käytetyt enumit:**

Seuraavia enumeja käytetään `OnTradeEventData`-olion sisäisissä viestityypeissä:

| Sisäkkäinen rakenne           | Käytetään kentissä                                | Käytetyt enumit                                                                                                 |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Position tyyppi -enum (SUB_ENUM_POSITION_TYPE):**

| Nimi                       | Arvo  | Kuvaus                               |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Osto-positio                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Myynti-positio                       |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Position syy -enum (SUB_ENUM_POSITION_REASON):**

| Nimi                           | Arvo  | Kuvaus                               |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Positio avattu työpöytäterminaalista |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Positio avattu mobiilisovelluksesta  |
| `SUB_POSITION_REASON_WEB`      | 2     | Positio avattu web-terminaalista     |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Positio avattu Expert Advisorilla    |
| `SUB_POSITION_REASON_SL`       | 4     | Positio suljettu Stop Lossilla       |
| `SUB_POSITION_REASON_TP`       | 5     | Positio suljettu Take Profitilla     |
| `SUB_POSITION_REASON_SO`       | 6     | Positio suljettu Stop Outilla        |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Toimeksiannon tyyppi -enum (SUB_ENUM_ORDER_TYPE):**

| Nimi                              | Arvo  | Kuvaus                               |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Markkinaostotoimeksianto             |
| `SUB_ORDER_TYPE_SELL`             | 1     | Markkinamyyntitoimeksianto           |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy Limit -odottava toimeksianto     |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell Limit -odottava toimeksianto    |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy Stop -odottava toimeksianto      |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell Stop -odottava toimeksianto     |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy Stop Limit -odottava toimeksianto|
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell Stop Limit -odottava toimeksianto|
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Toimeksiannon tila -enum (SUB_ENUM_ORDER_STATE):**

| Nimi                              | Arvo  | Kuvaus                               |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Toimeksianto tarkistettu, mutta ei vielä hyväksytty |
| `SUB_ORDER_STATE_PLACED`          | 1     | Toimeksianto hyväksytty              |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Asiakas peruutti toimeksiannon       |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Toimeksianto osittain toteutettu     |
| `SUB_ORDER_STATE_FILLED`          | 4     | Toimeksianto täysin toteutettu       |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Toimeksianto hylätty                 |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Toimeksianto vanhentunut             |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Toimeksiantoa rekisteröidään         |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Toimeksiantoa muokataan              |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Toimeksiantoa poistetaan             |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Kaupan tyyppi -enum (SUB_ENUM_DEAL_TYPE):**

| Nimi                                  | Arvo  | Kuvaus                               |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Ostokauppa                           |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Myyntikauppa                         |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldo-operaatio                      |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Luotto-operaatio                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Lisäveloitus                         |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korjaus                              |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Komissio                             |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Toimeksiannon voimassaolotyyppi -enum (SUB_ENUM_ORDER_TYPE_TIME):**

| Nimi                           | Arvo  | Kuvaus                               |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Voimassa peruutukseen asti           |
| `SUB_ORDER_TIME_DAY`           | 1     | Voimassa kuluvan kaupankäyntipäivän loppuun |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Voimassa määritettyyn päivämäärään asti |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Voimassa määritettyyn päivään asti   |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Toimeksiannon toteutustyyppi -enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| Nimi                         | Arvo  | Kuvaus                               |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Toimeksiannon syy -enum (SUB_ENUM_ORDER_REASON):**

| Nimi                         | Arvo  | Kuvaus                               |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Toimeksianto tehty työpöytäterminaalista |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Toimeksianto tehty mobiilisovelluksesta |
| `SUB_ORDER_REASON_WEB`       | 3     | Toimeksianto tehty web-terminaalista |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Toimeksianto tehty Expert Advisorilla|
| `SUB_ORDER_REASON_SL`        | 5     | Toimeksianto laukaistu Stop Lossilla |
| `SUB_ORDER_REASON_TP`        | 6     | Toimeksianto laukaistu Take Profitilla |
| `SUB_ORDER_REASON_SO`        | 7     | Toimeksianto laukaistu Stop Outilla  |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Kaupan tulotyyppi -enum (SUB_ENUM_DEAL_ENTRY):**

| Nimi                       | Arvo  | Kuvaus                               |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Markkinaan meno                      |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Markkinasta poistuminen              |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Käännös                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Kaupan syy -enum (SUB_ENUM_DEAL_REASON):**

| Nimi                                 | Arvo  | Kuvaus                               |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Kauppa työpöytäterminaalista         |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Kauppa mobiilisovelluksesta          |
| `SUB_DEAL_REASON_WEB`                | 2     | Kauppa web-terminaalista             |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Kauppa Expert Advisorilla            |
| `SUB_DEAL_REASON_SL`                 | 4     | Kauppa Stop Lossilla                 |
| `SUB_DEAL_REASON_TP`                 | 5     | Kauppa Take Profitilla               |
| `SUB_DEAL_REASON_SO`                 | 6     | Kauppa Stop Outilla                  |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Kauppa rolloverilla                  |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Kauppa vaihtelumarginaalilla         |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Kauppa splitillä                     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Kauppa yritystoimella                |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen varten katso:
**[OnTrade - Näin se toimii](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-suoratoistomenetelmissä on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_stream_with_reconnect`-funktion kautta.
* **Asynkroninen generaattori:** Menetelmä palauttaa asynkronisen generaattorin - käytä `async for` tietojen kuluttamiseen.
* **Ei parametreja:** Tämä stream tilaa KAIKKI kaupankäyntitapahtumat automaattisesti.
* **Kattava:** Seuraa toimeksiantoja, positioita ja kauppoja (sekä aktiivisia että historiallisia).
* **Tapahtumapohjainen:** Päivitykset saapuvat välittömästi tapahtumien esiintyessä (ei säännöllisiä).
* **Useita listoja:** Jokainen päivitys voi sisältää useita tapahtumatyyppejä samanaikaisesti.
* **Resurssienhallinta:** Peruuta streamit aina, kun olet valmis, vapauttaaksesi resurssit.

---

## 🔗 Käyttöesimerkit

### 1) Valvo kaikkia kaupankäyntitapahtumia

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

            # Uudet positiot
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[UUSI POSITIO] #{pos.index}")

            # Suljetut positiot
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[SULJETTU POSITIO] #{pos.index}")

            # Päivitetyt positiot
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[PÄIVITETTY POSITIO] #{pos.index}")

            # Uudet odottavat toimeksiannot
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[UUSI TOIMEKSIANTO] #{order.index}")

            # Poistetut odottavat toimeksiannot
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[POISTETTU TOIMEKSIANTO] #{order.index}")

            # Tilin tiedot
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Pysäytetään kaupankäynnin monitori...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Kaupankäyntitapahtumien loggeri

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

            # Lokita uudet positiot
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] UUSI_POSITIO | Indeksi: {pos.index}")

            # Lokita suljetut positiot
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] SULJETTU_POSITIO | Indeksi: {pos.index}")

            # Lokita päivitetyt positiot
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] PÄIVITETTY_POSITIO | Indeksi: {pos.index}")

            # Lokita uudet odottavat toimeksiannot
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] UUSI_TOIMEKSIANTO | Indeksi: {order.index}")

            # Lokita toimeksiantojen tilamuutokset
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] TOIMEKSIANTO_TILAMUUTOS | Indeksi: {order.index}")

            # Lokita uudet kaupat
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] UUSI_KAUPPA | Indeksi: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Tapahtumia lokitettu yhteensä: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nPysäytetään loggeri. Tapahtumia yhteensä: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Positioiden avaamisen/sulkemisen seuranta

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

            # Seuraa uusia positioita
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Positio #{pos.index}")
                print(f"   Aktiivisia: {len(active_positions)}, "
                      f"Avattu yhteensä: {total_opened}")

            # Seuraa suljettuja positioita
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Positio #{pos.index}")
                print(f"   Aktiivisia: {len(active_positions)}, "
                      f"Suljettu yhteensä: {total_closed}")

            # Näytä nykyinen tila
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Nykyinen tila:")
                print(f"   Aktiivisia positioita: {len(active_positions)}")
                print(f"   Avattu yhteensä: {total_opened}")
                print(f"   Suljettu yhteensä: {total_closed}")
                print(f"   Voittoprosentti: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nPysäytetään seuranta...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Reaaliaikaiset kaupankäynti-ilmoitukset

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

            # Ilmoita uusista positioista
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} uusi positio(ta) avattu")

                if trade_data.account_info:
                    print(f"   Nykyinen saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Nykyinen equity: ${trade_data.account_info.equity:.2f}")

            # Ilmoita suljetuista positioista
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} positio(ta) suljettu")

                if trade_data.account_info:
                    print(f"   Nykyinen saldo: ${trade_data.account_info.balance:.2f}")
                    print(f"   Voitto yhteensä: ${trade_data.account_info.profit:.2f}")

            # Ilmoita odottavista toimeksiannoista
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} odottava toimeksianto(a) luotu")

            # Ilmoita toimeksiannon toteutuksesta
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} odottava toimeksianto(a) toteutettu/peruutettu")

    except KeyboardInterrupt:
        print("\nPysäytetään ilmoitukset...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Kaupankäyntitilastojen kerääjä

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

        # Tulosta lopulliset tilastot
        print("\n" + "=" * 60)
        print("KAUPANKÄYNNIN TILASTORAPORTTI")
        print("=" * 60)
        print(f"Positioita avattu:    {stats['positions_opened']:>6,}")
        print(f"Positioita suljettu:  {stats['positions_closed']:>6,}")
        print(f"Positioita muokattu:  {stats['positions_modified']:>6,}")
        print(f"Toimeksiantoja luotu: {stats['orders_created']:>6,}")
        print(f"Toimeksiantoja poistettu: {stats['orders_removed']:>6,}")
        print(f"Kauppoja toteutettu:  {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Kerää tilastoja 5 minuutin ajan
asyncio.run(collect_trade_statistics(300))
```

### 6) Reaaliaikainen kaupankäynnin synkronoija

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> positiotiedot
        self.orders = {}     # index -> toimeksiantotiedot

    async def sync_trades(self, account):
        """Synkronoi paikallinen tila MT5-tilin kanssa"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Synkronoi positiot
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Lisätty positio #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Poistettu positio #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Päivitä positiotiedot
                    print(f"[SYNC] Päivitetty positio #{pos.index}")

            # Synkronoi toimeksiannot
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Lisätty toimeksianto #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Poistettu toimeksianto #{order.index}")

            # Näytä nykyinen tila
            print(f"\n[STATE] Paikallinen tila: {len(self.positions)} positiota, "
                  f"{len(self.orders)} toimeksiantoa\n")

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
        print("\nPysäytetään synkronoija...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Katso myös

* [OnTradeTransaction](./on_trade_transaction.md) - Yksityiskohtaisemmat transaktiotapahtumat
* [OnPositionProfit](./on_position_profit.md) - Suoratoista positioiden voittopäivityksiä
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hae nykyisten positioiden tilannekuva
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hae historialliset toimeksiannot
