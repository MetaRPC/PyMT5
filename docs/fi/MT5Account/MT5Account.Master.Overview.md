# MT5Account - Pääyleiskatsaus

> Yksi sivu **nopeaan orientoitumiseen**: mitä sijaitsee missäkin, kuinka valita oikea API ja suorat linkit jokaiseen tämän dokumentaation **yleiskatsaukseen** ja **metodimäärittelyyn**.

---

## 🚦 Aloita tästä - Osioiden yleiskatsaukset

* **[1. Tilin tiedot - Yleiskatsaus](./1.%20Account_Information/Account_Information.Overview.md)**
  Tilin saldo/equity/marginaali/vipuvaikutus, täydellinen tilannekuva tai yksittäiset ominaisuudet.

* **[2. Symbolin tiedot - Yleiskatsaus](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Noteeraukset, symbolin ominaisuudet, kaupankäyntisäännöt, Market Watch -hallinta.

* **[3. Positiot ja toimeksiannot - Yleiskatsaus](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Avoimet positiot, odottavat toimeksiannot, historialliset kaupat, toimeksiantojen historia.

* **[4. Markkinasyvyys (DOM) - Yleiskatsaus](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II -noteeraukset, order book -data, markkinasyvyyden tilaus.

* **[5. Kaupankäyntioperaatiot - Yleiskatsaus](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Toimeksiantojen suoritus, positioiden hallinta, marginaalilaskelmat, kaupan validointi.

* **[6. Streaming-metodit - Yleiskatsaus](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Reaaliaikaiset streamit: tickit, kaupat, voittopäivitykset, tapahtumaloki.

---

## 🧭 Kuinka valita API

| Jos tarvitset...                 | Siirry kohtaan...             | Tyypilliset metodit                                                          |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Tilin tilannekuva                | Tilin tiedot                  | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Noteeraukset ja symbolin ominaisuudet | Symbolin tiedot          | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Nykyiset positiot ja toimeksiannot | Positiot ja toimeksiannot   | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historialliset kaupat            | Positiot ja toimeksiannot     | `order_history()`, `positions_history()`                                     |
| Tick-arvot P/L-laskentaan        | Positiot ja toimeksiannot     | `tick_value_with_size()`                                                     |
| Level II / Order book            | Markkinasyvyys (DOM)          | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Kaupankäyntioperaatiot           | Kaupankäyntioperaatiot        | `order_send()`, `order_modify()`, `order_close()`                            |
| Kauppaa edeltävät laskelmat      | Kaupankäyntioperaatiot        | `order_calc_margin()`, `order_check()`                                       |
| Reaaliaikaiset päivitykset       | Streaming-metodit             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Käyttömalli (Python async/await)

Jokainen metodi noudattaa asynkronista mallia, jonka taustalla on gRPC:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Luo MT5Account-instanssi käyttäen create() - SUOSITELTU
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Yhdistä MT5-terminaaliin
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Kutsu asynkronista metodia - käyttäen account_summary() (SUOSITELTU)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Sulje yhteys aina
        await account.channel.close()

asyncio.run(main())
```

---

Jokainen metodi noudattaa samaa rakennetta:

* **Async/Await:** Pyyntö-vastaus-metodit ovat `async` - kutsu niitä `await`-avainsanalla. Streaming-metodit palauttavat asynkronisia generaattoreita, ja ne kulutetaan `async for` -rakenteella (ei `await`)
* **Automaattinen uudelleenyhdistäminen:** Tavalliset RPC-kutsut käyttävät `execute_with_reconnect`-wrapperia; streaming-metodit käyttävät `execute_stream_with_reconnect`
* **Protobuf-viestit:** Pyyntö/vastaus käyttävät taustalla protobuf-rakenteita
* **Paluukoodit:** Kaupankäyntioperaatiot palauttavat status-koodeja (10009 = onnistui)
* **Streaming-metodit:** Käytä `async for` -rakennetta reaaliaikaisten datastreamien kuluttamiseen

**Aikaleimat:** Unix-aikaleimat (sekunteja epookista) tai `datetime`-objektit.

**Streaming-metodit:** Palauttavat asynkronisia generaattoreita - käytä `async for` -silmukkaa päivitysten vastaanottamiseen.

---

# 📚 Täydellinen hakemisto - Kaikki metodimäärittelyt

---

## 📄 1. Tilin tiedot

* **Yleiskatsaus:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Täydellinen tilannekuva

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Kaikki tilin tiedot kerralla (saldo, equity, marginaali jne.)

### Yksittäiset ominaisuudet

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Yksittäinen double-arvo (saldo, equity, marginaali, voitto jne.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Yksittäinen kokonaislukuarvo (login, vipuvaikutus, toimeksiantojen enimmäismäärä jne.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Yksittäinen merkkijonoarvo (nimi, palvelin, valuutta, yritys)

---

## 📊 2. Symbolin tiedot

* **Yleiskatsaus:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbolien hallinta

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Käytettävissä olevien symbolien määrä
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Tarkista, onko symboli olemassa alustalla
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Hae symbolin nimi indeksisijainnin perusteella
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Lisää/poista symboli Market Watchista
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Tarkista, onko symbolin data synkronoitu

### Symbolin ominaisuudet

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Yksittäinen double-ominaisuus (BID, ASK, POINT jne.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Yksittäinen kokonaislukuominaisuus (DIGITS, SPREAD jne.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Yksittäinen merkkijono-ominaisuus (DESCRIPTION, CURRENCY_BASE jne.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Nykyinen tick-data (BID, ASK, volyymi, aika)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Kaikki symbolin parametrit kerralla (SUOSITELTU)

### Kaupankäyntiehdot

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Marginaalikertoimet symbolille ja toimeksiantotyypille
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Noteeraussession ajat viikonpäivälle
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Kaupankäyntisession ajat viikonpäivälle

---

## 📦 3. Positiot ja toimeksiannot

* **Yleiskatsaus:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Nykyiset positiot ja toimeksiannot

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Avoimien positioiden määrä (kevyt)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Kaikkien avoimien toimeksiantojen/positioiden täydet tiedot
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Vain ticket-tunnukset (kevyempi hyötykuorma)

### Historiallinen data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historialliset toimeksiannot/kaupat aikavälillä
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historialliset suljetut positiot

### Laskelmat

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick-arvot ja sopimuskoot P/L-laskentaan

---

## 📈 4. Markkinasyvyys (DOM)

* **Yleiskatsaus:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II -noteeraukset

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Tilaa symbolin markkinasyvyys
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Hae nykyinen order book -data
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Peruuta markkinasyvyyden tilaus

---

## 🛠 5. Kaupankäyntioperaatiot

* **Yleiskatsaus:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Toimeksiantojen suoritus ja hallinta

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Lähetä markkina- tai odottavia toimeksiantoja
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Muokkaa SL/TP:tä tai toimeksiannon parametreja
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Sulje positioita (kokonaan tai osittain)

### Kauppaa edeltävät laskelmat

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Laske kauppaan vaadittava marginaali
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Validoi kauppapyyntö ennen suoritusta

---

## 📡 6. Streaming-metodit

* **Yleiskatsaus:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Reaaliaikaiset hintapäivitykset

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Reaaliaikainen tick-stream symboleille

### Kaupankäyntitapahtumat

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Position/toimeksiannon muutokset (avattu, suljettu, muokattu)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Yksityiskohtainen tapahtumaloki (täydellinen auditointijälki)

### Positioiden seuranta

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Säännölliset voitto/tappio-päivitykset
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Säännölliset ticket-listat (kevyt)

---

## 🎯 Pikanavigointi käyttötapauksen mukaan

| Haluan...                             | Käytä tätä metodia                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **TILIN TIEDOT**                      |                                                                              |
| Hae täydellinen tilin tilannekuva     | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Hae tilin saldo                       | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Hae tilin equity                      | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hae tilin vipuvaikutus                | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Hae tilin valuutta                    | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIOT JA TOIMEKSIANNOT**         |                                                                              |
| Hae avoimien positioiden määrä        | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Hae kaikki avoimet toimeksiannot/positiot | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                |
| Hae vain ticket-tunnukset             | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Hae toimeksiantojen historia          | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Hae suljettujen positioiden historia  | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Hae tick-arvot P/L-laskentaan         | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKKINASYVYYS**                    |                                                                              |
| Tilaa Level II -noteeraukset          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Hae order book -data                  | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Peruuta Level II -tilaus              | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **KAUPANKÄYNTIOPERAATIOT**            |                                                                              |
| Avaa markkina-BUY-positio             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Avaa markkina-SELL-positio            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Aseta BUY LIMIT -toimeksianto         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Aseta SELL LIMIT -toimeksianto        | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Aseta BUY STOP -toimeksianto          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Aseta SELL STOP -toimeksianto         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Muokkaa position SL/TP:tä             | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Sulje positio                         | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Laske marginaali ennen kauppaa        | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validoi kauppa ennen suoritusta       | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAALIAIKAISET TILAUKSET**          |                                                                              |
| Streamaa reaaliaikaisia hintoja       | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Seuraa kaupankäyntitapahtumia         | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Seuraa voiton muutoksia               | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Seuraa ticket-muutoksia               | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Yksityiskohtainen tapahtumaloki       | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Keskeiset käsitteet

### Paluukoodit (kaupankäyntioperaatiot)

* **10009** = Onnistui / DONE
* **10004** = Requote
* **10006** = Pyyntö hylätty
* **10013** = Virheellinen pyyntö
* **10014** = Virheellinen volyymi
* **10015** = Virheellinen hinta
* **10016** = Virheelliset stopit
* **10018** = Markkina suljettu
* **10019** = Ei tarpeeksi rahaa
* **10031** = Ei yhteyttä kauppapalvelimeen

Tarkista aina `returned_code`-kenttä kaupankäyntioperaatioiden tuloksista.

---

## Tärkeitä huomautuksia

* **Tarkista paluukoodit:** Jokainen kaupankäyntioperaatio palauttaa status-koodin (10009 = onnistui)
* **Validoi parametrit:** Käytä `order_check()` ennen `order_send()`
* **Käsittele poikkeukset:** Verkko-/protokollavirheitä voi esiintyä
* **Asynkroninen konteksti:** Kaikkia metodeja on kutsuttava asynkronisessa kontekstissa
* **Streamien siivous:** Peruuta streamit asianmukaisesti `cancellation_event`-objektilla
* **Aikaleimat:** Kaikki ajat eivät ole UTC:ssä. `*_utc`-kentät (esim. `time_utc`, `time_msc_utc`) ovat UTC:ssä; `time`/`time_msc` käyttävät broker-palvelimen aikavyöhykettä, ja kaupankäyntisessioiden ajat ovat sessiokohtaisia. Tarkista kunkin kentän tyyppi.
* **Broker-rajoitukset:** Kaikki brokerit eivät tue kaikkia ominaisuuksia (DOM, hedging jne.)
* **Automaattinen uudelleenyhdistäminen:** Kaikissa metodeissa on sisäänrakennettu uudelleenyhdistämislogiikka

---

"Käy kauppaa turvallisesti, kirjoita siistiä koodia, ja virratkoot asynkroniset streamisi aina sujuvasti."
