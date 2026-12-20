# MT5Account - Hoofdoverzicht

> Eén pagina om je **snel te oriënteren**: wat waar staat, hoe je de juiste API kiest, en directe links naar elk **overzicht** en elke **methodespecificatie** in deze documentatieset.

---

## 🚦 Begin hier - Sectieoverzichten

* **[1. Accountinformatie - Overzicht](./1.%20Account_Information/Account_Information.Overview.md)**
  Saldo/equity/marge/hefboom van de account, volledige momentopname of afzonderlijke eigenschappen.

* **[2. Symboolinformatie - Overzicht](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Koersen, symbooleigenschappen, handelsregels, beheer van Market Watch.

* **[3. Posities en orders - Overzicht](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Open posities, openstaande orders, historische deals, orderhistorie.

* **[4. Marktdiepte (DOM) - Overzicht](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Niveau II-koersen, orderboekgegevens, abonnement op marktdiepte.

* **[5. Handelsoperaties - Overzicht](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Orderuitvoering, positiebeheer, margeberekeningen, handelsvalidatie.

* **[6. Streamingmethoden - Overzicht](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Realtime streams: ticks, trades, winstupdates, transactielogboek.

---

## 🧭 Een API kiezen

| Als je nodig hebt...             | Ga naar...                    | Typische methoden                                                            |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Momentopname van de account      | Accountinformatie             | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Koersen en symbooleigenschappen  | Symboolinformatie             | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Huidige posities en orders       | Posities en orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historische trades               | Posities en orders            | `order_history()`, `positions_history()`                                     |
| Tickwaarden voor P/L-berekening  | Posities en orders            | `tick_value_with_size()`                                                     |
| Niveau II / Orderboek            | Marktdiepte (DOM)             | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Handelsoperaties                 | Handelsoperaties              | `order_send()`, `order_modify()`, `order_close()`                            |
| Berekeningen vóór de handel      | Handelsoperaties              | `order_calc_margin()`, `order_check()`                                       |
| Realtime updates                 | Streamingmethoden             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Gebruikspatroon (Python async/await)

Elke methode volgt een async-patroon met gRPC op de achtergrond:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # MT5Account-instantie maken met create() - AANBEVOLEN
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Verbinding maken met de MT5-terminal
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Async-methode aanroepen met account_summary() (AANBEVOLEN)
        summary = await account.account_summary()
        print(f"Saldo: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Sluit de verbinding altijd
        await account.channel.close()

asyncio.run(main())
```

---

Elke methode heeft dezelfde vorm:

* **Async/Await:** Verzoek-antwoordmethoden zijn `async` - roep ze aan met `await`. Streamingmethoden geven async-generatoren terug en worden verwerkt met `async for` (niet met `await`)
* **Automatische herverbinding:** Gewone RPC-aanroepen gebruiken de `execute_with_reconnect`-wrapper; streamingmethoden gebruiken `execute_stream_with_reconnect`
* **Protobuf-berichten:** Verzoek/antwoord gebruiken protobuf-structuren op de achtergrond
* **Retourcodes:** Handelsoperaties geven statuscodes terug (10009 = succes)
* **Streamingmethoden:** Gebruik `async for` om realtime gegevensstromen te verwerken

**Tijdstempels:** Unix-tijdstempels (seconden sinds epoch) of `datetime`-objecten.

**Streamingmethoden:** Geven async-generatoren terug - gebruik een `async for`-lus om updates te ontvangen.

---

# 📚 Volledige index - Alle methodespecificaties

---

## 📄 1. Accountinformatie

* **Overzicht:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Volledige momentopname

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Alle accountgegevens in één keer (saldo, equity, marge, enz.)

### Afzonderlijke eigenschappen

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Eén double-waarde (saldo, equity, marge, winst, enz.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Eén geheel getal-waarde (login, hefboom, orderlimiet, enz.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Eén tekstwaarde (naam, server, valuta, bedrijf)

---

## 📊 2. Symboolinformatie

* **Overzicht:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symboolbeheer

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Aantal beschikbare symbolen
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Controleren of een symbool op het platform bestaat
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Symboolnaam ophalen op basis van de indexpositie
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Symbool toevoegen aan of verwijderen uit Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Controleren of de symboolgegevens gesynchroniseerd zijn

### Symbooleigenschappen

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Eén double-eigenschap (BID, ASK, POINT, enz.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Eén geheel getal-eigenschap (DIGITS, SPREAD, enz.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Eén tekst-eigenschap (DESCRIPTION, CURRENCY_BASE, enz.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Huidige tickgegevens (BID, ASK, volume, tijd)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Alle symboolparameters in één keer (AANBEVOLEN)

### Handelsvoorwaarden

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Margetarieven voor symbool en ordertype
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Tijden van de koerssessies per dag van de week
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Tijden van de handelssessies per dag van de week

---

## 📦 3. Posities en orders

* **Overzicht:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Huidige posities en orders

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Aantal open posities (lichtgewicht)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Volledige details van alle open orders/posities
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Alleen ticket-ID's (lichtere payload)

### Historische gegevens

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historische orders/deals binnen een tijdsbereik
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historische gesloten posities

### Berekeningen

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tickwaarden en contractgroottes voor P/L-berekening

---

## 📈 4. Marktdiepte (DOM)

* **Overzicht:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Niveau II-koersen

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Abonneren op de marktdiepte voor een symbool
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Huidige orderboekgegevens ophalen
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Abonnement op de marktdiepte opzeggen

---

## 🛠 5. Handelsoperaties

* **Overzicht:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Orderuitvoering en -beheer

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Markt- of openstaande orders plaatsen
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP of orderparameters wijzigen
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Posities sluiten (volledig of gedeeltelijk)

### Berekeningen vóór de handel

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - De vereiste marge voor een trade berekenen
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Een handelsverzoek valideren vóór uitvoering

---

## 📡 6. Streamingmethoden

* **Overzicht:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Realtime prijsupdates

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Realtime tickstream voor symbolen

### Handelsgebeurtenissen

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Wijzigingen in posities/orders (geopend, gesloten, gewijzigd)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Gedetailleerd transactielogboek (volledig audittrail)

### Positiebewaking

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodieke winst-/verliesupdates
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodieke ticketlijsten (lichtgewicht)

---

## 🎯 Snelle navigatie per gebruiksscenario

| Ik wil...                             | Gebruik deze methode                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNTINFORMATIE**                 |                                                                              |
| Een volledige momentopname van de account ophalen | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Het accountsaldo ophalen              | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| De equity van de account ophalen      | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| De hefboom van de account ophalen     | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| De valuta van de account ophalen      | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIES EN ORDERS**                |                                                                              |
| Het aantal open posities ophalen      | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Alle open orders/posities ophalen     | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Alleen de ticket-ID's ophalen         | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| De orderhistorie ophalen              | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| De historie van gesloten posities ophalen | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Tickwaarden voor P/L-berekening ophalen | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKTDIEPTE**                       |                                                                              |
| Abonneren op niveau II-koersen        | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Orderboekgegevens ophalen             | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Abonnement op niveau II opzeggen      | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **HANDELSOPERATIES**                  |                                                                              |
| Een BUY-positie op de markt openen    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Een SELL-positie op de markt openen   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Een BUY LIMIT-order plaatsen          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Een SELL LIMIT-order plaatsen         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Een BUY STOP-order plaatsen           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Een SELL STOP-order plaatsen          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| De SL/TP van een positie wijzigen     | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Een positie sluiten                   | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| De marge berekenen vóór een trade     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Een trade valideren vóór uitvoering   | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REALTIME-ABONNEMENTEN**             |                                                                              |
| Live prijzen streamen                 | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Handelsgebeurtenissen bewaken         | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Winstwijzigingen volgen               | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticketwijzigingen bewaken             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Gedetailleerd transactielogboek       | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Belangrijkste concepten

### Retourcodes (handelsoperaties)

* **10009** = Succes / DONE
* **10004** = Requote
* **10006** = Verzoek afgewezen
* **10013** = Ongeldig verzoek
* **10014** = Ongeldig volume
* **10015** = Ongeldige prijs
* **10016** = Ongeldige stops
* **10018** = Markt gesloten
* **10019** = Onvoldoende geld
* **10031** = Geen verbinding met de handelsserver

Controleer altijd het veld `returned_code` in de resultaten van handelsoperaties.

---

## Belangrijke opmerkingen

* **Controleer retourcodes:** Elke handelsoperatie geeft een statuscode terug (10009 = succes)
* **Valideer parameters:** Gebruik `order_check()` vóór `order_send()`
* **Verwerk uitzonderingen:** Netwerk-/protocolfouten kunnen optreden
* **Async-context:** Alle methoden moeten binnen een async-context worden aangeroepen
* **Streams opschonen:** Annuleer streams correct met `cancellation_event`
* **Tijdstempels:** Niet alle tijden zijn in UTC. De `*_utc`-velden (bijv. `time_utc`, `time_msc_utc`) zijn in UTC; `time`/`time_msc` gebruiken de tijdzone van de broker-server, en handelssessietijden gelden per sessie. Controleer het type van elk veld.
* **Beperkingen van de broker:** Niet alle brokers ondersteunen alle functies (DOM, hedging, enz.)
* **Automatische herverbinding:** Alle methoden hebben ingebouwde herverbindingslogica

---

"Handel veilig, schrijf schone code, en mogen je async-streams altijd soepel blijven stromen."
