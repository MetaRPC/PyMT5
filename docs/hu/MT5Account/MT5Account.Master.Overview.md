# MT5Account – fő áttekintés

> Egy oldal a **gyors tájékozódáshoz**: mi hol van, hogyan válaszd ki a megfelelő API-t, és ugrás linkek minden **áttekintéshez** és **metódus specifikációhoz** ebben a dokumentációban.

---

## 🚦 Kezdd itt – szekció áttekintések

* **[1. Számlainformáció – áttekintés](./1.%20Account_Information/Account_Information.Overview.md)**
  Egyenleg, equity, margin, tőkeáttétel; teljes pillanatkép vagy egyedi tulajdonságok.

* **[2. Szimbóluminformáció – áttekintés](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Árfolyamok, szimbólum tulajdonságok, kereskedési szabályok, Market Watch kezelés.

* **[3. Pozíciók és megbízások – áttekintés](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Nyitott pozíciók, függő megbízások, történeti deal-ek, megbízás előzmények.

* **[4. Piaci mélység (DOM) – áttekintés](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II árfolyamok, order book adatok, piaci mélység feliratkozás.

* **[5. Kereskedési műveletek – áttekintés](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Megbízás végrehajtás, pozíciókezelés, margin számítások, kereskedés validálás.

* **[6. Streamelő metódusok – áttekintés](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Valós idejű streamek: tick-ek, kereskedések, profit frissítések, tranzakció napló.

---

## 🧭 Hogyan válassz API-t

| Ha erre van szükséged...              | Ide menj...               | Tipikus metódusok                                                            |
| ------------------------------------ | ------------------------- | ---------------------------------------------------------------------------- |
| Számla pillanatkép                   | Számlainformáció          | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Árfolyamok és szimbólum tulajdonságok | Szimbóluminformáció     | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Aktuális pozíciók és megbízások       | Pozíciók és megbízások    | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Történeti kereskedések               | Pozíciók és megbízások    | `order_history()`, `positions_history()`                                     |
| Tick értékek P/L számításhoz         | Pozíciók és megbízások    | `tick_value_with_size()`                                                     |
| Level II / Order book                | Piaci mélység (DOM)       | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Kereskedési műveletek                | Kereskedési műveletek     | `order_send()`, `order_modify()`, `order_close()`                            |
| Előzetes számítások                 | Kereskedési műveletek     | `order_calc_margin()`, `order_check()`                                       |
| Valós idejű frissítések              | Streamelő metódusok       | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 Használati minta (Python async/await)

Minden metódus async mintát követ gRPC alatt:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # MT5Account példány create()-tel – AJÁNLOTT
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Kapcsolódás az MT5 terminálhoz
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Async metódus hívása – account_summary() AJÁNLOTT
        summary = await account.account_summary()
        print(f"Balance: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Kapcsolat mindig zárása
        await account.channel.close()

asyncio.run(main())
```

---

Minden metódus ugyanazt a formát követi:

* **Async/await:** A kérés–válasz metódusok `async` – hívd `await`-tel. A streamelő metódusok async generátort adnak vissza, és `async for`-ral fogyasztod (nem `await`-tel).
* **Automatikus újracsatlakozás:** A normál RPC hívások az `execute_with_reconnect` burkolót használják; a streamelő metódusok az `execute_stream_with_reconnect`-et.
* **Protobuf üzenetek:** A kérés/válasz protobuf struktúrákat használ a motorháztető alatt.
* **Visszatérési kódok:** A kereskedési műveletek státuszkódot adnak vissza (10009 = siker).
* **Streamelő metódusok:** Valós idejű adatfolyamok fogyasztásához `async for`-t használj.

**Időbélyegek:** Unix időbélyegek (másodperc epoch óta) vagy `datetime` objektumok.

**Streamelő metódusok:** Async generátort adnak vissza – frissítések fogadásához `async for` ciklust használj.

---

# 📚 Teljes index – minden metódus specifikáció

---

## 📄 1. Számlainformáció

* **Áttekintés:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Teljes pillanatkép

* [account_summary.md](./1.%20Account_Information/account_summary.md) – Minden számlaadat egyszerre (egyenleg, equity, margin stb.)

### Egyedi tulajdonságok

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) – Egyetlen `double` érték (egyenleg, equity, margin, profit stb.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) – Egyetlen egész érték (login, tőkeáttétel, limit megbízások stb.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) – Egyetlen szöveges érték (név, szerver, pénznem, bróker)

---

## 📊 2. Szimbóluminformáció

* **Áttekintés:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Szimbólum kezelés

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) – Elérhető szimbólumok száma
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) – Létezik-e a szimbólum a platformon
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) – Szimbólumnév index alapján
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) – Szimbólum hozzáadása/eltávolítása a Market Watch-ból
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) – Szinkronizált-e a szimbólum adata

### Szimbólum tulajdonságok

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) – Egyetlen double tulajdonság (BID, ASK, POINT stb.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) – Egyetlen egész tulajdonság (DIGITS, SPREAD stb.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) – Egyetlen szöveges tulajdonság (DESCRIPTION, CURRENCY_BASE stb.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) – Aktuális tick adat (BID, ASK, volumen, idő)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) – Minden szimbólum paraméter egyszerre (AJÁNLOTT)

### Kereskedési feltételek

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) – Margin ráták szimbólumhoz és megbízástípushoz
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) – Ajánlati session idők a hét napjára
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) – Kereskedési session idők a hét napjára

---

## 📦 3. Pozíciók és megbízások

* **Áttekintés:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Aktuális pozíciók és megbízások

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) – Nyitott pozíciók száma (könnyű)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) – Minden nyitott megbízás/pozíció teljes részletei
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) – Csak ticket azonosítók (kisebb payload)

### Történeti adatok

* [order_history.md](./3.%20Positions_Orders/order_history.md) – Történeti megbízások/deal-ek időtartományban
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) – Lezárt pozíciók előzményei

### Számítások

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) – Tick értékek és szerződés méretek P/L számításhoz

---

## 📈 4. Piaci mélység (DOM)

* **Áttekintés:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II árfolyamok

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) – Feliratkozás piaci mélységre szimbólumhoz
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) – Aktuális order book adatok
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) – Leiratkozás piaci mélységről

---

## 🛠 5. Kereskedési műveletek

* **Áttekintés:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Megbízás végrehajtás és kezelés

* [order_send.md](./5.%20Trading_Operations/order_send.md) – Piaci vagy függő megbízás küldése
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) – SL/TP vagy megbízás paraméterek módosítása
* [order_close.md](./5.%20Trading_Operations/order_close.md) – Pozíció zárása (teljes vagy részleges)

### Kereskedés előtti számítások

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) – Szükséges margin számítása
* [order_check.md](./5.%20Trading_Operations/order_check.md) – Kereskedési kérés validálása végrehajtás előtt

---

## 📡 6. Streamelő metódusok

* **Áttekintés:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Valós idejű árfolyam frissítések

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) – Valós idejű tick stream szimbólumokhoz

### Kereskedési események

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) – Pozíció/megbízás változások (nyitás, zárás, módosítás)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) – Részletes tranzakció napló (teljes audit trail)

### Pozíció monitorozás

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) – Periodikus profit/veszteség frissítések
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) – Periodikus ticket listák (könnyű)

---

## 🎯 Gyors navigáció használati eset szerint

| Szeretném...                          | Ezt a metódust használd                                              |
| ------------------------------------- | -------------------------------------------------------------------- |
| **SZÁMLAINFORMÁCIÓ**                  |                                                                      |
| Teljes számla pillanatkép             | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Számlaegyenleg                        | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Számla equity                         | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Számla tőkeáttétel                    | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Számla pénznem                        | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POZÍCIÓK ÉS MEGBÍZÁSOK**            |                                                                      |
| Nyitott pozíciók száma                | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Minden nyitott megbízás/pozíció       | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Csak ticket azonosítók                | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Megbízás előzmények                   | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Lezárt pozíciók előzményei            | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Tick értékek P/L-hez                  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **PIACI MÉLYSÉG**                     |                                                                      |
| Feliratkozás Level II-re              | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Order book adatok                     | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Leiratkozás Level II-ről              | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **KERESKEDÉSI MŰVELETEK**             |                                                                      |
| Piaci BUY pozíció nyitása             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Piaci SELL pozíció nyitása            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT megbízás                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT megbízás                   | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP megbízás                     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP megbízás                    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Pozíció SL/TP módosítása              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Pozíció zárása                        | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Margin számítása kereskedés előtt     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Kereskedés validálása végrehajtás előtt | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **VALÓS IDEJŰ FELIRATKOZÁSOK**        |                                                                      |
| Élő árak streamelése                  | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Kereskedési események figyelése       | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Profit változások követése            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticket változások monitorozása        | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Részletes tranzakció napló            | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Kulcsfogalmak

### Visszatérési kódok (kereskedési műveletek)

* **10009** = Siker / KÉSZ
* **10004** = Újraárazás (requote)
* **10006** = Kérés elutasítva
* **10013** = Érvénytelen kérés
* **10014** = Érvénytelen volumen
* **10015** = Érvénytelen ár
* **10016** = Érvénytelen stop-ok
* **10018** = Piac zárva
* **10019** = Nincs elég pénz
* **10031** = Nincs kapcsolat a kereskedési szerverrel

Mindig ellenőrizd a `returned_code` mezőt a kereskedési műveletek eredményében.

---

## Fontos megjegyzések

* **Visszatérési kódok:** Minden kereskedési művelet státuszkódot ad vissza (10009 = siker).
* **Paraméterek validálása:** Használd az `order_check()`-et az `order_send()` előtt.
* **Kivételek kezelése:** Hálózati/protokoll hibák előfordulhatnak.
* **Async kontextus:** Minden metódust async kontextusban kell hívni.
* **Stream takarítás:** A streameket megfelelően állítsd le `cancellation_event`-tel.
* **Időbélyegek:** Nem minden idő UTC. A `*_utc` mezők (pl. `time_utc`, `time_msc_utc`) UTC; a `time`/`time_msc` a bróker szerver időzónáját használja, a kereskedési session idők pedig sessionenként értendők. Minden mező típusát ellenőrizd.
* **Bróker korlátok:** Nem minden bróker támogat minden funkciót (DOM, hedging stb.).
* **Automatikus újracsatlakozás:** Minden metódusban beépített újracsatlakozási logika van.

---

„Kereskedj biztonságosan, kódolj tisztán, és az async streameid mindig zökkenőmentesen folyjanak.”