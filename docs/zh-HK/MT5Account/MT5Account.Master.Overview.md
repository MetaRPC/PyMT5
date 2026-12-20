# MT5Account - 主要總覽

> 一頁幫你**快速搵路**：咩放喺邊、點樣揀啱 API，同埋跳去本套文件每一份**總覽**同**方法規格**嘅連結。

---

## 🚦 由呢度開始 - 各章節總覽

* **[1. 帳戶資訊 - 總覽](./1.%20Account_Information/Account_Information.Overview.md)**
  帳戶餘額/Equity/保證金/槓桿,完整快照或單一屬性。

* **[2. 品種資訊 - 總覽](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  報價、品種屬性、交易規則、Market Watch 管理。

* **[3. 部位與訂單 - 總覽](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  未平倉部位、掛單、歷史成交、訂單歷史。

* **[4. 市場深度 (DOM) - 總覽](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Level II 報價、委託簿資料、市場深度訂閱。

* **[5. 交易操作 - 總覽](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  落單、部位管理、保證金計算、交易驗證。

* **[6. Streaming 方法 - 總覽](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  即時串流:tick、交易、獲利更新、交易紀錄。

---

## 🧭 點樣揀 API

| 若你要...                       | 前往...                        | 典型方法                                                                     |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| 帳戶快照                          | 帳戶資訊                       | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| 報價與品種屬性                    | 品種資訊                       | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| 目前的部位與訂單                  | 部位與訂單                     | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| 歷史交易                          | 部位與訂單                     | `order_history()`, `positions_history()`                                     |
| 用於 P/L 計算的 tick 值           | 部位與訂單                     | `tick_value_with_size()`                                                     |
| Level II / 委託簿                 | 市場深度 (DOM)                 | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| 交易操作                          | 交易操作                       | `order_send()`, `order_modify()`, `order_close()`                            |
| 交易前計算                        | 交易操作                       | `order_calc_margin()`, `order_check()`                                       |
| 即時更新                          | Streaming 方法                       | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌 用法模式 (Python async/await)

每個方法都係 async 模式，底層用 gRPC：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 用 create() 建立 MT5Account 實例 - 建議
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # 連線至 MT5 終端機
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 呼叫 async 方法 - 使用 account_summary() (建議)
        summary = await account.account_summary()
        print(f"餘額: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # 一定要關閉連線
        await account.channel.close()

asyncio.run(main())
```

---

每個方法都遵循相同的結構:

* **Async/Await:** 請求-回覆方法是 `async` - 用 `await` 呼叫它們。Streaming 方法返回 async 產生器,以 `async for` 取用(而非 `await`)
* **自動重新連線:** 一般 RPC 呼叫用 `execute_with_reconnect` wrapper;Streaming 方法用 `execute_stream_with_reconnect`
* **Protobuf 訊息:** 請求/回覆在底層使用 protobuf 結構
* **返回碼:** 交易操作返回狀態碼 (10009 = 成功)
* **Streaming 方法:** 用 `async for` 取用即時資料串流

**時間戳記:** Unix 時間戳記(自 epoch 起的秒數)或 `datetime` 物件。

**Streaming 方法:** 返回 async 產生器 - 用 `async for` 迴圈接收更新。

---

# 📚 完整索引 - 所有方法規格

---

## 📄 1. 帳戶資訊

* **總覽:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### 完整快照

* [account_summary.md](./1.%20Account_Information/account_summary.md) - 一次攞所有帳戶資訊(餘額、Equity、保證金等)

### 個別屬性

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - 單一 double 值(餘額、Equity、保證金、獲利等)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - 單一 integer 值(登入帳號、槓桿、掛單上限等)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - 單一 string 值(名稱、伺服器、貨幣、公司)

---

## 📊 2. 品種資訊

* **總覽:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### 商品管理

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - 可用品種數量
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - 檢查品種是否存在於平台
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - 依索引位置攞品種名稱
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - 從 Market Watch 新增/移除商品
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - 檢查品種資料是否已同步

### 品種屬性

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - 單一 double 屬性 (BID, ASK, POINT 等)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - 單一 integer 屬性 (DIGITS, SPREAD 等)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - 單一 string 屬性 (DESCRIPTION, CURRENCY_BASE 等)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - 目前的 tick 資料 (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - 一次攞所有品種參數 (建議)

### 交易條件

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - 商品與訂單類型的保證金率
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - 一週中某日的報價工作階段時間
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - 一週中某日的交易工作階段時間

---

## 📦 3. 部位與訂單

* **總覽:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### 目前的部位與訂單

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - 未平倉部位數量(輕量)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - 所有未平倉訂單/部位的完整詳細資料
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - 僅 ticket ID(更輕量的 payload)

### 歷史資料

* [order_history.md](./3.%20Positions_Orders/order_history.md) - 時間範圍內的歷史訂單/成交
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - 歷史已平倉部位

### 計算

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - 用於 P/L 計算的 tick 值與合約大小

---

## 📈 4. 市場深度 (DOM)

* **總覽:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Level II 報價

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - 訂閱商品的市場深度
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - 攞目前的委託簿資料
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - 取消訂閱市場深度

---

## 🛠 5. 交易操作

* **總覽:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### 落單同管理

* [order_send.md](./5.%20Trading_Operations/order_send.md) - 下市價單或掛單
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - 修改 SL/TP 或訂單參數
* [order_close.md](./5.%20Trading_Operations/order_close.md) - 平倉部位(全部或部分)

### 交易前計算

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - 計算交易所需的保證金
* [order_check.md](./5.%20Trading_Operations/order_check.md) - 在執行前驗證交易請求

---

## 📡 6. Streaming 方法

* **總覽:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### 即時價格更新

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - 商品的即時 tick 串流

### 交易事件

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - 部位/訂單變動(開倉、平倉、修改)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - 詳細交易紀錄(完整稽核軌跡)

### 部位監控

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - 定期的獲利/虧損更新
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - 定期的 ticket 清單(輕量)

---

## 🎯 按用途快速導覽

| 我想…                              | 用下面方法                                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **帳戶資訊**                           |                                                                              |
| 攞完整帳戶快照                        | [account_summary](./1.%20Account_Information/account_summary.md)             |
| 攞帳戶餘額                            | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| 攞帳戶 Equity                         | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| 攞帳戶槓桿                            | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| 攞帳戶貨幣                            | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **部位與訂單**                         |                                                                              |
| 攞未平倉部位數量                      | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| 攞所有未平倉訂單/部位                 | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| 僅攞 ticket ID                        | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| 攞訂單歷史                            | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| 攞已平倉部位歷史                      | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| 攞用於 P/L 計算的 tick 值             | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **市場深度**                           |                                                                              |
| 訂閱 Level II 報價                      | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| 攞委託簿資料                          | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| 取消訂閱 Level II                       | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **交易操作**                           |                                                                              |
| 開立市價 BUY 部位                       | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| 開立市價 SELL 部位                      | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| 下 BUY LIMIT 訂單                       | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| 下 SELL LIMIT 訂單                      | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| 下 BUY STOP 訂單                        | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| 下 SELL STOP 訂單                       | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| 修改部位的 SL/TP                        | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| 平倉部位                                | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| 交易前計算保證金                        | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| 執行前驗證交易                          | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **即時訂閱**                           |                                                                              |
| 串流即時價格                            | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| 監控交易事件                            | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| 追蹤獲利變動                            | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| 監控 ticket 變動                        | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| 詳細交易紀錄                            | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 要點

### 返回碼(交易操作)

* **10009** = 成功 / DONE
* **10004** = 重新報價 (Requote)
* **10006** = 請求遭拒
* **10013** = 無效的請求
* **10014** = 無效的交易量
* **10015** = 無效的價格
* **10016** = 無效的 stops
* **10018** = 市場已收盤
* **10019** = 資金唔夠
* **10031** = 同交易伺服器冇連線

記得一定要檢查交易操作結果中的 `returned_code` 欄位。

---

## 重要提醒

* **檢查返回碼:** 每個交易操作都會返回狀態碼 (10009 = 成功)
* **驗證參數:** 在 `order_send()` 之前用 `order_check()`
* **處理例外:** 可能發生網路/協定錯誤
* **Async 情境:** 所有方法都必須在 async 情境中呼叫
* **串流清理:** 用 `cancellation_event` 妥善取消串流
* **時間戳記：** 唔係所有時間都係 UTC。`*_utc` 欄位（例如 `time_utc`、`time_msc_utc`）係 UTC；`time`/`time_msc` 用券商伺服器時區，交易時段就跟返各 session。記得睇清楚每個欄位類型。
* **券商限制:** 唔係所有券商都支援所有功能 (DOM、對沖等)
* **自動重新連線:** 所有方法都內建重新連線邏輯

---

"交易穩陣，code 乾淨，願你嘅 async 串流永遠順暢。"
