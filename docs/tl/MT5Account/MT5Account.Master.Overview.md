# MT5Account - Pangunahing buod

> Isang pahina para **mabilis kang makahanap**: ano ang nasaan, paano pumili ng tamang API, at mga link papunta sa bawat **overview** at **spec ng method** sa set ng dokumentasyong ito.

---

## 🚦 Magsimula rito — Mga overview ng seksyon

* **[1. Account Information - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  Balance, equity, margin, leverage ng account — buong snapshot o iisang property.

* **[2. Symbol Information - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Quote, property ng symbol, mga panuntunan sa trading, pamamahala ng Market Watch.

* **[3. Positions & Orders - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Bukas na posisyon, pending order, makasaysayang deal, order history.

* **[4. Market Depth (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II quote, order book, subscription sa market depth.

* **[5. Trading Operations - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Pag-execute ng order, pamamahala ng posisyon, margin calculation, trade validation.

* **[6. Streaming Methods - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Real-time stream: tick, trade, profit update, transaction log.

---

## 🧭 Paano pumili ng API

| Kung kailangan mo ng...           | Pumunta sa...                 | Karaniwang mga method                                                        |
| --------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Snapshot ng account               | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Quote at property ng symbol       | Symbol Information            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Kasalukuyang posisyon at order    | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Makasaysayang trade               | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Tick value para sa P/L            | Positions & Orders            | `tick_value_with_size()`                                                     |
| Level II / Order book             | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Trading operations                | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Pre-trade calculation             | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Real-time update                  | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Pattern ng paggamit (Python async/await)

Bawat method ay sumusunod sa async pattern na may gRPC sa ilalim:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Gumawa ng MT5Account gamit ang create() — INIREREKOMENDA
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Kumonekta sa MT5 terminal
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Tumawag sa async method — account_summary() (INIREREKOMENDA)
        summary = await account.account_summary()
        print(f"Balance: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Palaging isara ang koneksyon
        await account.channel.close()

asyncio.run(main())
```

---

Ganito rin ang hugis ng bawat method:

* **Async/Await:** Ang request-response na method ay `async` — tawagin gamit ang `await`. Ang streaming method ay nagbabalik ng async generator at kinokonsumo gamit ang `async for` (hindi `await`)
* **Awtomatikong reconnection:** Ang regular na RPC call ay gumagamit ng `execute_with_reconnect` wrapper; ang streaming ay `execute_stream_with_reconnect`
* **Protobuf message:** Ang Request/Response ay protobuf structure sa ilalim
* **Return code:** Ang trading operation ay nagbabalik ng status code (10009 = tagumpay)
* **Streaming method:** Gamitin ang `async for` para sa real-time data stream

**Timestamp:** Unix timestamp (segundo mula epoch) o `datetime` object.

**Streaming method:** Nagbabalik ng async generator — gumamit ng `async for` loop para tumanggap ng update.

---

# 📚 Kumpletong index — Lahat ng spec ng method

---

## 📄 1. Account Information

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Kumpletong snapshot

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Lahat ng info ng account sa isang tawag (balance, equity, margin, atbp.)

### Indibidwal na property

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Isang double value (balance, equity, margin, profit, atbp.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Isang integer value (login, leverage, limit order, atbp.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Isang string value (name, server, currency, company)

---

## 📊 2. Symbol Information

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Pamamahala ng symbol

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Bilang ng available na symbol
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Suriin kung may symbol sa platform
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Kunin ang pangalan ng symbol ayon sa index
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Magdagdag/tanggal ng symbol sa Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Suriin kung naka-sync ang data ng symbol

### Property ng symbol

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Isang double property (BID, ASK, POINT, atbp.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Isang integer property (DIGITS, SPREAD, atbp.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Isang string property (DESCRIPTION, CURRENCY_BASE, atbp.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Kasalukuyang tick data (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Lahat ng parameter ng symbol sa isang tawag (INIREREKOMENDA)

### Kondisyon sa trading

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Margin rate para sa symbol at uri ng order
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Oras ng quote session ayon sa araw ng linggo
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Oras ng trade session ayon sa araw ng linggo

---

## 📦 3. Positions & Orders

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Kasalukuyang posisyon at order

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Bilang ng bukas na posisyon (magaan)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Buong detalye ng lahat ng bukas na order/posisyon
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Ticket ID lang (mas maliit ang payload)

### Makasaysayang data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Makasaysayang order/deal sa loob ng saklaw ng oras
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Makasaysayang saradong posisyon

### Calculation

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Tick value at contract size para sa P/L

---

## 📈 4. Market Depth (DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II quote

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Mag-subscribe sa Market Depth para sa symbol
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Kunin ang kasalukuyang order book
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Mag-unsubscribe sa Market Depth

---

## 🛠 5. Trading Operations

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Pag-execute at pamamahala ng order

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Maglagay ng market o pending order
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Baguhin ang SL/TP o parameter ng order
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Isara ang posisyon (buo o bahagi)

### Pre-trade calculation

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Kalkulahin ang margin na kailangan sa trade
* [order_check.md](./5.%20Trading_Operations/order_check.md) - I-validate ang trade request bago i-execute

---

## 📡 6. Streaming Methods

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Real-time na update ng presyo

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Real-time tick stream para sa symbol

### Mga trading event

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Pagbabago sa posisyon/order (binuksan, isinara, binago)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Detalyadong transaction log (buong audit trail)

### Pagsubaybay sa posisyon

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Periodic na profit/loss update
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Periodic na listahan ng ticket (magaan)

---

## 🎯 Mabilis na pag-navigate ayon sa use case

| Gusto kong...                              | Gamitin ang method na ito                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------ |
| **ACCOUNT INFORMATION**                    |                                                                                |
| Kunin ang buong snapshot ng account        | [account_summary](./1.%20Account_Information/account_summary.md)               |
| Kunin ang balance ng account               | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Kunin ang equity ng account                | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Kunin ang leverage ng account              | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Kunin ang currency ng account              | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                     |                                                                                |
| Bilang ng bukas na posisyon                | [positions_total](./3.%20Positions_Orders/positions_total.md)                  |
| Lahat ng bukas na order/posisyon           | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                      |
| Ticket ID lang                             | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)      |
| Order history                              | [order_history](./3.%20Positions_Orders/order_history.md)                      |
| History ng saradong posisyon               | [positions_history](./3.%20Positions_Orders/positions_history.md)              |
| Tick value para sa P/L                     | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)        |
| **MARKET DEPTH**                           |                                                                                |
| Mag-subscribe sa Level II quote            | [market_book_add](./4.%20Market_Depth/market_book_add.md)                      |
| Kunin ang order book                       | [market_book_get](./4.%20Market_Depth/market_book_get.md)                      |
| Mag-unsubscribe sa Level II                | [market_book_release](./4.%20Market_Depth/market_book_release.md)              |
| **TRADING OPERATIONS**                     |                                                                                |
| Magbukas ng market BUY position            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Magbukas ng market SELL position           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Maglagay ng BUY LIMIT order                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Maglagay ng SELL LIMIT order               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Maglagay ng BUY STOP order                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Maglagay ng SELL STOP order                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Baguhin ang SL/TP ng posisyon              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Isara ang posisyon                         | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Kalkulahin ang margin bago mag-trade       | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)            |
| I-validate ang trade bago i-execute        | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**                |                                                                                |
| I-stream ang live price                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                   |
| Subaybayan ang trade event                 | [on_trade](./6.%20Streaming_Methods/on_trade.md)                               |
| Subaybayan ang pagbabago ng profit         | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Subaybayan ang pagbabago ng ticket         | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Detalyadong transaction log                | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Pangunahing konsepto

### Return code (trading operation)

* **10009** = Tagumpay / DONE
* **10004** = Requote
* **10006** = Tinanggihan ang request
* **10013** = Hindi wastong request
* **10014** = Hindi wastong volume
* **10015** = Hindi wastong presyo
* **10016** = Hindi wastong stops
* **10018** = Sarado ang market
* **10019** = Kulang ang pera
* **10031** = Walang koneksyon sa trade server

Palaging suriin ang field na `returned_code` sa resulta ng trading operation.

---

## Mahalagang paalala

* **Suriin ang return code:** Bawat trading operation ay nagbabalik ng status code (10009 = tagumpay)
* **I-validate ang parameter:** Gamitin ang `order_check()` bago ang `order_send()`
* **Hawakan ang exception:** Puwedeng magkaroon ng network/protocol error
* **Async context:** Lahat ng method ay dapat tawagin sa loob ng async context
* **Paglilinis ng stream:** Kanselahin nang tama ang stream gamit ang `cancellation_event`
* **Timestamp:** Hindi lahat ng oras ay UTC. Ang mga field na `*_utc` (hal. `time_utc`, `time_msc_utc`) ay UTC; ang `time`/`time_msc` ay gumagamit ng time zone ng broker server, at ang oras ng trading session ay per session. Suriin ang tipo ng bawat field.
* **Limitasyon ng broker:** Hindi lahat ng broker ay may lahat ng feature (DOM, hedging, atbp.)
* **Awtomatikong reconnection:** Lahat ng method ay may built-in na reconnection logic

---

"Mag-trade nang ligtas, mag-code nang malinis, at sana laging tuloy-tuloy ang async stream mo."