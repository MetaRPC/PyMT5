# MT5Account - Hlavní přehled

> Jedna stránka pro **rychlou orientaci**: co kde najdete, jak zvolit správné API a odkazy na každý **přehled** a **specifikaci metody** v této sadě dokumentace.

---

## 🚦 Začněte zde - Přehledy sekcí

* **[1. Account Information - Přehled](./1.%20Account_Information/Account_Information.Overview.md)**
  Zůstatek/vlastní kapitál/marže/páka účtu, kompletní snímek nebo jednotlivé vlastnosti.

* **[2. Symbol Information - Přehled](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Kotace, vlastnosti symbolů, obchodní pravidla, správa Market Watch.

* **[3. Positions & Orders - Přehled](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Otevřené pozice, čekající pokyny, historické obchody, historie pokynů.

* **[4. Market Depth (DOM) - Přehled](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Kotace Level II, data order book, odběr hloubky trhu.

* **[5. Trading Operations - Přehled](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Provádění pokynů, správa pozic, výpočty marže, validace obchodů.

* **[6. Streaming Methods - Přehled](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Streamy v reálném čase: ticky, obchody, aktualizace zisku, transakční log.

---

## 🧭 Jak zvolit API

| Pokud potřebujete...             | Přejděte na...                | Typické metody                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Snímek účtu                      | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Kotace a vlastnosti symbolů      | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Aktuální pozice a pokyny         | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Historické obchody               | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Hodnoty ticků pro výpočet P-L    | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / Order book            | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Obchodní operace                 | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Výpočty před obchodem            | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Aktualizace v reálném čase       | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Vzor použití (Python async/await)

Každá metoda se řídí asynchronním vzorem s gRPC pod kapotou:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Vytvoření instance MT5Account pomocí create() - DOPORUČENO
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Připojení k terminálu MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Volání asynchronní metody - pomocí account_summary() (DOPORUČENO)
        summary = await account.account_summary()
        print(f"Zůstatek: ${summary.account_balance:.2f}")
        print(f"Vlastní kapitál:  ${summary.account_equity:.2f}")

    finally:
        # Vždy uzavřete připojení
        await account.channel.close()

asyncio.run(main())
```

---

Každá metoda má stejný tvar:

* **Async/Await:** Metody typu požadavek-odpověď jsou `async` - volejte je s `await`. Streamovací metody vracejí asynchronní generátory a konzumují se pomocí `async for` (nikoli `await`)
* **Automatické opětovné připojení:** Běžná volání RPC používají wrapper `execute_with_reconnect`; streamovací metody používají `execute_stream_with_reconnect`
* **Protobuf messages:** Request/Response používají pod kapotou protobuf struktury
* **Návratové kódy:** Obchodní operace vracejí stavové kódy (10009 = úspěch)
* **Streamovací metody:** K odběru datových streamů v reálném čase použijte `async for`

**Časové značky:** Unixové časové značky (sekundy od epochy) nebo objekty `datetime`.

**Streamovací metody:** Vracejí asynchronní generátory - k přijímání aktualizací použijte smyčku `async for`.

---

# 📚 Úplný rejstřík - Všechny specifikace metod

---

## 📄 1. Account Information

* **Přehled:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Kompletní snímek

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Všechny informace o účtu najednou (zůstatek, vlastní kapitál, marže atd.)

### Jednotlivé vlastnosti

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Jedna hodnota typu double (zůstatek, vlastní kapitál, marže, zisk atd.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Jedna celočíselná hodnota (login, páka, limit pokynů atd.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Jedna řetězcová hodnota (jméno, server, měna, společnost)

---

## 📊 2. Symbol Information

* **Přehled:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Správa symbolů

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Počet dostupných symbolů
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Ověření, zda symbol na platformě existuje
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Získání názvu symbolu podle pozice v indexu
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Přidání/odebrání symbolu z Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Ověření, zda jsou data symbolu synchronizována

### Vlastnosti symbolu

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Jedna vlastnost typu double (BID, ASK, POINT atd.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Jedna celočíselná vlastnost (DIGITS, SPREAD atd.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Jedna řetězcová vlastnost (DESCRIPTION, CURRENCY_BASE atd.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Aktuální data ticku (BID, ASK, objem, čas)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Všechny parametry symbolu najednou (DOPORUČENO)

### Obchodní podmínky

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Sazby marže pro symbol a typ pokynu
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Časy kotační session pro den v týdnu
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Časy obchodní session pro den v týdnu

---

## 📦 3. Positions & Orders

* **Přehled:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Aktuální pozice a pokyny

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Počet otevřených pozic (odlehčené)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Úplné detaily všech otevřených pokynů/pozic
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Pouze ID ticketů (lehčí payload)

### Historická data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Historické pokyny/obchody v časovém rozmezí
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Historické uzavřené pozice

### Výpočty

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Hodnoty ticků a velikosti kontraktů pro výpočet P-L

---

## 📈 4. Market Depth (DOM)

* **Přehled:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Kotace Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Odběr hloubky trhu pro symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Získání aktuálních dat order book
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Zrušení odběru hloubky trhu

---

## 🛠 5. Trading Operations

* **Přehled:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Provádění a správa pokynů

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Zadání tržních nebo čekajících pokynů
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Úprava SL/TP nebo parametrů pokynu
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Uzavření pozic (úplné nebo částečné)

### Výpočty před obchodem

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Výpočet marže potřebné pro obchod
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Validace požadavku na obchod před provedením

---

## 📡 6. Streaming Methods

* **Přehled:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Aktualizace cen v reálném čase

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Tick stream v reálném čase pro symboly

### Obchodní události

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Změny pozic/pokynů (otevřeno, uzavřeno, upraveno)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detailní transakční log (kompletní auditní stopa)

### Monitorování pozic

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodické aktualizace zisku/ztráty
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodické seznamy ticketů (odlehčené)

---

## 🎯 Rychlá navigace podle případu použití

| Chci...                               | Použijte tuto metodu                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| Získat kompletní snímek účtu          | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Získat zůstatek účtu                  | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Získat vlastní kapitál účtu           | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Získat páku účtu                      | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Získat měnu účtu                      | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| Získat počet otevřených pozic         | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Získat všechny otevřené pokyny/pozice | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Získat pouze ID ticketů               | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Získat historii pokynů                | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Získat historii uzavřených pozic      | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Získat hodnoty ticků pro výpočet P-L  | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Odebírat kotace Level II              | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Získat data order book                | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Zrušit odběr Level II                 | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| Otevřít tržní pozici BUY              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Otevřít tržní pozici SELL             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Zadat pokyn BUY LIMIT                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Zadat pokyn SELL LIMIT                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Zadat pokyn BUY STOP                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Zadat pokyn SELL STOP                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Upravit SL/TP pozice                  | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Uzavřít pozici                        | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Vypočítat marži před obchodem         | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Validovat obchod před provedením      | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| Streamovat živé ceny                  | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Monitorovat obchodní události         | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Sledovat změny zisku                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Monitorovat změny ticketů             | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detailní transakční log               | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Klíčové koncepty

### Návratové kódy (obchodní operace)

* **10009** = Úspěch / DONE
* **10004** = Requote
* **10006** = Požadavek zamítnut
* **10013** = Neplatný požadavek
* **10014** = Neplatný objem
* **10015** = Neplatná cena
* **10016** = Neplatné stopy
* **10018** = Trh uzavřen
* **10019** = Nedostatek prostředků
* **10031** = Žádné spojení s obchodním serverem

Vždy kontrolujte pole `returned_code` ve výsledcích obchodních operací.

---

## Důležité poznámky

* **Kontrolujte návratové kódy:** Každá obchodní operace vrací stavový kód (10009 = úspěch)
* **Validujte parametry:** Použijte `order_check()` před `order_send()`
* **Ošetřujte výjimky:** Mohou nastat chyby sítě/protokolu
* **Asynchronní kontext:** Všechny metody musí být volány v asynchronním kontextu
* **Úklid streamů:** Řádně rušte streamy pomocí `cancellation_event`
* **Časové značky:** Ne všechny časy jsou v UTC. Pole `*_utc` (např. `time_utc`, `time_msc_utc`) jsou v UTC; `time`/`time_msc` používají časové pásmo serveru brokera a časy obchodních session jsou pro každou session zvlášť. Zkontrolujte typ každého pole.
* **Omezení brokera:** Ne všichni brokeři podporují všechny funkce (DOM, hedging atd.)
* **Automatické opětovné připojení:** Všechny metody mají vestavěnou logiku opětovného připojení

---

"Obchodujte bezpečně, pište čistý kód a ať vaše async streamy vždy plynou hladce."
