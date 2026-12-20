# 修改部位 SL/TP (`modify_position_sltp`)

> **Sugar 方法：** 修改未平倉部位的 Stop Loss 及/或 Take Profit。

**API 資訊：**

* **方法：** `sugar.modify_position_sltp(ticket, sl, tp)`
* **回傳：** 成功修改則為 `True`，否則為 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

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
| `ticket` | `int` | 是 | - | 部位票號 |
| `sl` | `Optional[float]` | 否 | `None` | 新的 Stop Loss 價格 (None 則保留目前值) |
| `tp` | `Optional[float]` | 否 | `None` | 新的 Take Profit 價格 (None 則保留目前值) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 修改成功 (return_code == 10009) 則為 `True`，否則為 `False` |

**丟出例外：**
- 若找不到指定 ticket 的部位則丟出 `ValueError`

---

## 🏛️ 要點

**它的功能：**

- 依票號取得目前部位
- 修改 Stop Loss 及/或 Take Profit
- 保留未修改的值
- 向終端機驗證修改

**關鍵行為：**

- 傳入 `None` 以保留目前的 SL 或 TP 不變
- 必須遵守經紀商的最小停損距離
- SL/TP 必須對部位方向有效
- 若修改失敗則回傳 False

---

## ⚡ 幕後原理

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

1. Sugar 透過 Service.get_opened_orders() 取得所有部位
2. Sugar 搜尋符合 ticket 的部位
3. 若找不到，則丟出 ValueError
4. 若新值為 None，Sugar 保留目前的 SL/TP
5. Sugar 以 ticket 與新 SL/TP 建立 OrderModifyRequest
6. Sugar 呼叫 Service.modify_order()
7. Service 轉發給 Account.order_modify()
8. 若 returned_code == 10009 則回傳 True，否則回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## 使用時機

**在以下情況使用 `modify_position_sltp()`：**

- 部位進入獲利後調整 Stop Loss
- 開立部位後設定 Take Profit
- 實作移動停損策略
- 風險管理調整

**不要在以下情況使用：**

- 只想修改 SL（為求清楚使用 `modify_position_sl()`）
- 只想修改 TP（為求清楚使用 `modify_position_tp()`）
- 部位已關閉

---

## 🔗 範例

### 範例 1：為既有部位加上 SL/TP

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

    # 開立不帶 SL/TP 的部位
    ticket = await sugar.buy_market(volume=0.1)
    print(f"部位已開立: #{ticket}")

    # 開立後加上 SL/TP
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

### 範例 2：將停損移至損益兩平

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

    # 在 1.0850 開立 BUY 部位
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 初始 SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 監控部位
    while True:
        current_price = await sugar.get_bid()

        # 獲利達 30 pips 時將 SL 移至損益兩平
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # 將 SL 移至進場價 (損益兩平)
                tp=None          # 保持 TP 不變
            )

            if success:
                print("Stop Loss 已移至損益兩平")
                break

        await asyncio.sleep(5)

```

### 範例 3：移動停損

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

    # 開立 BUY 部位
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # 初始 SL 50 pips

    # 設定初始 SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # 移動停損
    while True:
        current_price = await sugar.get_bid()

        # 更新最佳價格
        if current_price > best_price:
            best_price = current_price

            # 計算新的 SL
            new_sl = best_price - trailing_distance

            # 只往上移動 SL，絕不往下
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL 已移動至 {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 常見陷阱

**陷阱 1：SL/TP 方向錯誤**
```python
# BUY 部位於 1.0850 開立
ticket = await sugar.buy_market()

# 錯誤: SL 高於進場，TP 低於進場（反了！）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # 錯誤: SL 高於進場
    tp=1.0800   # 錯誤: TP 低於進場
)
# 修改很可能會失敗
```

**解法：** 記得 BUY：SL 在下，TP 在上
```python
# BUY 部位於 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # 正確: SL 低於進場
    tp=1.0950   # 正確: TP 高於進場
)
```

**陷阱 2：未處理找不到部位**
```python
# 部位已關閉或 ticket 無效
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**解法：** 先檢查部位是否存在
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"找不到部位 {ticket}")
```

**陷阱 3：SL/TP 離目前價格太近**
```python
# 經紀商要求最少 10 pips 停損距離
bid = await sugar.get_bid()  # 1.0850

# 錯誤: SL 只差 2 pips（經紀商最小為 10）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # 太近了！
)
# 回傳 False
```

**解法：** 遵守經紀商的最小停損距離
```python
bid = await sugar.get_bid()

# 至少使用經紀商最小值（例如 10 pips）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 相距 10 pips
)
```

---

## 專業提示

**提示 1：只修改你需要的部分**
```python
# 只修改 SL，保持 TP 不變
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# 只修改 TP，保持 SL 不變
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# 同時修改兩者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**提示 2：將 SL/TP 設為 0 以移除**
```python
# 移除 Stop Loss 與 Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**提示 3：批次修改多個部位**
```python
# 修改所有部位的 SL
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # 將所有獲利中的部位移至損益兩平
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # 進場價格
            tp=None
        )
        print(f"部位 #{pos.ticket} 已移至損益兩平")
```

---

## 📚 另請參閱

- [modify_position_sl](modify_position_sl.md) - 只修改 Stop Loss
- [modify_position_tp](modify_position_tp.md) - 只修改 Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開立時帶 SL/TP
- [close_position](close_position.md) - 完整關閉部位
