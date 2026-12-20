# MT5Account - முழுமையான அறிமுகம்

> MT5Account ஆவணங்களில் தேவையான பகுதியைத் தேடவும், பொருத்தமான API-ஐத் தேர்ந்தெடுக்கவும் இந்தப் பக்கத்தைப் பயன்படுத்துங்கள். ஒவ்வொரு பிரிவின் அறிமுகத்துக்கும் செயல்முறை விவரங்களுக்கும் இங்கிருந்து செல்லலாம்.

---

## 🚦 பிரிவுகளின் அறிமுகம்

* **[1. கணக்குத் தகவல்](./1.%20Account_Information/Account_Information.Overview.md)**
  கணக்கு இருப்பு, equity, மார்ஜின், leverage ஆகியவற்றை மொத்தமாகவோ தனித்தனியாகவோ பெறுதல்.

* **[2. Symbol தகவல் - அறிமுகம்](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  விலைகள், வர்த்தகக் குறியீட்டின் பண்புகள், வர்த்தக விதிகள், Market Watch நிர்வாகம்.

* **[3. Positions மற்றும் orders - அறிமுகம்](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  திறந்த வர்த்தக நிலைகள், நிலுவை ஆர்டர்கள், நிறைவேறிய பரிவர்த்தனைகள், ஆர்டர் வரலாறு.

* **[4. சந்தை ஆழம் (DOM) - அறிமுகம்](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II விலைகள், ஆர்டர் பதிவேடு, சந்தை ஆழத் தரவுக்கான சந்தா.

* **[5. வர்த்தகச் செயல்பாடுகள் - அறிமுகம்](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Order செயல்படுத்தல், position நிர்வாகம், margin கணக்கீடுகள், trade validation.

* **[6. Streaming முறைகள் - அறிமுகம்](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  நிகழ்நேர streams: ticks, trades, profit updates, transaction log.

---

## 🧭 API-ஐ எப்படித் தேர்ந்தெடுப்பது

| உங்களுக்குத் தேவை...              | இங்கு செல்லவும்                 | வழக்கமான methods                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| அக்கவுண்டின் தற்போதைய நிலை                 | அக்கவுண்ட் தகவல்           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Quotes மற்றும் symbol properties | Symbol தகவல்            | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| தற்போதைய positions மற்றும் orders | Positions மற்றும் orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| வரலாற்று trades                  | Positions மற்றும் orders            | `order_history()`, `positions_history()`                                     |
| P/L கணக்கிடுவதற்கான tick மதிப்புகள் | Positions மற்றும் orders            | `tick_value_with_size()`                                                     |
| Level II / Order book            | சந்தை ஆழம் (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Trading செயல்பாடுகள்             | வர்த்தகச் செயல்பாடுகள்            | `order_send()`, `order_modify()`, `order_close()`                            |
| Trade-க்கு முந்தைய கணக்கீடுகள்     | வர்த்தகச் செயல்பாடுகள்            | `order_calc_margin()`, `order_check()`                                       |
| நிகழ்நேர updates                 | Streaming முறைகள்             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 பயன்பாட்டு முறை (Python async/await)

ஒவ்வொரு method-உம் அடிப்படையில் gRPC பயன்படுத்தி async முறையில் செயல்படுகிறது:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # create() பயன்படுத்தி MT5Account instance உருவாக்குதல் - பரிந்துரைக்கப்படுகிறது
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # MT5 terminal-உடன் இணைத்தல்
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # account_summary() மூலம் async method-ஐ அழைத்தல் - பரிந்துரைக்கப்படுகிறது
        summary = await account.account_summary()
        print(f"இருப்பு: ${summary.account_balance:.2f}")
        print(f"கணக்கின் நிகர மதிப்பு:  ${summary.account_equity:.2f}")

    finally:
        # Connection-ஐ எப்போதும் மூடுதல்
        await account.channel.close()

asyncio.run(main())
```

---

எல்லா methods-உம் ஒரே அடிப்படை முறையைப் பின்பற்றுகின்றன:

* **Async/Await:** Request-response methods `async` ஆகும்; அவற்றை `await` உடன் அழைக்கவும். Streaming methods async generator-களைத் திருப்பும்; அவற்றை `async for` மூலம் பயன்படுத்தவும் (`await` அல்ல)
* **தானியங்கி reconnect:** வழக்கமான RPC calls `execute_with_reconnect` wrapper-ஐப் பயன்படுத்தும்; streaming methods `execute_stream_with_reconnect`-ஐப் பயன்படுத்தும்
* **Protobuf messages:** Request/Response-கள் உள்ளமைவில் protobuf structures-ஐப் பயன்படுத்துகின்றன
* **Return codes:** Trading operations status code-களைத் தருகின்றன (10009 = வெற்றி)
* **Streaming methods:** நிகழ்நேர data streams-ஐப் பெற `async for` பயன்படுத்தவும்

**நேர மதிப்புகள்:** Unix தொடக்கத்திலிருந்து கடந்த விநாடிகளாகவோ `datetime` பொருள்களாகவோ நேரம் வழங்கப்படும்.

**Streaming methods:** Async generator-களைத் திருப்பும்; updates பெற `async for` loop பயன்படுத்தவும்.

---

# 📚 முழு Index - எல்லா Method விவரங்களும்

---

## 📄 1. அக்கவுண்ட் தகவல்

* **அறிமுகம்:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### முழுமையான Snapshot

* [account_summary.md](./1.%20Account_Information/account_summary.md) - ஒரே முறையில் எல்லா account தகவல்களும் (balance, equity, margin போன்றவை)

### தனித்தனி Properties

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - ஒரு double மதிப்பு (balance, equity, margin, profit போன்றவை)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - ஒரு integer மதிப்பு (login, leverage, limit orders போன்றவை)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - ஒரு string மதிப்பு (name, server, currency, company)

---

## 📊 2. Symbol தகவல்

* **அறிமுகம்:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Symbol நிர்வாகம்

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - கிடைக்கக்கூடிய symbols எண்ணிக்கை
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - platform-இல் symbol உள்ளதா எனச் சரிபார்த்தல்
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - index நிலையின் அடிப்படையில் symbol பெயரைப் பெறுதல்
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Market Watch-இல் symbol-ஐச் சேர்த்தல்/நீக்குதல்
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - symbol தரவு synchronized ஆகியுள்ளதா எனச் சரிபார்த்தல்

### Symbol பண்புகள்

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - ஒரு double property (BID, ASK, POINT போன்றவை)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - ஒரு integer property (DIGITS, SPREAD போன்றவை)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - ஒரு string property (DESCRIPTION, CURRENCY_BASE போன்றவை)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய tick தரவு (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - ஒரே முறையில் எல்லா symbol parameters-உம் (பரிந்துரைக்கப்படுகிறது)

### Trading நிபந்தனைகள்

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - symbol மற்றும் order வகைக்கான margin rates
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - வார நாளுக்கான quote session நேரங்கள்
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - வார நாளுக்கான trade session நேரங்கள்

---

## 📦 3. Positions மற்றும் orders

* **அறிமுகம்:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### தற்போதைய Positions மற்றும் Orders

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - திறந்த positions எண்ணிக்கை (குறைந்த தரவு)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - திறந்த orders/positions அனைத்தின் முழு விவரங்கள்
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Ticket ID-கள் மட்டும் (குறைந்த payload)

### வரலாற்றுத் தரவு

* [order_history.md](./3.%20Positions_Orders/order_history.md) - குறிப்பிட்ட கால வரம்பிலுள்ள வரலாற்று orders/deals
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - மூடப்பட்ட positions-இன் வரலாறு

### கணக்கீடுகள்

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - P/L கணக்கீட்டுக்கான tick மதிப்புகள் மற்றும் contract அளவுகள்

---

## 📈 4. சந்தை ஆழம் (DOM)

* **அறிமுகம்:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II quotes

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - symbol-க்கான சந்தை ஆழம்-இல் subscribe செய்தல்
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - தற்போதைய order book தரவைப் பெறுதல்
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - சந்தை ஆழம்-இலிருந்து unsubscribe செய்தல்

---

## 🛠 5. வர்த்தகச் செயல்பாடுகள்

* **அறிமுகம்:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Order செயல்படுத்தல் மற்றும் நிர்வாகம்

* [order_send.md](./5.%20Trading_Operations/order_send.md) - market அல்லது pending orders-ஐ வைப்பது
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - SL/TP அல்லது order parameters-ஐ மாற்றுதல்
* [order_close.md](./5.%20Trading_Operations/order_close.md) - positions-ஐ மூடுதல் (முழுமையாக அல்லது பகுதியாக)

### Trade-க்கு முந்தைய கணக்கீடுகள்

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - trade-க்குத் தேவையான margin-ஐக் கணக்கிடுதல்
* [order_check.md](./5.%20Trading_Operations/order_check.md) - செயல்படுத்துவதற்கு முன் trade request-ஐச் சரிபார்த்தல்

---

## 📡 6. Streaming முறைகள்

* **அறிமுகம்:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### நிகழ்நேர விலை Updates

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - symbols-க்கான நிகழ்நேர tick stream

### வர்த்தக நிகழ்வுகள்

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - position/order மாற்றங்கள் (திறத்தல், மூடுதல், மாற்றுதல்)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - விரிவான transaction log (முழுமையான audit trail)

### Position கண்காணிப்பு

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - profit/loss-இன் காலமுறை updates
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - காலமுறை ticket பட்டியல்கள் (குறைந்த payload)

---

## 🎯 பயன்பாட்டின் அடிப்படையில் விரைவு வழிசெலுத்தல்

| எனக்குத் தேவை...                     | இந்த method-ஐப் பயன்படுத்தவும்                                                |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| முழுமையான account snapshot பெறுதல்    | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Account balance பெறுதல்               | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Account equity பெறுதல்                | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Account leverage பெறுதல்              | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Account currency பெறுதல்              | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| திறந்த positions எண்ணிக்கையைப் பெறுதல் | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| எல்லா திறந்த orders/positions-ஐப் பெறுதல் | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Ticket ID-களை மட்டும் பெறுதல்         | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Order வரலாற்றைப் பெறுதல்              | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| மூடப்பட்ட positions வரலாற்றைப் பெறுதல் | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| P/L கணக்கீட்டுக்கான tick மதிப்புகளைப் பெறுதல் | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| Level II quotes-இல் subscribe செய்தல் | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Order book தரவைப் பெறுதல்             | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Level II-இலிருந்து unsubscribe செய்தல் | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| Market BUY position திறத்தல்          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Market SELL position திறத்தல்         | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| BUY LIMIT order வைக்குதல்             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| SELL LIMIT order வைக்குதல்            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| BUY STOP order வைக்குதல்              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| SELL STOP order வைக்குதல்             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Position-இன் SL/TP-ஐ மாற்றுதல்        | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Position-ஐ மூடுதல்                   | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Trade-க்கு முன் margin கணக்கிடுதல்     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| செயல்படுத்துவதற்கு முன் trade-ஐச் சரிபார்த்தல் | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **நிகழ்நேர SUBSCRIPTIONS**            |                                                                              |
| நேரடி விலைகளை stream செய்தல்          | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Trade events-ஐக் கண்காணித்தல்         | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Profit மாற்றங்களைக் கண்காணித்தல்      | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Ticket மாற்றங்களைக் கண்காணித்தல்      | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| விரிவான transaction log              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 முக்கிய கருத்துகள்

### திரும்பும் குறியீடுகள் (வர்த்தகச் செயல்பாடுகள்)

* **10009** = வெற்றி / DONE
* **10004** = Requote
* **10006** = Request நிராகரிக்கப்பட்டது
* **10013** = தவறான request
* **10014** = தவறான volume
* **10015** = தவறான விலை
* **10016** = தவறான stops
* **10018** = Market மூடப்பட்டுள்ளது
* **10019** = போதுமான பணம் இல்லை
* **10031** = Trading server-உடன் connection இல்லை

Trading operation முடிவுகளில் உள்ள `returned_code` field-ஐ எப்போதும் சரிபார்க்கவும்.

---

## முக்கியக் குறிப்புகள்

* **Return code-களைச் சரிபார்க்கவும்:** ஒவ்வொரு trading operation-உம் status code-ஐத் திருப்பும் (10009 = வெற்றி)
* **Parameters-ஐச் சரிபார்க்கவும்:** `order_send()`-க்கு முன் `order_check()` பயன்படுத்தவும்
* **Exception-களைக் கையாளவும்:** Network/protocol error-கள் ஏற்படலாம்
* **Async context:** எல்லா methods-உம் async context-க்குள் அழைக்கப்பட வேண்டும்
* **Stream cleanup:** `cancellation_event` பயன்படுத்தி streams-ஐச் சரியாக நிறுத்தவும்
* **Timestamps:** `*_utc` புலங்கள் (எ.கா., `time_utc`, `time_msc_utc`) UTC நேரத்தைக் குறிக்கும். `time`, `time_msc` ஆகியவை தரகரின் சேவையக நேர மண்டலத்தைப் பயன்படுத்தும். வர்த்தக அமர்வு நேரங்கள் அந்தந்த அமர்வைப் பொறுத்தவை. ஒவ்வொரு புலத்தின் வகையையும் சரிபாருங்கள்.
* **Broker வரம்புகள்:** எல்லா broker-களும் எல்லா அம்சங்களையும் (DOM, hedging போன்றவை) ஆதரிப்பதில்லை
* **தானியங்கி reconnect:** எல்லா methods-இலும் உள்ளமைக்கப்பட்ட reconnect logic உள்ளது

---

"பாதுகாப்பாக trade செய்யுங்கள், சுத்தமாக code எழுதுங்கள்; உங்கள் async streams எப்போதும் சீராக ஓடட்டும்."
