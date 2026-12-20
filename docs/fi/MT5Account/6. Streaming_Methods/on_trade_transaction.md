# Suoratoista kaupankäynnin transaktiotapahtumia

> **Pyyntö:** tilaa reaaliaikaiset kaupankäynnin transaktiotapahtumat (yksityiskohtainen auditointijälki).

**API-tiedot:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.SubscriptionService`
* **Proto-määritys:** `OnTradeTransaction` (määritelty tiedostossa `mt5-term-api-subscriptions.proto`)

### RPC

* **Palvelu:** `mt5_term_api.SubscriptionService`
* **Menetelmä:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Matalan tason asiakas (generoitu):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Tilaa reaaliaikaiset kaupankäynnin transaktiotapahtumat.

        Yields:
            OnTradeTransactionData: Kaupankäynnin transaktiotiedot.
        """
```

**Pyyntöviesti:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Vain olennainen

* **Mikä se on.** Reaaliaikainen stream yksityiskohtaisista kaupankäynnin transaktiotapahtumista (kattavin).
* **Miksi tarvitset sitä.** Täydellinen auditointijälki, yksityiskohtainen transaktioiden lokitus, kauppojen todennus.
* **Tapahtumapohjainen.** Päivitykset laukeavat välittömästi jokaisesta transaktiotapahtumasta.

---

## 🎯 Tarkoitus

Käytä sitä:

* Rakentaaksesi täydellisiä kaupankäynnin auditointilokeja
* Seurataksesi transaktioiden yksityiskohtaista elinkaarta
* Valvoaksesi toimeksiantojen tilamuutoksia yksityiskohtaisesti
* Todentaaksesi kauppojen toteutuksen
* Debugataksesi kaupankäyntioperaatioita
* Toteuttaaksesi transaktiopohjaista logiikkaa
* Luodaksesi yksityiskohtaisia kaupankäyntipäiväkirjoja

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma suoratoiston peruuttamiseen (valinnainen) |

---

## ⬆️ Tuloste - Asynkroninen generaattori

Palauttaa asynkronisen generaattorin, joka tuottaa `OnTradeTransactionData`-objekteja.

**OnTradeTransactionData-kentät:**

| Kenttä                        | Tyyppi                    | Kuvaus                               |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaktion tyyppi                   |
| `trade_transaction`           | `MqlTradeTransaction`     | Yksityiskohtaiset transaktiotiedot   |
| `trade_request`               | `MqlTradeRequest`         | Alkuperäinen kaupankäyntipyyntö      |
| `trade_result`                | `MqlTradeResult`          | Kaupan toteutuksen tulos             |
| `account_info`                | `OnEventAccountInfo`      | Tilin nykyinen tila                  |
| `terminal_instance_guid_id`   | `str`                     | Terminaali-instanssin tunniste       |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Kaupan tyyppi -enum (SUB_ENUM_DEAL_TYPE):**

| Nimi                                      | Arvo  | Kuvaus                               |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Ostokauppa                           |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Myyntikauppa                         |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldo-operaatio                      |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Luotto-operaatio                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Lisäveloitus                         |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korjaus                              |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Komissio                             |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Päivittäinen komissio                |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Kuukausittainen komissio             |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Agentin päivittäinen komissio        |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Agentin kuukausittainen komissio     |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Korko                                |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Peruutettu ostokauppa                |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Peruutettu myyntikauppa              |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Kaupan tulo -enum (SUB_ENUM_DEAL_ENTRY):**

| Nimi                       | Arvo  | Kuvaus                               |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Positioon meno                       |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Positiosta poistuminen               |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Position käännös                     |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Kaupan syy -enum (SUB_ENUM_DEAL_REASON):**

| Nimi                                  | Arvo  | Kuvaus                               |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Kauppa tehty työpöytäterminaalista   |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Kauppa tehty mobiilisovelluksesta    |
| `SUB_DEAL_REASON_WEB`                 | 2     | Kauppa tehty web-terminaalista       |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Kauppa tehty Expert Advisorilla      |
| `SUB_DEAL_REASON_SL`                  | 4     | Kauppa Stop Lossin laukeamisen vuoksi|
| `SUB_DEAL_REASON_TP`                  | 5     | Kauppa Take Profitin laukeamisen vuoksi |
| `SUB_DEAL_REASON_SO`                  | 6     | Kauppa Stop Outin vuoksi             |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Kauppa rolloverin vuoksi             |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Kauppa vaihtelumarginaalin vuoksi    |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Kauppa splitin vuoksi                |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Kauppa yritystoimen vuoksi           |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Positio työpöytäterminaalista        |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Positio mobiilisovelluksesta         |
| `SUB_POSITION_REASON_WEB`      | 3     | Positio web-terminaalista            |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Positio Expert Advisorilta           |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-kentät (osittainen lista):**

| Kenttä                     | Tyyppi   | Kuvaus                                   |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Kaupan ticket-numero                     |
| `order_ticket`             | `uint64` | Toimeksiannon ticket-numero              |
| `symbol`                   | `string` | Kaupankäyntisymboli                      |
| `type`                     | `enum`   | Transaktion tyyppi                       |
| `order_type`               | `enum`   | Toimeksiannon tyyppi (market, limit, stop jne.) |
| `order_state`              | `enum`   | Toimeksiannon tila (started, placed jne.)|
| `deal_type`                | `enum`   | Kaupan tyyppi (buy, sell)                |
| `order_time_type`          | `enum`   | Toimeksiannon voimassaolotyyppi (GTC, DAY jne.) |
| `price`                    | `double` | Hinta                                    |
| `price_stop_loss`          | `double` | Stop loss -hinta                         |
| `price_take_profit`        | `double` | Take profit -hinta                       |
| `volume`                   | `double` | Volyymi                                  |
| `position_ticket`          | `uint64` | Position ticket                          |

**MqlTradeRequest-kentät:**

| Kenttä        | Tyyppi   | Kuvaus                                   |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Kaupankäyntioperaation tyyppi            |
| `magic`       | `uint64` | Expert Advisor -tunnus                   |
| `order`       | `uint64` | Toimeksiannon ticket                     |
| `symbol`      | `string` | Kaupankäyntisymboli                      |
| `volume`      | `double` | Pyydetty volyymi                         |
| `price`       | `double` | Hinta                                    |

**MqlTradeResult-kentät:**

| Kenttä                         | Tyyppi   | Kuvaus                                   |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Sisäinen paluukoodi                      |
| `trade_return_code`            | `uint32` | Operaation paluukoodi                    |
| `deal_ticket`                  | `uint64` | Kaupan ticket                            |
| `order_ticket`                 | `uint64` | Toimeksiannon ticket                     |
| `deal_volume`                  | `double` | Kaupan volyymi                           |
| `deal_price`                   | `double` | Kaupan hinta                             |
| `current_bid`                  | `double` | Nykyinen Bid-hinta                       |
| `current_ask`                  | `double` | Nykyinen Ask-hinta                       |
| `broker_comment_to_operation`  | `string` | Broker-kommentti                         |
| `terminal_dispatch_request_id` | `uint32` | Terminaalin pyyntötunnus                 |
| `return_code_external`         | `int32`  | Ulkoinen (broker) paluukoodi             |

---


## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen varten katso:
**[OnTradeTransaction - Näin se toimii](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-suoratoistomenetelmissä on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_stream_with_reconnect`-funktion kautta.
* **Asynkroninen generaattori:** Menetelmä palauttaa asynkronisen generaattorin - käytä `async for` tietojen kuluttamiseen.
* **Yksityiskohtaisin:** Tämä on kattavin transaktiostream - sisältää täydet pyyntö-/tulostiedot.
* **Ei parametreja:** Tilaa KAIKKI kaupankäynnin transaktiot automaattisesti.
* **Tapahtumapohjainen:** Päivitykset saapuvat välittömästi transaktioiden esiintyessä (ei säännöllisiä).
* **Täydellinen elinkaari:** Seuraa toimeksiannon tekemistä, muokkausta, toteutusta ja peruutusta.
* **Sisältää epäonnistumiset:** Vastaanottaa tapahtumia sekä onnistuneista että epäonnistuneista transaktioista.
* **Resursseja kuluttava:** Yksityiskohtaisin stream - käytä `on_trade`-menetelmää, jos et tarvitse tätä yksityiskohtaisuuden tasoa.

---

## 🔗 Käyttöesimerkit

### 1) Perustason transaktiomonitori

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSAKTIOTAPAHTUMA]")
            print(f"   Tyyppi: {tx.type}")
            print(f"   Symboli: {tx.symbol}")
            print(f"   Toimeksianto: #{tx.order_ticket}")
            print(f"   Kauppa: #{tx.deal_ticket}")
            print(f"   Positio: #{tx.position_ticket}")
            print(f"   Hinta: {tx.price}")
            print(f"   Volyymi: {tx.volume}")
            print(f"   Toimeksiannon tila: {tx.order_state}")

            # Näytä pyyntö jos saatavilla
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Pyyntö:")
                print(f"     Symboli: {req.symbol}")
                print(f"     Volyymi: {req.volume}")
                print(f"     Hinta: {req.price}")

            # Näytä tulos jos saatavilla
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Tulos:")
                print(f"     Paluukoodi: {res.trade_return_code}")
                print(f"     Kommentti: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nPysäytetään transaktiomonitori...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Täydellinen transaktioiden auditointiloki

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Kirjoita auditointilokiin
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transaktio lokitettu: "
                      f"Toimeksianto #{tx.order_ticket}, Kauppa #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nPysäytetään auditointiloki...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Toimeksiannon elinkaariseuranta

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

    order_states = {}  # order_ticket -> lista tiloista

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Seuraa toimeksiannon tilamuutoksia
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Toimeksianto #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tila: {state['state']}, "
                          f"Tyyppi: {state['type']}, "
                          f"Hinta: {state['price']}")

    except KeyboardInterrupt:
        print("\nPysäytetään elinkaariseuranta...")
        print(f"\nSeurattu {len(order_states)} toimeksiantoa")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Epäonnistuneiden transaktioiden monitori

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Tarkista epäonnistuneet transaktiot
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Ei DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[EPÄONNISTUNUT TRANSAKTIO #{failed_count}]")
                print(f"   Paluukoodi: {res.trade_return_code}")
                print(f"   Kommentti: {res.broker_comment_to_operation}")
                print(f"   Symboli: {tx.symbol}")
                print(f"   Toimeksianto: #{tx.order_ticket}")
                print(f"   Pyydetty volyymi: {tx.volume}")
                print(f"   Hinta: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Alkuperäinen pyyntö:")
                    print(f"     Toiminto: {req.action}")
                    print(f"     Symboli: {req.symbol}")
                    print(f"     Volyymi: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nPysäytetään monitori. Epäonnistuneita yhteensä: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Transaktiotilastojen kerääjä

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Tarkista onnistuminen/epäonnistuminen
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Tulosta tilastot
        print("\n" + "=" * 70)
        print("TRANSAKTIOTILASTORAPORTTI")
        print("=" * 70)
        print(f"Transaktioita yhteensä: {stats['total_transactions']:>6,}")
        print(f"Onnistuneita:           {stats['successful']:>6,}")
        print(f"Epäonnistuneita:        {stats['failed']:>6,}")

        print("\nTyypeittäin:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tyyppi {tx_type}: {count:>6,}")

        print("\nTiloittain:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Tila {state}: {count:>6,}")

        print("\nSymboleittain:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Kerää tilastoja 5 minuutin ajan
asyncio.run(collect_transaction_stats(300))
```

### 6) Reaaliaikainen kaupankäyntipäiväkirja

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Luo päiväkirjamerkintä
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Lisää tulostiedot jos saatavilla
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Lisää tilin saldo
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Näytä merkintä
            print(f"\n{'=' * 70}")
            print(f"PÄIVÄKIRJAMERKINTÄ #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Aika:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symboli:    {entry['symbol']}")
            print(f"Tyyppi:     {entry['type']}")
            print(f"Toimeksianto: #{entry['order_ticket']}")
            print(f"Kauppa:     #{entry['deal_ticket']}")
            print(f"Positio:    #{entry['position_ticket']}")
            print(f"Hinta:      {entry['price']}")
            print(f"Volyymi:    {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Tila:       {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Tallenna päiväkirja säännöllisesti
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} merkintää päiväkirjaan")

    except KeyboardInterrupt:
        print(f"\n\nPysäytetään päiväkirja. Merkintöjä yhteensä: {len(journal_entries)}")

        # Vie päiväkirja
        with open('trade_journal.txt', 'w') as f:
            f.write("KAUPANKÄYNTIPÄIVÄKIRJA\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Merkintä #{i}\n")
                f.write(f"  Aika: {entry['timestamp']}\n")
                f.write(f"  Symboli: {entry['symbol']}\n")
                f.write(f"  Toimeksianto: #{entry['order_ticket']}\n")
                f.write(f"  Hinta: {entry['price']}\n")
                f.write("\n")

        print(f"Päiväkirja viety tiedostoon trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Katso myös

* [OnTrade](./on_trade.md) - Yksinkertaisempi kaupankäyntitapahtumien stream (vähemmän yksityiskohtainen)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Lähetä kaupankäyntitoimeksiantoja
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Todenna toimeksianto ennen lähetystä
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Hae historialliset toimeksiannot
