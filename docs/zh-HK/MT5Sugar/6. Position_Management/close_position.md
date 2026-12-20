# 完整平倉 (`close_position`)

> **Sugar 方法：** 一次呼叫就可以按 ticket 平晒未平倉。

**API 資訊：**

* **方法：** `sugar.close_position(ticket: int)`
* **回傳：** 成功平倉就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要平倉嘅倉 ticket |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 倉已平倉 (return_code == 10009) 就係 `True`，否則就係 `False` |

---

## 🏛️ 重點

**佢做啲咩：**

- 按 ticket 平晒成個倉
- 自動建立反向市價單 (BUY→SELL, SELL→BUY)
- 回傳布林成功狀態
- 驗證終端機回傳嘅 return code

**重點行為：**

- BUY 部位以 BID 價格的 SELL 平倉
- SELL 部位以 ASK 價格的 BUY 平倉
- 如果平倉失敗就回傳 False（唔會拋出例外）
- 成功嗰陣部位會由終端機移除

---

## ⚡ 背後原理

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

1. Sugar 用 ticket 建立 OrderCloseRequest
2. Sugar 呼叫 Service.close_order()
3. Service 轉發畀 Account.order_close()
4. Account 傳送 gRPC 請求至終端機
5. 終端機建立反向市價單以平倉
6. Sugar 檢查 return_code == 10009 (TRADE_RETCODE_DONE)
7. 成功就回傳 True，失敗就回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## 幾時用

**以下情況適合用 `close_position()`：**

- 需要完整退出部位
- 手動止盈或止蝕
- 緊急平倉
- 交易時段結束時嘅收尾

**以下情況唔好用：**

- 想部分平倉（用 `close_position_partial()`）
- 想平晒部位（用 `close_all_positions()`）
- 倉已平倉

---

## 🔗 例子

### 例子 1：基本平倉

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

    # 開倉
    ticket = await sugar.buy_market(volume=0.1)
    print(f"倉已開: #{ticket}")

    # 平倉
    success = await sugar.close_position(ticket)

    if success:
        print(f"倉位 #{ticket} 已成功平倉")
    else:
        print(f"平倉 #{ticket} 失敗")
```

### 例子 2：平倉並檢查獲利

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

    # 開倉
    ticket = await sugar.buy_market(volume=0.1)

    # 監控獲利
    while True:
        profit = await sugar.get_floating_profit()
        print(f"而家浮動盈利: ${profit:.2f}")

        # 如果盈利 >= $50 或虧損 >= $20 則平倉
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"倉已在 ${profit:.2f} 平倉")
                break
            else:
                print("平倉失敗，重試中...")

        await asyncio.sleep(5)
```

### 例子 3：平倉多個倉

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

    # 開倉多個倉
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"倉位 {i+1}: #{ticket}")

    # 逐個平部位
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"已平倉 #{ticket}")
        else:
            print(f"失敗 #{ticket}")
```

---

## 常見陷阱

**陷阱 1：未檢查回傳值**
```python
# 唔好： 以為平倉一定成功
await sugar.close_position(ticket)
# 如果平倉失敗，倉可能仲開住！
```

**點搞：** 一定要檢查回傳值
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"倉位 {ticket} 平倉失敗")
    # 處理失敗（重試、警示等等）
```

**陷阱 2：嘗試平倉已平倉的部位**
```python
# 平倉
await sugar.close_position(ticket)

# 錯： 嘗試再次平倉
await sugar.close_position(ticket)  # 回傳 False
```

**點搞：** 跟蹤已平倉的部位
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# 遲啲: 平倉之前先檢查
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**陷阱 3：忽略市場狀況**
```python
# 週末市場休市
success = await sugar.close_position(ticket)  # 回傳 False
```

**點搞：** 檢查市場開市時間或妥當處理
```python
success = await sugar.close_position(ticket)

if not success:
    # 可能是市場休市、連線問題等等
    print("平倉失敗 - 檢查市場狀態")
```

---

## 實戰貼士

**貼士 1：配搭 try-except 加強穩陣度**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("倉已平倉")
    else:
        print("平倉回傳 False")

except Exception as e:
    print(f"平倉期間發生例外: {e}")
```

**貼士 2：結合倉浮動盈虧檢查**
```python
# 平倉之前攞最終獲利
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"平倉嗰刻獲利: ${profit:.2f}")
```

**貼士 3：按 magic number 平倉**
```python
# 攞所有倉
positions_data = await sugar._service.get_opened_orders()

# 淨係平具有指定 magic 的部位
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"已平倉 magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 可以睇埋

- [close_all_positions](close_all_positions.md) - 平晒未平倉
- [close_position_partial](close_position_partial.md) - 部分平倉
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開倉 BUY 部位
- [sell_market](../4.%20Simple_Trading/sell_market.md) - 開倉 SELL 部位
