# 10 分鐘砌你嘅第一個專案（Python）

> **動手快速開始** — 砌一個細而完整嘅 PyMT5 script：連線、睇報價、按風險計手數落單，再出報告。

---

## 步驟 0：攞你嘅 API 金鑰

要連去 MetaRPC 端點（`mt5.mrpc.pro:443`），先攞 API 金鑰：

1. 去 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免費註冊。
2. 喺 [https://mrpc.pro/my](https://mrpc.pro/my) 嘅儀表板產生你嘅 API token。
3. 將 token 備好——用 `MRPC_API_KEY` 環境變數傳入（或者傳字面值 `TRIAL`，免金鑰先試吓）。

跑 script 之前，先喺 shell 設好呢個變數：

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

你仲需要一個 MT5 **demo** 帳戶（login／password／server，例如 `MetaQuotes-Demo`）——睇 [MT5 新手入門](MT5_For_Beginners.md) 開一個。

---

## 步驟 1：整好你嘅專案

三層 SDK（`MT5Account` → `MT5Service` → `MT5Sugar`）跟住 repo 一齊嚟，所以 clone 完再安裝底層用戶端：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

喺 repo 根目錄建立 `main.py`。每個 call 都係非同步，所以成個 script 都喺 `asyncio.run(...)` 入面跑。

---

## 步驟 2：連線

PyMT5 分成可以自由混用嘅**三層**——底層 `MT5Account`（原始 gRPC）、中層 `MT5Service`（有型別嘅物件）、高層 `MT5Sugar`（一行 helper）。呢個專案用最友善嘅 **Sugar** 層，佢包住下面兩層：

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # 砌底層用戶端（session id 會自動產生同掛上）。
    account = MT5Account(
        user=591129415,                  # 你嘅 MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC 閘道位址
    )

    # 包入 Service + Sugar，同埋為每個 helper 設一個預設商品。
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # 用經紀商／叢集名稱連線（用上面嗰啲憑證）。
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("已連線?", sugar.is_connected())
```

> 唔想將機密寫死？由環境變數讀 `user`／`password`，再用 `MRPC_API_KEY` 傳 API 金鑰（或者用 `TRIAL` 做快速免金鑰測試）。睇 [入門 → API 金鑰](GETTING_STARTED.md)。

---

## 步驟 3：睇市場

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` 回傳一個 `PriceInfo`，入面有 `.bid`、`.ask`、`.spread`（ask − bid，以價格單位計）同 `.time`。

---

## 步驟 4：按風險計手數落單

交俾 SDK 幫你計倉位手數——用 20-pip 停損承擔餘額 1% 風險，目標設 40-pip：

```python
    # 計交易手數：用 20-pip 停損，承擔餘額 1% 風險。
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # 送去經紀商之前，先做預檢。
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"唔可以交易: {reason}")

    # 以 pip 表示 SL/TP 嘅市價 BUY。
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"已開倉 #{ticket}，{lots} lots")
```

`can_open_position()` 回傳 `(can_open, reason)` tuple；`buy_market_with_pips()` 回傳**倉位 ticket**。

---

## 步驟 5：管理同報告

```python
    print("未平倉數量:", await sugar.count_open_positions())
    print("浮動 P/L:", await sugar.get_total_profit())

    # 為呢個 demo 收尾——平晒我哋開過嘅倉。
    await sugar.close_all_positions()

    # 每日摘要，直接由倉位歷史攞。
    stats = await sugar.get_daily_stats()
    print(f"今日: {stats.deals_count} 筆成交，淨額 {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` 回傳佢平咗幾多個倉；`get_daily_stats()` 回傳一個 `DailyStats`，入面有 `.deals_count`、`.profit`、`.volume`、`.commission` 同 `.swap`。

---

## 步驟 6：跑佢

```bash
python main.py
```

你應該會見到連線旗標、即時報價、已開嘅 ticket，同埋每日摘要，例如：

```
已連線? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
已開倉 #123456789，0.5 lots
未平倉數量: 1
浮動 P/L: -0.17
今日: 1 筆成交，淨額 -0.02
```

---

## 🚀 跟住去邊度

恭喜！你已經砌好一個完整嘅「連線 → 報價 → 交易 → 報告」迴圈。下一步：

- 串流即時價格 → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**。
- 策略迴圈 → **[Strategies 總覽](../Strategies/Strategies.Master.Overview.md)**。
- 每個 helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)**（62 個方法 + 7 個屬性）。
- 完整終端機 API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)**（43 個方法）。
