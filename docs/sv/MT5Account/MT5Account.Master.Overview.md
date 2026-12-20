# MT5Account - Huvudöversikt

> En sida för att **snabbt hitta rätt**: vad som finns var, hur du väljer rätt API och direktlänkar till varje **översikt** och **metodspecifikation** i den här dokumentationen.

---

## 🚦 Börja här - Sektionsöversikter

* **[1. Kontoinformation - Översikt](./1.%20Account_Information/Account_Information.Overview.md)**
  Kontots saldo/equity/marginal/hävstång, fullständig ögonblicksbild eller enskilda egenskaper.

* **[2. Symbolinformation - Översikt](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Noteringar, symbolegenskaper, handelsregler, hantering av Market Watch.

* **[3. Positioner & order - Översikt](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Öppna positioner, väntande order, historiska affärer, orderhistorik.

* **[4. Marknadsdjup (DOM) - Översikt](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Nivå II-noteringar, orderboksdata, prenumeration på marknadsdjup.

* **[5. Handelsoperationer - Översikt](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Orderutförande, positionshantering, marginalberäkningar, handelsvalidering.

* **[6. Streamingmetoder - Översikt](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Realtidsströmmar: ticks, affärer, vinstuppdateringar, transaktionslogg.

---

## 🧭 Så väljer du ett API

| Om du behöver...                 | Gå till...                    | Vanliga metoder                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Kontots ögonblicksbild           | Kontoinformation              | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Noteringar & symbolegenskaper    | Symbolinformation             | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Aktuella positioner & order      | Positioner & order            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historiska affärer               | Positioner & order            | `order_history()`, `positions_history()`                                     |
| Tick-värden för P/L-beräkning    | Positioner & order            | `tick_value_with_size()`                                                     |
| Nivå II / Orderbok               | Marknadsdjup (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Handelsoperationer               | Handelsoperationer            | `order_send()`, `order_modify()`, `order_close()`                            |
| Beräkningar före handel          | Handelsoperationer            | `order_calc_margin()`, `order_check()`                                       |
| Realtidsuppdateringar            | Streamingmetoder              | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Användningsmönster (Python async/await)

Varje metod följer ett asynkront mönster med gRPC i bakgrunden:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Skapa en MT5Account-instans med create() - REKOMMENDERAS
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Anslut till MT5-terminalen
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Anropa asynkron metod - med account_summary() (REKOMMENDERAS)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Stäng alltid anslutningen
        await account.channel.close()

asyncio.run(main())
```

---

Varje metod följer samma struktur:

* **Async/Await:** Begäran-svar-metoder är `async` - anropa dem med `await`. Streamingmetoder returnerar asynkrona generatorer och konsumeras med `async for` (inte `await`)
* **Automatisk återanslutning:** Vanliga RPC-anrop använder wrappern `execute_with_reconnect`; streamingmetoder använder `execute_stream_with_reconnect`
* **Protobuf-meddelanden:** Begäran/svar använder protobuf-strukturer i bakgrunden
* **Returkoder:** Handelsoperationer returnerar statuskoder (10009 = lyckades)
* **Streamingmetoder:** Använd `async for` för att konsumera dataströmmar i realtid

**Tidsstämplar:** Unix-tidsstämplar (sekunder sedan epok) eller `datetime`-objekt.

**Streamingmetoder:** Returnerar asynkrona generatorer - använd en `async for`-loop för att ta emot uppdateringar.

---

# 📚 Fullständigt index - Alla metodspecifikationer

---

## 📄 1. Kontoinformation

* **Översikt:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Fullständig ögonblicksbild

* [account_summary.md](./1.%20Account_Information/account_summary.md) - All kontoinformation på en gång (saldo, equity, marginal, osv.)

### Enskilda egenskaper

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Ett enskilt double-värde (saldo, equity, marginal, vinst, osv.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Ett enskilt heltalsvärde (login, hävstång, ordergräns, osv.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Ett enskilt strängvärde (namn, server, valuta, företag)

---

## 📊 2. Symbolinformation

* **Översikt:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbolhantering

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Antal tillgängliga symboler
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Kontrollera om en symbol finns på plattformen
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Hämta symbolnamn efter indexposition
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Lägg till/ta bort symbol från Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Kontrollera om symboldata är synkroniserad

### Symbolegenskaper

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - En enskild double-egenskap (BID, ASK, POINT, osv.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - En enskild heltalsegenskap (DIGITS, SPREAD, osv.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - En enskild strängegenskap (DESCRIPTION, CURRENCY_BASE, osv.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Aktuell tick-data (BID, ASK, volym, tid)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Alla symbolparametrar på en gång (REKOMMENDERAS)

### Handelsvillkor

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Marginalsatser för symbol och ordertyp
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Tider för noteringssessioner per veckodag
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Tider för handelssessioner per veckodag

---

## 📦 3. Positioner & order

* **Översikt:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Aktuella positioner & order

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Antal öppna positioner (lättviktig)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Fullständig information om alla öppna order/positioner
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Endast ticket-ID:n (lättare nyttolast)

### Historiska data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historiska order/affärer inom ett tidsintervall
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historiska stängda positioner

### Beräkningar

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick-värden och kontraktsstorlekar för P/L-beräkning

---

## 📈 4. Marknadsdjup (DOM)

* **Översikt:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Nivå II-noteringar

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Prenumerera på marknadsdjup för en symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Hämta aktuella orderboksdata
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Avsluta prenumerationen på marknadsdjup

---

## 🛠 5. Handelsoperationer

* **Översikt:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Orderutförande & hantering

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Lägg marknads- eller väntande order
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Ändra SL/TP eller orderparametrar
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Stäng positioner (helt eller delvis)

### Beräkningar före handel

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Beräkna marginal som krävs för en handel
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Validera en handelsbegäran före utförande

---

## 📡 6. Streamingmetoder

* **Översikt:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Prisuppdateringar i realtid

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Tick-ström i realtid för symboler

### Handelshändelser

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Ändringar i positioner/order (öppnade, stängda, ändrade)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detaljerad transaktionslogg (fullständig granskningslogg)

### Positionsövervakning

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodiska vinst/förlust-uppdateringar
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodiska ticket-listor (lättviktig)

---

## 🎯 Snabbnavigering efter användningsfall

| Jag vill...                           | Använd den här metoden                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **KONTOINFORMATION**                  |                                                                              |
| Hämta en fullständig ögonblicksbild av kontot | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Hämta kontots saldo                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Hämta kontots equity                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Hämta kontots hävstång                | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Hämta kontots valuta                  | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONER & ORDER**                |                                                                              |
| Hämta antalet öppna positioner        | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Hämta alla öppna order/positioner     | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Hämta endast ticket-ID:n              | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Hämta orderhistorik                   | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Hämta historik över stängda positioner | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Hämta tick-värden för P/L-beräkning   | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKNADSDJUP**                      |                                                                              |
| Prenumerera på nivå II-noteringar     | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Hämta orderboksdata                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Avsluta prenumerationen på nivå II    | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **HANDELSOPERATIONER**                |                                                                              |
| Öppna en BUY-position på marknaden    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Öppna en SELL-position på marknaden   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Lägg en BUY LIMIT-order               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Lägg en SELL LIMIT-order              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Lägg en BUY STOP-order                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Lägg en SELL STOP-order               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Ändra SL/TP för en position           | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Stäng en position                     | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Beräkna marginal före handel          | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validera en handel före utförande     | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REALTIDSPRENUMERATIONER**           |                                                                              |
| Strömma livepriser                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Övervaka handelshändelser             | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Följ vinständringar                   | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Övervaka ticket-ändringar             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detaljerad transaktionslogg           | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Nyckelbegrepp

### Returkoder (handelsoperationer)

* **10009** = Lyckades / DONE
* **10004** = Requote
* **10006** = Begäran avvisad
* **10013** = Ogiltig begäran
* **10014** = Ogiltig volym
* **10015** = Ogiltigt pris
* **10016** = Ogiltiga stops
* **10018** = Marknaden stängd
* **10019** = Otillräckliga medel
* **10031** = Ingen anslutning till handelsservern

Kontrollera alltid fältet `returned_code` i resultaten från handelsoperationer.

---

## Viktiga anmärkningar

* **Kontrollera returkoder:** Varje handelsoperation returnerar en statuskod (10009 = lyckades)
* **Validera parametrar:** Använd `order_check()` före `order_send()`
* **Hantera undantag:** Nätverks-/protokollfel kan uppstå
* **Asynkront sammanhang:** Alla metoder måste anropas inom ett asynkront sammanhang
* **Rensning av strömmar:** Avbryt strömmar korrekt med `cancellation_event`
* **Tidsstämplar:** Alla tider är inte UTC. Fälten `*_utc` (t.ex. `time_utc`, `time_msc_utc`) är UTC; `time`/`time_msc` använder broker-serverns tidszon, och tider för handelssessioner anges per session. Kontrollera typen för varje fält.
* **Broker-begränsningar:** Alla brokers stöder inte alla funktioner (DOM, hedging, osv.)
* **Automatisk återanslutning:** Alla metoder har inbyggd logik för återanslutning

---

"Handla säkert, skriv ren kod, och må dina asynkrona strömmar alltid flöda smidigt."
