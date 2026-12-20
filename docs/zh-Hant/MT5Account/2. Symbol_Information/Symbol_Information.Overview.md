# MT5Account - 商品資訊 - 總覽

> 商品價格、屬性、參數與交易條件。查詢個別屬性或取得完整的商品資料。

## 📁 這裡有什麼

* **[symbols_total](./symbols_total.md)** - 可用商品的**數量**。
* **[symbol_exist](./symbol_exist.md)** - **檢查商品是否存在**於平台。
* **[symbol_name](./symbol_name.md)** - 依索引位置**取得商品名稱**。
* **[symbol_select](./symbol_select.md)** - 從 Market Watch **新增/移除商品**。
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **檢查商品資料**是否已同步。
* **[symbol_info_double](./symbol_info_double.md)** - **單一 double 屬性** (BID, ASK, POINT 等)。
* **[symbol_info_integer](./symbol_info_integer.md)** - **單一 integer 屬性** (DIGITS, SPREAD 等)。
* **[symbol_info_string](./symbol_info_string.md)** - **單一 string 屬性** (DESCRIPTION, CURRENCY_BASE 等)。
* **[symbol_info_tick](./symbol_info_tick.md)** - **目前的 tick 資料** (BID, ASK, volume, time)。
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - 商品與訂單類型的**保證金率**。
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - 一週中某日的**報價工作階段時間**。
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - 一週中某日的**交易工作階段時間**。
* **[symbol_params_many](./symbol_params_many.md)** - **一次取得所有商品參數**(多個屬性時建議使用)。

---

## 📚 逐步教學

想要附帶逐行程式碼解析的詳細說明嗎?請參閱這些指南:

* **[symbols_total - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 白話說明

* **symbols_total** - 有多少商品可用(全部或僅 Market Watch)。
* **symbol_exist** - 檢查商品名稱是否有效。
* **symbol_name** - 依位置編號取得商品名稱。
* **symbol_select** - 在 Market Watch 中顯示/隱藏商品。
* **symbol_is_synchronized** - 確認商品資料為最新。
* **symbol_info_double** - 取得單一數值(價格、spread 等)。
* **symbol_info_integer** - 取得單一 integer 值(digits、spread points 等)。
* **symbol_info_string** - 取得單一文字值(說明、貨幣等)。
* **symbol_info_tick** - 取得目前的價格快照。
* **symbol_info_margin_rate** - 取得保證金需求。
* **symbol_info_session_quote/trade** - 取得交易時間。
* **symbol_params_many** - 以單次呼叫取得所有屬性(最有效率)。

> 經驗法則:需要**所有屬性** - `symbol_params_many()`(建議做法);需要**單一屬性** - `symbol_info_*`;需要**目前價格** - `symbol_info_tick()`。

---

## 快速選擇

| 若你需要                                              | 使用                           | 回傳                       | 主要輸入                             |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| 商品數量                                             | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| 檢查商品是否存在                                      | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| 依位置取得商品名稱                                    | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| 從 Market Watch 新增/移除                             | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| 檢查資料是否已同步                                    | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| 單一 double 值                                       | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| 單一 integer 值                                      | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| 單一 string 值                                       | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| 目前的 tick (BID/ASK/volume)                         | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| 保證金率                                             | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| 報價工作階段時間                                      | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| 交易工作階段時間                                      | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| 所有商品參數(建議做法)                               | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ 交叉參照與注意事項

* **symbol_params_many** - 取得多個屬性時建議使用(單次呼叫取代多次)。
* **BID vs ASK** - BID 是賣出價格,ASK 是買入價格。Spread = ASK - BID。
* **DIGITS** - 商品的小數位數(例如 EURUSD 為 5 = 1.12345)。
* **SPREAD** - 目前的 spread 以 points 計,而非 pips(5 位數時: 1 pip = 10 points)。
* **Market Watch** - 商品必須在 Market Watch 中才能取得價格。
* **同步** - 交易前請檢查 `symbol_is_synchronized()`。
* **工作階段時間** - 以自午夜起的秒數回傳(轉換為 時:分)。
* **Tick 資料** - 即時價格快照請使用 `symbol_info_tick()`。

---

## 🟢 最小程式片段

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得完整的商品參數(建議做法)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"合約大小: {info.trade_contract_size}")
```

```python
# 取得目前的 tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# 取得特定屬性
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# 檢查商品是否存在
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD 存在 ({'custom' if data.is_custom else 'standard'})")
```

```python
# 取得所有 Market Watch 商品
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch 商品: {symbols}")
```

```python
# 將商品加入 Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] 商品已加入 Market Watch")
```

```python
# 以 pips 計算 spread
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# 取得所有商品及其參數
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"商品總數: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# 取得保證金率
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"起始保證金: {rates.initial_margin_rate}")
print(f"維持保證金: {rates.maintenance_margin_rate}")
```

```python
# 檢查交易時間
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"週一交易: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 另請參閱

* **帳戶資訊:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 取得帳戶餘額、Equity、槓桿
* **部位與訂單:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 管理未平倉部位與訂單
* **交易操作:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下單與管理交易
