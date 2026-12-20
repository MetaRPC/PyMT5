# MT5Account - मुख्य परिचय

> इस पेज से जल्दी पता करें कि कौन-सी जानकारी कहाँ मिलेगी, सही API कैसे चुनें और हर **overview** और **method spec** तक सीधे कैसे पहुँचें।

---

## 🚦 यहाँ से शुरुआत करें — सेक्शन का परिचय

* **[1. खाता जानकारी — अवलोकन](./1.%20Account_Information/Account_Information.Overview.md)**
  खाते का balance, equity, margin और leverage; पूरी जानकारी एक साथ या अलग-अलग properties।

* **[2. सिम्बल की जानकारी — अवलोकन](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Quotes, सिम्बल की properties, trading के नियम और Market Watch का प्रबंधन।

* **[3. पोज़िशन और ऑर्डर — अवलोकन](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  खुली positions, pending orders, पुराने deals और order history।

* **[4. Market Depth (DOM) — अवलोकन](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II quotes, order book data और market depth subscription की जानकारी।

* **[5. ट्रेडिंग ऑपरेशन — अवलोकन](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Orders भेजना, positions manage करना, margin की गणना और trade की जाँच।

* **[6. Streaming methods — अवलोकन](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Real-time streams: ticks, trades, profit updates और transaction log।

---

## 🧭 सही API कैसे चुनें

| आपको यह चाहिए...                 | यहाँ जाएँ...                  | आम तौर पर इस्तेमाल होने वाले methods                                        |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| खाते की पूरी जानकारी            | खाता जानकारी                  | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Quotes और सिम्बल की properties | सिम्बल की जानकारी             | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| मौजूदा positions और orders     | पोज़िशन और ऑर्डर               | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| पुराने trades                  | पोज़िशन और ऑर्डर               | `order_history()`, `positions_history()`                                     |
| P/L की गणना के लिए tick values | पोज़िशन और ऑर्डर               | `tick_value_with_size()`                                                     |
| Level II / order book          | Market Depth (DOM)             | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| ट्रेडिंग ऑपरेशन                | ट्रेडिंग ऑपरेशन                 | `order_send()`, `order_modify()`, `order_close()`                            |
| Trade से पहले की गणनाएँ        | ट्रेडिंग ऑपरेशन                 | `order_calc_margin()`, `order_check()`                                       |
| रियल-टाइम updates              | Streaming methods              | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 Python में async/await का इस्तेमाल

हर method asynchronous pattern का पालन करता है और अंदरूनी तौर पर gRPC का उपयोग करता है:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create() से MT5Account instance बनाएँ — RECOMMENDED
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 terminal से कनेक्ट करें
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # account_summary() से async method call करें — RECOMMENDED
        summary = await account.account_summary()
        print(f"शेष राशि: ${summary.account_balance:.2f}")
        print(f"इक्विटी:  ${summary.account_equity:.2f}")

    finally:
        # Connection को हमेशा बंद करें
        await account.channel.close()

asyncio.run(main())
```

---

सभी methods इस्तेमाल करने का तरीका एक जैसा है:

* **Async/Await:** Request-response methods `async` होते हैं और उन्हें `await` के साथ call किया जाता है। Streaming methods async generators लौटाते हैं; उनसे data लेने के लिए `await` नहीं, `async for` इस्तेमाल करें।
* **Automatic reconnection:** सामान्य RPC calls में `execute_with_reconnect` wrapper और streaming methods में `execute_stream_with_reconnect` इस्तेमाल होता है।
* **Protobuf messages:** अंदरूनी तौर पर Request और Response, protobuf structures का इस्तेमाल करते हैं।
* **Return codes:** Trading operations status codes लौटाते हैं (10009 = सफल)।
* **Streaming methods:** Real-time data streams से data लेने के लिए `async for` इस्तेमाल करें।

**Timestamps:** Unix timestamp (epoch से बीते सेकंड) या `datetime` object इस्तेमाल होता है।

**Streaming methods:** ये async generators लौटाते हैं। Updates पाने के लिए `async for` loop इस्तेमाल करें।

---

# 📚 पूरी सूची — सभी method specs

---

## 📄 1. खाते की जानकारी

* **परिचय:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### खाते की पूरी जानकारी

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Account की सारी जानकारी एक साथ (balance, equity, margin आदि)

### अलग-अलग properties

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - एक double value, जैसे balance, equity, margin या profit
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - एक integer value, जैसे login, leverage या limit orders की संख्या
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - एक string value, जैसे नाम, server, currency या company

---

## 📊 2. सिम्बल की जानकारी

* **परिचय:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### सिम्बल का प्रबंधन

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - उपलब्ध सिम्बल की संख्या
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - जाँचें कि सिम्बल platform पर मौजूद है या नहीं
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Index के आधार पर सिम्बल का नाम पाएँ
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch में सिम्बल जोड़ें या हटाएँ
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - जाँचें कि सिम्बल का data synchronized है या नहीं

### सिम्बल की properties

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - एक double property, जैसे BID, ASK या POINT
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - एक integer property, जैसे DIGITS या SPREAD
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - एक string property, जैसे DESCRIPTION या CURRENCY_BASE
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा tick data (BID, ASK, volume और time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - सभी सिम्बल parameters एक साथ (RECOMMENDED)

### ट्रेडिंग की शर्तें

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - सिम्बल और order type के अनुसार margin rates
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - सप्ताह के हर दिन के quote session का समय
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - सप्ताह के हर दिन के trade session का समय

---

## 📦 3. Positions और orders

* **परिचय:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### खुली positions और orders

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - खुली positions की संख्या (कम data)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - सभी खुली orders और positions की पूरी जानकारी
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - केवल Ticket IDs (कम data)

### पुराना data

* [order_history.md](./3.%20Positions_Orders/order_history.md) - दी गई समयावधि के orders और deals का history
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - बंद positions का history

### गणनाएँ

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L की गणना के लिए tick values और contract sizes

---

## 📈 4. Market Depth (DOM)

* **परिचय:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II quotes

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - सिम्बल के Market Depth को subscribe करें
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - मौजूदा order book data पाएँ
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Market Depth से unsubscribe करें

---

## 🛠 5. ट्रेडिंग ऑपरेशन

* **परिचय:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Orders भेजना और manage करना

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Market या pending orders भेजें
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP या order parameters बदलें
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Positions को पूरा या आंशिक रूप से बंद करें

### Trade से पहले की गणनाएँ

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Trade के लिए ज़रूरी margin की गणना करें
* [order_check.md](./5.%20Trading_Operations/order_check.md) - भेजने से पहले trade request की जाँच करें

---

## 📡 6. Streaming methods

* **परिचय:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Real-time कीमतों के updates

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - सिम्बल के real-time tick की stream

### ट्रेडिंग घटनाएँ

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Position या order में बदलाव (खुलना, बंद होना या संशोधित होना)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Transactions का विस्तृत log (पूरा audit trail)

### Position की निगरानी

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Profit/loss के नियमित updates
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Tickets की नियमित सूची (कम data)

---

## 🎯 काम के हिसाब से जल्दी खोजें

| मुझे यह करना है...                          | यह method इस्तेमाल करें                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **खाते की जानकारी**                    |                                                                              |
| खाते की पूरी जानकारी लें         | [account_summary](./1.%20Account_Information/account_summary.md)             |
| खाते का balance देखें                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| खाते की equity देखें                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| खाते का leverage देखें                  | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| खाते की currency देखें                  | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS और ORDERS**                |                                                                              |
| खुली positions की संख्या देखें           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| सभी खुली orders और positions देखें         | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| केवल ticket IDs देखें                   | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Order history देखें                     | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| बंद positions का history देखें          | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L की गणना के लिए tick values देखें   | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                       |                                                                              |
| Level II quotes को subscribe करें          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Order book data देखें                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II subscription बंद करें             | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **ट्रेडिंग ऑपरेशन**                    |                                                                              |
| Market BUY position खोलें              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Market SELL position खोलें             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT order भेजें                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT order भेजें                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP order भेजें                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP order भेजें                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Position का SL/TP बदलें              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Position बंद करें                      | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Trade से पहले margin की गणना करें         | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| भेजने से पहले trade की जाँच करें       | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **रियल-टाइम subscriptions**             |                                                                              |
| Live prices की stream लें                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Trade events पर नज़र रखें                  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Profit में बदलाव track करें                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticket में बदलाव देखें                | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Transactions का विस्तृत log देखें              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 मुख्य बातें

### Return codes (Trading operations)

* **10009** = सफल / DONE
* **10004** = Requote
* **10006** = Request अस्वीकार हुई
* **10013** = अमान्य request
* **10014** = अमान्य volume
* **10015** = अमान्य price
* **10016** = अमान्य stops
* **10018** = Market बंद है
* **10019** = पर्याप्त पैसे नहीं हैं
* **10031** = Trade server से connection नहीं है

हर trading operation के नतीजे में `returned_code` field ज़रूर जाँचें।

---

## ध्यान रखने योग्य बातें

* **Return codes जाँचें:** हर trading operation status code लौटाता है (10009 = सफल)।
* **Parameters की जाँच करें:** `order_send()` से पहले `order_check()` इस्तेमाल करें।
* **Exceptions संभालें:** Network या protocol errors आ सकते हैं।
* **Async context:** सभी methods को async context में call करना ज़रूरी है।
* **Stream cleanup:** `cancellation_event` से streams को सही तरीके से cancel करें।
* **Timestamps:** सभी समय UTC नहीं होते। `*_utc` fields (जैसे `time_utc`, `time_msc_utc`) UTC में होते हैं; `time`/`time_msc` broker server के time zone के अनुसार होते हैं, जबकि trading session के समय हर session के लिए अलग हो सकते हैं। हर field का type जाँचें।
* **Broker की सीमाएँ:** हर broker सभी features (DOM, hedging आदि) support नहीं करता।
* **Automatic reconnection:** सभी methods में reconnection logic पहले से मौजूद है।

---

"सुरक्षित trading करें, code साफ रखें और आपकी async streams हमेशा सुचारु रूप से चलती रहें।"
