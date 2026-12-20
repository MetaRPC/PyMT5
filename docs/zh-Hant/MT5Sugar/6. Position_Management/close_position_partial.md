# 部分關閉部位 (`close_position_partial`)

> **Sugar 方法：** 依指定的手數關閉部位的一部分。

**API 資訊：**

* **方法：** `sugar.close_position_partial(ticket, volume)`
* **回傳：** 部分關閉成功則為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 部位票號 |
| `volume` | `float` | 是 | - | 要關閉的手數（必須小於部位手數） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 部分關閉成功 (return_code == 10009) 則為 `True`，否則為 `False` |

**丟出例外：**

- 若找不到部位則丟出 `ValueError`
- 若 volume >= 部位手數則丟出 `ValueError`

---

## 🏛️ 要點

**它的功能：**

- 關閉未平倉部位的指定手數
- 剩餘手數維持為原始部位
- 為指定手數建立反向市價單
- 原始部位票號保留，但手數減少

**關鍵行為：**

- volume 必須小於部位手數
- BUY 部位：以 BID 價格的 SELL 關閉
- SELL 部位：以 ASK 價格的 BUY 關閉
- 剩餘部位保留相同的票號
- 使用預設的 10 points 滑價

---

## ⚡ 幕後原理

```
MT5Sugar.close_position_partial()
    ↓ 取得部位
MT5Service.get_opened_orders()
    ↓ 驗證 volume < position.volume
    ↓ 決定反向訂單型別
    ↓ 取得目前價格
MT5Service.get_symbol_tick()
    ↓ 建立 OrderSendRequest (反方向)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 取得所有部位以尋找符合的 ticket
2. 若找不到部位則丟出 ValueError
3. 驗證 volume < position.volume（若 >= 則丟出例外）
4. 決定反向訂單型別 (BUY→SELL, SELL→BUY)
5. 取得目前 tick 價格（SELL 用 BID，BUY 用 ASK）
6. 以反向操作與部分手數建立 OrderSendRequest
7. 透過 Service.place_order() 送出訂單
8. 若 returned_code == 10009 則回傳 True

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**在以下情況使用 `close_position_partial()`：**

- 在目標價位分批獲利了結
- 逐步減碼退出部位
- 保留部位開著的同時降低曝險
- 實作分層退場策略

**不要在以下情況使用：**

- 想關閉整個部位（使用 `close_position()`）
- volume 等於或超過部位手數
- 部位已關閉

---

## 🔗 範例

### 範例 1：獲利了結一半

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立 0.1 手部位
    ticket = await sugar.buy_market(volume=0.10)
    print(f"部位已開立: #{ticket}, 0.10 lots")

    # 等待獲利（簡化版）
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # 關閉部位的一半
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("已關閉 0.05 lots, 剩餘 0.05 lots")
    else:
        print("部分關閉失敗")

```

### 範例 2：分層退場策略

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立 0.3 手部位
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"部位: #{ticket}, 0.30 lots 於 {entry_price}")

    # 分 3 階段退場
    targets = [
        (entry_price + 0.0030, 0.10, "目標 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "目標 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "目標 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # 等待價格到達目標
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - 已關閉 {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("所有目標皆達成，部位已完全關閉")

```

### 範例 3：獲利時降低風險

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開立部位
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 獲利達 50 pips 時關閉 75%，讓 25% 續抱
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 關閉 0.15 lots (75%)，保留 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("已關閉 75%，讓 25% 搭配移動停損續抱")

                # 將剩餘 0.05 lots 移至損益兩平
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## 常見陷阱

**陷阱 1：手數過大**
```python
# 部位有 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 錯誤: 無法關閉 0.10 或更多
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**解法：** 務必關閉小於部位手數的量
```python
# 關閉部分，而非全部
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**陷阱 2：未追蹤剩餘手數**
```python
# 開立 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 關閉 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# 錯誤: 無法關閉 0.06（只剩 0.05）
await sugar.close_position_partial(ticket, volume=0.06)
```

**解法：** 追蹤或檢查剩餘手數
```python
# 關閉前檢查部位手數
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"剩餘手數: {remaining}")

        # 只關閉剩下的量
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**陷阱 3：多次部分關閉未更新手數**
```python
# 開立 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# 分步關閉
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.20
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.10
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.00

# 錯誤: 部位已完全關閉，ticket 無法再進行部分關閉
await sugar.close_position_partial(ticket, 0.05)
```

**解法：** 檢查部位是否仍存在
```python
# 每次部分關閉後，驗證部位是否存在
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # 檢查部位是否仍存在
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("部位已完全關閉")
```

---

## 專業提示

**提示 1：以百分比減碼退場**
```python
# 取得目前部位手數
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 關閉部位的 50%
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"已關閉 50%: {close_volume} lots")
```

**提示 2：結合 SL 調整**
```python
# 部分關閉並將 SL 移至損益兩平
entry_price = 1.0850

# 關閉 50%
await sugar.close_position_partial(ticket, volume=0.05)

# 將剩餘部分的 SL 移至損益兩平
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**提示 3：金字塔退場策略**
```python
# 以金字塔方式退場（先關閉較大的量）
total_volume = 0.30

exits = [
    (0.15, "50%"),  # 關閉一半
    (0.10, "33%"),  # 關閉剩餘的三分之一
    (0.05, "17%")   # 讓小量續抱
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"已關閉 {label}: {volume} lots")

    await asyncio.sleep(60)  # 退場之間等待
```

---

## 📚 另請參閱

- [close_position](close_position.md) - 關閉整個部位
- [close_all_positions](close_all_positions.md) - 關閉所有部位
- [modify_position_sltp](modify_position_sltp.md) - 修改 SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開立 BUY 部位
