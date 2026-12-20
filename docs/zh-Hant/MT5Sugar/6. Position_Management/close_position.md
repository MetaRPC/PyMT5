# 完整關閉部位 (`close_position`)

> **Sugar 方法：** 一次呼叫即可依票號關閉未平倉部位。

**API 資訊：**

* **方法：** `sugar.close_position(ticket: int)`
* **回傳：** 成功關閉則為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要關閉的部位票號 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 部位已關閉 (return_code == 10009) 則為 `True`，否則為 `False` |

---

## 🏛️ 要點

**它的功能：**

- 依票號關閉整個部位
- 自動建立反向市價單 (BUY→SELL, SELL→BUY)
- 回傳布林成功狀態
- 驗證終端機回傳的 return code

**關鍵行為：**

- BUY 部位以 BID 價格的 SELL 關閉
- SELL 部位以 ASK 價格的 BUY 關閉
- 若關閉失敗回傳 False（不丟出例外）
- 成功時部位會從終端機移除

---

## ⚡ 幕後原理

```
MT5Sugar.close_position()
    ↓ 建立 OrderCloseRequest
MT5Service.close_order()
    ↓ 呼叫
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 ticket 建立 OrderCloseRequest
2. Sugar 呼叫 Service.close_order()
3. Service 轉發給 Account.order_close()
4. Account 傳送 gRPC 請求至終端機
5. 終端機建立反向市價單以關閉部位
6. Sugar 檢查 return_code == 10009 (TRADE_RETCODE_DONE)
7. 成功回傳 True，失敗回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## 使用時機

**在以下情況使用 `close_position()`：**

- 需要完整退出部位
- 手動獲利了結或停損
- 緊急關閉部位
- 交易時段結束時的清理

**不要在以下情況使用：**

- 想部分關閉（使用 `close_position_partial()`）
- 想關閉所有部位（使用 `close_all_positions()`）
- 部位已關閉

---

## 🔗 範例

### 範例 1：基本關閉部位

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立部位
    ticket = await sugar.buy_market(volume=0.1)
    print(f"部位已開立: #{ticket}")

    # 關閉部位
    success = await sugar.close_position(ticket)

    if success:
        print(f"部位 #{ticket} 已成功關閉")
    else:
        print(f"關閉部位 #{ticket} 失敗")
```

### 範例 2：關閉並檢查獲利

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立部位
    ticket = await sugar.buy_market(volume=0.1)

    # 監控獲利
    while True:
        profit = await sugar.get_floating_profit()
        print(f"目前獲利: ${profit:.2f}")

        # 若獲利 >= $50 或虧損 >= $20 則關閉
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"部位已在 ${profit:.2f} 關閉")
                break
            else:
                print("關閉失敗，重試中...")

        await asyncio.sleep(5)
```

### 範例 3：關閉多個部位

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立多個部位
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"部位 {i+1}: #{ticket}")

    # 關閉每個部位
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"已關閉 #{ticket}")
        else:
            print(f"失敗 #{ticket}")
```

---

## 常見陷阱

**陷阱 1：未檢查回傳值**
```python
# 不好: 假設關閉一定成功
await sugar.close_position(ticket)
# 若關閉失敗，部位可能仍開著！
```

**解法：** 務必檢查回傳值
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"部位 {ticket} 關閉失敗")
    # 處理失敗（重試、警示等等）
```

**陷阱 2：嘗試關閉已關閉的部位**
```python
# 關閉部位
await sugar.close_position(ticket)

# 錯誤: 嘗試再次關閉
await sugar.close_position(ticket)  # 回傳 False
```

**解法：** 追蹤已關閉的部位
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# 稍後: 關閉前先檢查
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**陷阱 3：忽略市場狀況**
```python
# 週末市場關閉
success = await sugar.close_position(ticket)  # 回傳 False
```

**解法：** 檢查市場開盤時間或妥善處理
```python
success = await sugar.close_position(ticket)

if not success:
    # 可能是市場關閉、連線問題等等
    print("關閉失敗 - 請檢查市場狀態")
```

---

## 專業提示

**提示 1：搭配 try-except 以增強穩健性**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("部位已關閉")
    else:
        print("關閉回傳 False")

except Exception as e:
    print(f"關閉期間發生例外: {e}")
```

**提示 2：結合部位獲利檢查**
```python
# 關閉前取得最終獲利
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"關閉時獲利: ${profit:.2f}")
```

**提示 3：依 magic number 關閉部位**
```python
# 取得所有部位
positions_data = await sugar._service.get_opened_orders()

# 只關閉具有特定 magic 的部位
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"已關閉 magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 另請參閱

- [close_all_positions](close_all_positions.md) - 關閉所有未平倉部位
- [close_position_partial](close_position_partial.md) - 部分關閉部位
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開立 BUY 部位
- [sell_market](../4.%20Simple_Trading/sell_market.md) - 開立 SELL 部位
