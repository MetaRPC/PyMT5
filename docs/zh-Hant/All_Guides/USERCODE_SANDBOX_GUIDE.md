# User Code 沙箱指南

## 這是什麼？

這是**你的沙箱**，用於以 Python 撰寫自訂的 MT5 交易程式碼。連線設定已經完成——你只需要加入你的交易邏輯！

## 🏁 快速開始

1. **main.py 中的 case 已啟用**
   - 開啟 `examples/main.py`
   - user code 沙箱的 case 「17」已可使用

2. **開啟 `examples/5_usercode/17_usercode.py`**
   - 撰寫你的程式碼，或取消註解範例

3. **執行：**
   ```bash
   cd examples
   python main.py usercode
   ```

就這樣！你的程式碼會在完整的 MT5 連線下執行。

## 如何使用

### 選項 1：取消註解範例

此檔案包含 5 個現成可用的範例：

```python
# 範例 1：取得帳戶餘額（Sugar - 最簡單）
# balance = await sugar.get_balance()
# print(f"餘額: {balance:.2f}")
```

只要移除 `#` 即可啟用！

### 選項 2：撰寫你自己的程式碼

在標記之間加入你的邏輯：

```python
# =================================================================
# 你的程式碼寫在這裡
# =================================================================

# 你的交易策略寫在這裡...

# TODO：在這裡撰寫你的交易邏輯
```

## 可用的指令

用以下方式執行你的程式碼：

```bash
# 從 examples 目錄
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## 已經設定好的項目

+ **連線** - MT5 終端機已透過 gRPC 連線

+ **設定** - 從 `examples/0_common/settings.json` 載入

+ **account** - 底層 gRPC 用戶端（MT5Account）

+ **service** - 中層包裝器（MT5Service）

+ **sugar** - 高層 Sugar API（MT5Sugar）

+ **async/await** - 所有方法都是非同步的

## 🧩 我可以混用 API 層級嗎？

**可以！** 你可以在同一個檔案中使用全部三個層級：

```python
# 底層（直接的 gRPC protobuf）
summary = await account.account_summary()
balance_pb = summary.account_balance

# 中層（MT5Service）
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# 高層（MT5Sugar）
balance_sugar = await sugar.get_balance()
```

三個變數同時都可用：

- `account` - 用於完全控制（gRPC protobuf）
- `service` - 用於便利方法（Service 層）
- `sugar` - 用於最簡單的用法（Sugar API）

## 快速參考

### 取得帳戶資訊

```python
# Sugar API（最簡單）
balance = await sugar.get_balance()
print(f"餘額: {balance:.2f}")

# Service API（更多細節）
account_info = await service.get_account_summary()
print(f"餘額: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API（完全控制）
summary = await account.account_summary()
print(f"餘額: {summary.account_balance:.2f}")
```

### 取得目前價格

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### 開啟市價單

```python
# Sugar API（最簡單）
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"訂單已開啟: #{ticket}")
except Exception as e:
    print(f"訂單失敗: {e}")

# 以 pips 設定 SL/TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# 依風險計算部位大小（2%，搭配 50 pip SL）
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### 下達掛單

```python
# 以絕對價格與以 pips 設定的 SL/TP 下 Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# 以絕對價格下 Buy Stop
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# 以絕對價格與 SL/TP 下 Sell Limit
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### 取得開倉部位

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"開倉部位: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"獲利: {pos.profit:.2f}")

# 具篩選條件的 Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### 平倉

```python
# 平倉特定部位
await sugar.close_position(ticket)

# 平倉某商品的所有部位
await sugar.close_all_positions("EURUSD")

# 平倉所有部位（所有商品）
await sugar.close_all_positions()
```

### 修改部位

```python
# 修改 SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# 只修改 Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# 只修改 Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### 計算部位大小

```python
# 依風險計算部位大小
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"2% 風險、20 pip SL 的 Volume: {volume:.2f} lot")

# 接著使用計算出的 volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## 回傳碼（RetCodes）

**交易操作後請務必檢查 returned_code！**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# 建構 request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # 市價單（價格會由經紀商填入）
    # ... 其他欄位
)

result = await service.place_order(request)

# 檢查 RetCode
if result.returned_code == 10009:  # 市價單成功
    print(f"[OK] 訂單已開啟: #{result.order}")
elif result.returned_code == 10008:  # 掛單成功
    print(f"[OK] 掛單已下達: #{result.order}")
else:
    print(f"[X] 訂單失敗: {result.comment}（code {result.returned_code}）")
```

**常見 RetCode：**

- `10009` - 市價單執行成功
- `10008` - 掛單下達成功
- `10019` - 資金不足（保證金不足）
- `10016` - 無效停損/停利（SL/TP 太接近價格）
- `10018` - 市場已收盤

完整清單：[RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ error 處理

PyMT5 使用 Python 例外來進行 error 處理：

### 1. 連線/網路 error

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"連線或網路 error: {e}")
    return
```

### 2. 交易操作 error（RetCode）

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"交易遭拒: {result.comment}")
```

**兩者都要檢查！**

### 建議模式：

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] 成功: 訂單 #{result.order}")
    else:
        print(f"[X] 失敗: {result.comment}（code: {result.returned_code}）")

except Exception as e:
    print(f"[X] error: {e}")
```

## 📝 文件

- [MT5Account 主總覽](../MT5Account/MT5Account.Master.Overview.md) - 完整的 API 參考（43 個方法）
- [MT5Service 總覽](../MT5Service/MT5Service.Overview.md) - 中層包裝器（37 個方法）
- [MT5Sugar 主總覽](../MT5Sugar/MT5Sugar.Master.Overview.md) - 高層 Sugar API（62 個方法 + 7 個屬性）
- [ENUMS 使用參考](ENUMS_USAGE_REFERENCE.md) - 所有 ENUMs 一次看齊

## 🔑 設定

設定由 `load_settings()` 從 `examples/0_common/settings.json` 讀取——那是範例唯一使用的設定（沒有 `.env` 層）。

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

必填：`user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。`api_key` 為選填——它會退回使用 `MRPC_API_KEY` 環境變數，再退回 `"TRIAL"`。

載入器請見 [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)。

## 提示

1. **從簡單開始** - 一次只取消註解一個範例

2. **使用 Sugar API** - 像 `buy_market_with_pips()` 與 
`calculate_position_size()` 這類方法比底層更容易

3. **檢查 returned_code** - 永遠驗證交易操作（10009 = 成功）

4. **在 demo 上測試** - 請先確認你使用的是 demo 帳戶！

5. **閱讀文件** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) 說明了所有 error 代碼

6. **使用 async/await** - 所有方法都是非同步的

7. **型別提示** - 善用 IDE 自動完成以獲得更好的開發體驗

8. **查看範例** - 參見 `examples/` 資料夾中 15+ 個可運作的範例

## 常見錯誤

[X] **忘記使用 await**
```python
balance = sugar.get_balance()  # 別忘了 await！
```

[+] **永遠使用 await**
```python
balance = await sugar.get_balance()
```

[X] **沒有檢查例外**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # 沒有 try/except！
```

[+] **永遠處理例外**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"訂單已開啟: #{ticket}")
except Exception as e:
    print(f"error: {e}")
```

[X] **沒有檢查 returned_code**
```python
result = await service.place_order(request)
# 假設它成功了！
```

[+] **交易操作要檢查 returned_code**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"交易失敗: {result.comment}")
    return
```

## 取得協助

- **Protobuf 型別**：所有 protobuf 定義請查看 `package/MetaRpcMT5/` 資料夾
- **error 代碼**：參見 [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **範例**：可運作的程式碼請查看 `examples/` 資料夾
- **API 文件**：完整參考請見 docs 資料夾

## 範例：完整的交易策略

以下是一個示範妥善 error 處理的完整範例：

```python
async def run_user_code():
    """你的沙箱函式——在這裡撰寫你的程式碼！"""

    try:
        # 載入設定
        config = load_settings()
    except Exception as e:
        print(f"設定 error: {e}")
        return

    try:
        # 連線到 MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"連線 error: {e}")
        return

    # 建立 service 與 sugar 包裝器
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # 取得帳戶資訊
    try:
        balance = await sugar.get_balance()
        print(f"餘額: {balance:.2f}")
    except Exception as e:
        print(f"餘額 error: {e}")
        return

    # 依風險計算部位大小（1%，搭配 50 pip SL）
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"部位大小 error: {e}")
        return

    # 以計算出的 volume 開啟部位
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] 部位已開啟: #{ticket}，{volume:.2f} lot")
    except Exception as e:
        print(f"訂單 error: {e}")
        return

    print("策略執行完成！")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**交易愉快！**
