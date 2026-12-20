# MT5Account - Hovedoverblik

> Én side til at **orientere dig hurtigt**: hvad der findes hvor, hvordan du vælger det rette API, og genvejslinks til hvert **overblik** og hver **metodespecifikation** i dette dokumentsæt.

---

## 🚦 Start her - Sektionsoverblik

* **[1. Kontooplysninger - Overblik](./1.%20Account_Information/Account_Information.Overview.md)**
  Kontoens saldo/egenkapital/margin/gearing, komplet snapshot eller enkelte egenskaber.

* **[2. Symboloplysninger - Overblik](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Kurser, symbolegenskaber, handelsregler, håndtering af Market Watch.

* **[3. Positioner & ordrer - Overblik](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Åbne positioner, afventende ordrer, historiske handler, ordrehistorik.

* **[4. Markedsdybde (DOM) - Overblik](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II-kurser, ordrebogsdata, abonnement på markedsdybde.

* **[5. Handelsoperationer - Overblik](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Ordreudførelse, positionshåndtering, marginberegninger, handelsvalidering.

* **[6. Streaming-metoder - Overblik](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Realtidsstreams: ticks, handler, fortjenesteopdateringer, transaktionslog.

---

## 🧭 Sådan vælger du et API

| Hvis du har brug for...          | Gå til...                     | Typiske metoder                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Konto-snapshot                   | Kontooplysninger              | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Kurser & symbolegenskaber        | Symboloplysninger             | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Aktuelle positioner & ordrer     | Positioner & ordrer           | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historiske handler               | Positioner & ordrer           | `order_history()`, `positions_history()`                                     |
| Tick-værdier til P/L-beregning   | Positioner & ordrer           | `tick_value_with_size()`                                                     |
| Level II / Ordrebog              | Markedsdybde (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Handelsoperationer               | Handelsoperationer            | `order_send()`, `order_modify()`, `order_close()`                            |
| Beregninger før handel           | Handelsoperationer            | `order_calc_margin()`, `order_check()`                                       |
| Realtidsopdateringer             | Streaming-metoder             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Brugsmønster (Python async/await)

Hver metode følger et async-mønster med gRPC under motorhjelmen:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Opret MT5Account-instans med create() - ANBEFALET
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Opret forbindelse til MT5-terminalen
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Kald async-metode - med account_summary() (ANBEFALET)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Egenkapital:  ${summary.account_equity:.2f}")

    finally:
        # Luk altid forbindelsen
        await account.channel.close()

asyncio.run(main())
```

---

Hver metode følger samme form:

* **Async/Await:** Anmodning-svar-metoder er `async` - kald dem med `await`. Streaming-metoder returnerer async-generatorer og forbruges med `async for` (ikke `await`)
* **Automatisk genoprettelse af forbindelsen:** Almindelige RPC-kald bruger `execute_with_reconnect`-wrapperen; streaming-metoder bruger `execute_stream_with_reconnect`
* **Protobuf-beskeder:** Anmodning/Svar bruger protobuf-strukturer under motorhjelmen
* **Returkoder:** Handelsoperationer returnerer statuskoder (10009 = succes)
* **Streaming-metoder:** Brug `async for` til at forbruge realtids-datastreams

**Tidsstempler:** Unix-tidsstempler (sekunder siden epoch) eller `datetime`-objekter.

**Streaming-metoder:** Returnerer async-generatorer - brug `async for`-løkke til at modtage opdateringer.

---

# 📚 Fuldt indeks - Alle metodespecifikationer

---

## 📄 1. Kontooplysninger

* **Overblik:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Komplet snapshot

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Alle kontooplysninger på én gang (saldo, egenkapital, margin osv.)

### Individuelle egenskaber

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Enkelt double-værdi (saldo, egenkapital, margin, fortjeneste osv.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Enkelt heltalsværdi (login, gearing, grænse for ordrer osv.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Enkelt strengværdi (navn, server, valuta, selskab)

---

## 📊 2. Symboloplysninger

* **Overblik:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbolhåndtering

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Antal tilgængelige symboler
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Tjek om et symbol findes på platformen
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Hent symbolnavn efter indeksposition
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Tilføj/fjern symbol fra Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Tjek om symboldata er synkroniseret

### Symbolegenskaber

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Enkelt double-egenskab (BID, ASK, POINT osv.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Enkelt heltalsegenskab (DIGITS, SPREAD osv.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Enkelt strengegenskab (DESCRIPTION, CURRENCY_BASE osv.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Aktuelle tick-data (BID, ASK, volumen, tid)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Alle symbolparametre på én gang (ANBEFALET)

### Handelsbetingelser

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Marginsatser for symbol og ordretype
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Kurssessions-tider for ugedag
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Handelssessions-tider for ugedag

---

## 📦 3. Positioner & ordrer

* **Overblik:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Aktuelle positioner & ordrer

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Antal åbne positioner (letvægts)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Fulde detaljer om alle åbne ordrer/positioner
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Kun ticket-id'er (lettere payload)

### Historiske data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historiske ordrer/handler inden for et tidsinterval
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historiske lukkede positioner

### Beregninger

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick-værdier og kontraktstørrelser til P/L-beregning

---

## 📈 4. Markedsdybde (DOM)

* **Overblik:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II-kurser

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Abonner på markedsdybde for et symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Hent aktuelle ordrebogsdata
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Afmeld markedsdybde

---

## 🛠 5. Handelsoperationer

* **Overblik:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Ordreudførelse & -håndtering

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Placer markeds- eller afventende ordrer
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Ændr SL/TP eller ordreparametre
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Luk positioner (helt eller delvist)

### Beregninger før handel

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Beregn den margin, der kræves til en handel
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Validér en handelsanmodning før udførelse

---

## 📡 6. Streaming-metoder

* **Overblik:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Prisopdateringer i realtid

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Realtids-tickstream for symboler

### Handelsbegivenheder

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Ændringer af positioner/ordrer (åbnet, lukket, ændret)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detaljeret transaktionslog (komplet revisionsspor)

### Positionsovervågning

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodiske fortjeneste/tab-opdateringer
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodiske ticket-lister (letvægts)

---

## 🎯 Hurtig navigation efter anvendelse

| Jeg vil...                            | Brug denne metode                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **KONTOOPLYSNINGER**                  |                                                                              |
| Hente et komplet konto-snapshot       | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Hente kontoens saldo                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Hente kontoens egenkapital            | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hente kontoens gearing                | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Hente kontoens valuta                 | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONER & ORDRER**               |                                                                              |
| Hente antal åbne positioner           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Hente alle åbne ordrer/positioner     | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Hente kun ticket-id'er                | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Hente ordrehistorik                   | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Hente historik over lukkede positioner | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Hente tick-værdier til P/L-beregning  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKEDSDYBDE**                      |                                                                              |
| Abonnere på Level II-kurser           | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Hente ordrebogsdata                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Afmelde Level II                      | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **HANDELSOPERATIONER**                |                                                                              |
| Åbne en markeds-BUY-position          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Åbne en markeds-SELL-position         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Placere en BUY LIMIT-ordre            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Placere en SELL LIMIT-ordre           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Placere en BUY STOP-ordre             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Placere en SELL STOP-ordre            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Ændre SL/TP på en position            | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Lukke en position                     | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Beregne margin før en handel          | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validere en handel før udførelse      | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REALTIDSABONNEMENTER**              |                                                                              |
| Streame live-priser                   | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Overvåge handelsbegivenheder          | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Følge fortjenesteændringer            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Overvåge ticket-ændringer             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detaljeret transaktionslog            | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Nøglebegreber

### Returkoder (Handelsoperationer)

* **10009** = Succes / DONE
* **10004** = Requote
* **10006** = Anmodning afvist
* **10013** = Ugyldig anmodning
* **10014** = Ugyldig volumen
* **10015** = Ugyldig pris
* **10016** = Ugyldige stops
* **10018** = Marked lukket
* **10019** = Ikke nok penge
* **10031** = Ingen forbindelse til handelsserveren

Tjek altid feltet `returned_code` i resultaterne af en handelsoperation.

---

## Vigtige bemærkninger

* **Tjek returkoder:** Hver handelsoperation returnerer en statuskode (10009 = succes)
* **Validér parametre:** Brug `order_check()` før `order_send()`
* **Håndtér undtagelser:** Netværks-/protokolfejl kan forekomme
* **Async-kontekst:** Alle metoder skal kaldes i en async-kontekst
* **Oprydning af streams:** Annullér streams korrekt med `cancellation_event`
* **Tidsstempler:** Ikke alle tider er UTC. Felterne `*_utc` (f.eks. `time_utc`, `time_msc_utc`) er UTC; `time`/`time_msc` bruger broker-serverens tidszone, og handelssessions-tider er pr. session. Tjek typen for hvert felt.
* **Broker-begrænsninger:** Ikke alle brokere understøtter alle funktioner (DOM, hedging osv.)
* **Automatisk genoprettelse af forbindelsen:** Alle metoder har indbygget logik til genoprettelse af forbindelsen

---

"Handl sikkert, kod rent, og må dine async-streams altid flyde gnidningsløst."
