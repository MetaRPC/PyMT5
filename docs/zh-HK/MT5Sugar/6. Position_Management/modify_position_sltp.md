# 修改倉位 SL/TP (`modify_position_sltp`)

> **Sugar 方法：** 修改未平倉的 Stop Loss 同／或 Take Profit。

**API 資訊：**

* **方法：** `sugar.modify_position_sltp(ticket, sl, tp)`
* **回傳：** 成功修改就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 倉單 ticket |
| `sl` | `Optional[float]` | 否 | `None` | 新的 Stop Loss 價格 (None 則保留而家值) |
| `tp` | `Optional[float]` | 否 | `None` | 新的 Take Profit 價格 (None 則保留而家值) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 修改成功 (return_code == 10009) 就係 `True`，否則就係 `False` |

**會拋出例外：**
- 如果搵唔到指定 ticket 嘅倉位就會拋出 `ValueError`

---

## 🏛️ 重點

**佢做啲咩：**

- 按 ticket攞而家部位
- 修改 Stop Loss 同／或 Take Profit
- 保留未修改的值
- 向終端機驗證修改

**重點行為：**

- 傳入 `None` 以保留而家的 SL 或 TP 唔變
- 一定要跟足券商的最小止蝕距離
- SL/TP 一定要對倉方向有效
- 如果修改失敗就回傳 False

---

## ⚡ 背後原理

```
MT5Sugar.modify_position_sltp()
    ↓ 取得部位
MT5Service.get_opened_orders()
    ↓ 找到部位，保留目前的 SL/TP
    ↓ 建立 OrderModifyRequest
MT5Service.modify_order()
    ↓ 呼叫
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 透過 Service.get_opened_orders() 攞晒所有倉
2. Sugar 搜尋符合 ticket 的部位
3. 如果搵唔到，就會拋出 ValueError
4. 如果新值為 None，Sugar 保留而家的 SL/TP
5. Sugar 以 ticket 與新 SL/TP 建立 OrderModifyRequest
6. Sugar 呼叫 Service.modify_order()
7. Service 轉發畀 Account.order_modify()
8. 如果 returned_code == 10009 就回傳 True，否就回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## 幾時用

**以下情況適合用 `modify_position_sltp()`：**

- 倉位入咗利後調整 Stop Loss
- 開倉後設定 Take Profit
- 實作移動止蝕策略
- 風險管理調整

**以下情況唔好用：**

- 只想修改 SL（為咗清楚用 `modify_position_sl()`）
- 只想修改 TP（為咗清楚用 `modify_position_tp()`）
- 倉已平倉

---

## 🔗 例子

### 例子 1：為既有倉加上 SL/TP

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉唔帶 SL/TP 的部位
    ticket = await sugar.buy_market(volume=0.1)
    print(f"倉已開: #{ticket}")

    # 開倉之後加上 SL/TP
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss 在 1.0800
        tp=1.0950   # Take Profit 在 1.0950
    )

    if success:
        print("SL/TP 已成功加上")
    else:
        print("加上 SL/TP 失敗")

```

### 例子 2：將止蝕移到打和（保本）

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 喺 1.0850 開倉 BUY 部位
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 初始 SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 監控部位
    while True:
        current_price = await sugar.get_bid()

        # 盈利達到 30 pips 時將 SL 移到打和（保本）
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # 將 SL 移至進場價 (損益兩平)
                tp=None          # 保持 TP 唔變
            )

            if success:
                print("Stop Loss 已移至打和（保本）")
                break

        await asyncio.sleep(5)

```

### 例子 3：移動止蝕

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉 BUY 部位
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # 初始 SL 50 pips

    # 設定初始 SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # 移動止蝕
    while True:
        current_price = await sugar.get_bid()

        # 更新最高價
        if current_price > best_price:
            best_price = current_price

            # 計算新的 SL
            new_sl = best_price - trailing_distance

            # 淨係往上移動 SL，絕唔向下
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL 已移到 {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 常見陷阱

**陷阱 1：SL/TP 方向錯誤**
```python
# BUY 部位喺 1.0850 開倉
ticket = await sugar.buy_market()

# 錯： SL 高過進場，TP 低過進場（反了！）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # 錯誤: SL 高於進場
    tp=1.0800   # 錯誤: TP 低於進場
)
# 修改好大機會會失敗
```

**點搞：** 記得 BUY：SL 在下，TP 在上
```python
# BUY 部位喺 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # 正確: SL 低於進場
    tp=1.0950   # 正確: TP 高於進場
)
```

**陷阱 2：未處理搵唔到倉**
```python
# 倉已平倉或 ticket 冇效
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**點搞：** 先檢查倉位是否存在
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"搵唔到倉位 {ticket}")
```

**陷阱 3：SL/TP 離而家價格太近**
```python
# 券商要求最少 10 pips 止蝕距離
bid = await sugar.get_bid()  # 1.0850

# 錯： SL 只差 2 pips（券商最小為 10）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # 太近了！
)
# 回傳 False
```

**點搞：** 跟足券商的最小止蝕距離
```python
bid = await sugar.get_bid()

# 至少用券商最小值（例如 10 pips）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 相距 10 pips
)
```

---

## 實戰貼士

**貼士 1：淨係改你需要的部分**
```python
# 淨係改 SL，保持 TP 唔變
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# 淨係改 TP，保持 SL 唔變
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# 同時改兩者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**貼士 2：將 SL/TP 設為 0 以移除**
```python
# 移除 Stop Loss 同 Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**貼士 3：批次修改多個倉**
```python
# 修改所有倉的 SL
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # 將所有賺緊錢的部位移到打和（保本）
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # 進場價格
            tp=None
        )
        print(f"倉位 #{pos.ticket} 已移至打和（保本）")
```

---

## 📚 可以睇埋

- [modify_position_sl](modify_position_sl.md) - 淨係改 Stop Loss
- [modify_position_tp](modify_position_tp.md) - 淨係改 Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開倉時帶 SL/TP
- [close_position](close_position.md) - 完整平倉
