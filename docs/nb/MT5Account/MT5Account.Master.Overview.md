# MT5Account - Oversikt

> Én side for å **orientere deg raskt**: hva som ligger hvor, hvordan du velger riktig API, og hopp-lenker til hver **oversikt** og **metodespesifikasjon** i dette dokumentasjonssettet.

---

## 🚦 Start her - Seksjonsoversikter

* **[1. Kontoinformasjon - Oversikt](./1.%20Account_Information/Account_Information.Overview.md)**
  Kontosaldo/egenkapital/margin/leverage, komplett øyeblikksbilde eller enkelt-egenskaper.

* **[2. Symbolinformasjon - Oversikt](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Kurser, symbolegenskaper, handelsregler, Market Watch-håndtering.

* **[3. Posisjoner og ordre - Oversikt](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Åpne posisjoner, ventende ordre, historiske handler, ordrehistorikk.

* **[4. Markedsdybde (DOM) - Oversikt](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II-kurser, ordrebokdata, abonnement på markedsdybde.

* **[5. Handelsoperasjoner - Oversikt](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Ordreutførelse, posisjonshåndtering, marginberegninger, handelsvalidering.

* **[6. Strømmemetoder - Oversikt](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Sanntidsstrømmer: ticks, handler, fortjenesteoppdateringer, transaksjonslogg.

---

## 🧭 Hvordan velge API

| Hvis du trenger...               | Gå til...                     | Typiske metoder                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Øyeblikksbilde av kontoen        | Kontoinformasjon              | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Kurser og symbolegenskaper       | Symbolinformasjon             | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Gjeldende posisjoner og ordre    | Posisjoner og ordre           | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historiske handler               | Posisjoner og ordre           | `order_history()`, `positions_history()`                                     |
| Tick-verdier for P/L-beregning   | Posisjoner og ordre           | `tick_value_with_size()`                                                     |
| Level II / Ordrebok              | Markedsdybde (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Handelsoperasjoner               | Handelsoperasjoner            | `order_send()`, `order_modify()`, `order_close()`                            |
| Beregninger før handel           | Handelsoperasjoner            | `order_calc_margin()`, `order_check()`                                       |
| Sanntidsoppdateringer            | Strømmemetoder                | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Bruksmønster (Python async/await)

Hver metode følger asynkront mønster med gRPC under panseret:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Opprett MT5Account-instans med create() - ANBEFALT
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Koble til MT5-terminalen
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Kall asynkron metode - bruker account_summary() (ANBEFALT)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Egenkapital:  ${summary.account_equity:.2f}")

    finally:
        # Lukk alltid tilkoblingen
        await account.channel.close()

asyncio.run(main())
```

---

Hver metode følger samme form:

* **Async/Await:** Forespørsel-svar-metoder er `async` - kall dem med `await`. Strømmemetoder returnerer asynkrone generatorer og brukes med `async for` (ikke `await`)
* **Automatisk ny tilkobling:** Vanlige RPC-kall bruker innpakningen `execute_with_reconnect`; strømmemetoder bruker `execute_stream_with_reconnect`
* **Protobuf-meldinger:** Forespørsel/svar bruker protobuf-strukturer under panseret
* **Returkoder:** Handelsoperasjoner returnerer statuskoder (10009 = suksess)
* **Strømmemetoder:** Bruk `async for` for å motta sanntidsdatastrømmer

**Tidsstempler:** Unix-tidsstempler (sekunder siden epoch) eller `datetime`-objekter.

**Strømmemetoder:** Returnerer asynkrone generatorer - bruk `async for`-løkke for å motta oppdateringer.

---

# 📚 Full indeks - Alle metodespesifikasjoner

---

## 📄 1. Kontoinformasjon

* **Oversikt:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Komplett øyeblikksbilde

* [account_summary.md](./1.%20Account_Information/account_summary.md) - All kontoinfo på én gang (saldo, egenkapital, margin osv.)

### Enkelt-egenskaper

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Én double-verdi (saldo, egenkapital, margin, fortjeneste osv.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Én heltallsverdi (login, leverage, limit-ordre osv.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Én strengverdi (navn, server, valuta, selskap)

---

## 📊 2. Symbolinformasjon

* **Oversikt:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbolhåndtering

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Antall tilgjengelige symboler
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Sjekk om symbolet finnes på plattformen
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Hent symbolnavn etter indeksposisjon
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Legg til/fjern symbol fra Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Sjekk om symboldata er synkronisert

### Symbolegenskaper

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Én double-egenskap (BID, ASK, POINT osv.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Én heltallsegenskap (DIGITS, SPREAD osv.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Én strengegenskap (DESCRIPTION, CURRENCY_BASE osv.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Gjeldende tick-data (BID, ASK, volum, tid)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Alle symbolparametere på én gang (ANBEFALT)

### Handelsvilkår

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Marginrater for symbol og ordretype
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Kursøkt-tider for ukedag
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Handelsøkt-tider for ukedag

---

## 📦 3. Posisjoner og ordre

* **Oversikt:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Gjeldende posisjoner og ordre

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Antall åpne posisjoner (lett)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Fullstendige detaljer om alle åpne ordre/posisjoner
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Bare ticket-ID-er (lettere nyttelast)

### Historiske data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historiske ordre/handler innenfor tidsrom
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historiske lukkede posisjoner

### Beregninger

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick-verdier og kontraktstørrelser for P/L-beregning

---

## 📈 4. Markedsdybde (DOM)

* **Oversikt:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II-kurser

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Abonner på markedsdybde for symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Hent gjeldende ordrebokdata
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Avslutt abonnement på markedsdybde

---

## 🛠 5. Handelsoperasjoner

* **Oversikt:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Ordreutførelse og håndtering

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Legg inn markedsordre eller ventende ordre
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Endre SL/TP eller ordreparametere
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Lukk posisjoner (helt eller delvis)

### Beregninger før handel

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Beregn margin som trengs for handel
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Valider handelsforespørsel før utførelse

---

## 📡 6. Strømmemetoder

* **Oversikt:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Sanntids prisoppdateringer

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Sanntids tick-strøm for symboler

### Handelshendelser

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Endringer i posisjon/ordre (åpnet, lukket, endret)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detaljert transaksjonslogg (komplett revisjonsspor)

### Posisjonsovervåking

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodiske fortjeneste/tap-oppdateringer
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodiske ticket-lister (lett)

---

## 🎯 Hurtignavigasjon etter brukstilfelle

| Jeg vil...                            | Bruk denne metoden                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **KONTOINFORMASJON**                  |                                                                              |
| Hente komplett øyeblikksbilde av kontoen | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Hente kontosaldo                      | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Hente kontoens egenkapital            | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hente kontoens leverage               | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Hente kontovaluta                     | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSISJONER OG ORDRE**               |                                                                              |
| Hente antall åpne posisjoner          | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Hente alle åpne ordre/posisjoner      | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Hente bare ticket-ID-er               | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Hente ordrehistorikk                  | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Hente historikk over lukkede posisjoner | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Hente tick-verdier for P/L-beregning  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKEDSDYBDE**                      |                                                                              |
| Abonnere på Level II-kurser           | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Hente ordrebokdata                    | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Avslutte abonnement på Level II       | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **HANDELSOPERASJONER**                |                                                                              |
| Åpne markedsposisjon BUY              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Åpne markedsposisjon SELL             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Legge inn BUY LIMIT-ordre             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Legge inn SELL LIMIT-ordre            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Legge inn BUY STOP-ordre              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Legge inn SELL STOP-ordre             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Endre SL/TP på posisjon               | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Lukke en posisjon                     | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Beregne margin før handel             | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validere handel før utførelse         | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **SANNTIDSABONNEMENT**                |                                                                              |
| Strømme live-priser                   | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Overvåke handelshendelser             | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Følge fortjenesteendringer            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Overvåke ticket-endringer             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detaljert transaksjonslogg            | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Nøkkelbegreper

### Returkoder (handelsoperasjoner)

* **10009** = Suksess / DONE
* **10004** = Requote
* **10006** = Forespørselen ble avvist
* **10013** = Ugyldig forespørsel
* **10014** = Ugyldig volum
* **10015** = Ugyldig pris
* **10016** = Ugyldige stops
* **10018** = Markedet er stengt
* **10019** = Ikke nok penger
* **10031** = Ingen forbindelse med handelsserveren

Sjekk alltid feltet `returned_code` i resultater fra handelsoperasjoner.

---

## Viktige merknader

* **Sjekk returkoder:** Hver handelsoperasjon returnerer statuskode (10009 = suksess)
* **Valider parametere:** Bruk `order_check()` før `order_send()`
* **Håndter unntak:** Nettverks-/protokollfeil kan oppstå
* **Asynkron kontekst:** Alle metoder må kalles innenfor asynkron kontekst
* **Opprydding av strømmer:** Avbryt strømmer riktig med `cancellation_event`
* **Tidsstempler:** Ikke alle tider er UTC. Feltene `*_utc` (f.eks. `time_utc`, `time_msc_utc`) er UTC; `time`/`time_msc` bruker broker-serverens tidssone, og handelsøkt-tider er per økt. Sjekk typen til hvert felt.
* **Broker-begrensninger:** Ikke alle brokere støtter alle funksjoner (DOM, hedging osv.)
* **Automatisk ny tilkobling:** Alle metoder har innebygd logikk for ny tilkobling

---

"Handle trygt, skriv ren kode, og måtte de asynkrone strømmene dine alltid flyte jevnt."
