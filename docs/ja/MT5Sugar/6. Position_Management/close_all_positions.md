# 全ポジションのクローズ (`close_all_positions`)

> **Sugar メソッド:** 開いているすべてのポジションをクローズします。必要に応じて symbol で絞り込めます。

**API 情報:**

* **メソッド:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **戻り値:** クローズしたポジション数 (`int`)
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | いいえ | `None` | 指定した場合、このシンボルのポジションのみをクローズします |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `int` | 正常にクローズできたポジション数 |

---

## 🏛️ 基本事項

**機能:**

- ターミナルから開いているすべてのポジションを取得します
- 各ポジションを 1 つずつクローズします
- 必要に応じて symbol で絞り込みます
- 一部が失敗してもクローズを続行します

**主な動作:**

- 正常にクローズできたポジション数を返します
- symbol が指定されていれば、それで絞り込みます
- 個別の失敗があっても続行します（エラーはログに記録されます）
- ポジションが空のリストでも安全です（0 を返します）

---

## ⚡ 内部の仕組み

```
MT5Sugar.close_all_positions()
    ↓ すべてのポジションを取得
MT5Service.get_opened_orders()
    ↓ 1 つずつ反復してクローズ
MT5Sugar.close_position() (各ポジションに対して)
    ↓ 呼び出し
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 ターミナル
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出してすべてのポジションを取得します
2. Sugar は position_infos リストを反復処理します
3. symbol フィルタが指定されている場合、symbol に一致しないポジションはスキップします
4. 各ポジションについて、内部的に close_position() を呼び出します
5. 正常にクローズできた件数（close_position が True を返したもの）をカウントします
6. 個別のクローズが失敗しても続行します（エラーをログに記録）
7. 正常にクローズできた合計件数を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- 内部クローズ: `src/pymt5/mt5_sugar.py:1141`

---

## 使用するタイミング

**`close_all_positions()` を使う場面:**

- 取引日/セッション終了時のクリーンアップ
- すべてのポジションの緊急クローズ
- 戦略のリセットや再起動
- 口座全体のリスク管理

**使わない場面:**

- 特定のポジションをクローズしたい場合（`close_position()` を使用）
- 部分クローズが必要な場合（`close_position_partial()` を使用）
- 一部のポジションを開いたままにしたい場合

---

## 🔗 例

### 例 1: 全ポジションのクローズ（フィルタなし）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 複数のポジションをオープン
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"オープンしたポジション: #{ticket1}, #{ticket2}, #{ticket3}")

    # 全ポジションをクローズ
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} 件のポジションをクローズしました")

# 出力:
# オープンしたポジション: #123456, #123457, #123458
# 3 件のポジションをクローズしました
```

### 例 2: 特定シンボルのポジションをクローズ

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 異なるシンボルでポジションをオープン
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # EURUSD のポジションのみをクローズ
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} 件の EURUSD ポジションをクローズしました")
    print("GBPUSD のポジションはまだ開いています")

# 出力:
# 2 件の EURUSD ポジションをクローズしました
# GBPUSD のポジションはまだ開いています
```

### 例 3: 1 日の終わりのクリーンアップ

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 日中の取引ロジック...
    # （ポジションのオープン、監視など）

    # 午後 5 時に全ポジションをクローズ
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 午後 5:00

        if now >= close_time:
            print("1 日の終わり - 全ポジションをクローズします")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} 件のポジションをクローズしました")

            # 最終残高を表示
            balance = await sugar.get_balance()
            print(f"最終残高: ${balance}")

            break

        await asyncio.sleep(60)  # 1 分ごとに確認
```

---

## よくある落とし穴

**落とし穴 1: すべてのポジションがクローズされると思い込む**
```python
# 一部のポジションはクローズに失敗することがあります
closed = await sugar.close_all_positions()

# 5 件のポジションがあった場合、closed は 4 や 3 になることがあります
# （市場状況などにより一部が失敗することがあります）
```

**解決策:** 戻り値を確認して検証します
```python
# クローズ前に件数を取得
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# すべてクローズ
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"警告: {initial_count} 件中 {closed_count} 件のみクローズされました")
    # 再試行または調査
```

**落とし穴 2: 保留中の注文があるポジションをクローズする**
```python
# close_all_positions() はポジションのみをクローズし、保留中の注文はクローズしません
await sugar.buy_limit(price=1.0840)  # 保留中の注文
await sugar.buy_market()              # 開いているポジション

closed = await sugar.close_all_positions()  # ポジションのみをクローズ
# 保留中の注文はまだ有効です！
```

**解決策:** 保留中の注文は別途キャンセルします
```python
# ポジションをクローズ
await sugar.close_all_positions()

# 注意: close_all_positions() は開いているポジションのみをクローズします。保留中の注文は
# 影響を受けず、Service/Account レイヤーからキャンセルする必要があります。
```

**落とし穴 3: 部分的な失敗を処理しない**
```python
# 5 件中 1 件が失敗しても気づかないことがあります
closed = await sugar.close_all_positions()
# 静かに続行し、5 ではなく 4 を返します
```

**解決策:** ログを記録して確認します
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed} 件のポジションをクローズできませんでした")

    # どのポジションが残っているかを確認
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"ポジション #{pos.ticket} はまだ開いています")
```

---

## プロのヒント

**ヒント 1: クローズ前に合計利益を取得する**
```python
# すべてクローズする前に合計損益を確認
total_profit = await sugar.get_floating_profit()

print(f"合計 P&L: ${total_profit:.2f}")

# 全ポジションをクローズ
closed = await sugar.close_all_positions()

print(f"{closed} 件のポジションを P&L ${total_profit:.2f} でクローズしました")
```

**ヒント 2: シンボルごとに順番にクローズする**
```python
# より細かく制御するためにシンボルごとにクローズ
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} 件のポジションをクローズ")
    total_closed += count

print(f"合計クローズ数: {total_closed}")
```

**ヒント 3: 部分的な失敗時に再試行する**
```python
# 残りのポジションのクローズを再試行
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("すべてのポジションがクローズされました")
        break

    print(f"試行 {attempt + 1}: {remaining} 件のポジションをクローズ中")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("すべてのポジションがクローズされました")
        break

    await asyncio.sleep(2)  # 再試行の前に待機
```

---

## 📚 関連項目

- [close_position](close_position.md) - 特定のポジションをチケットでクローズ
- [close_position_partial](close_position_partial.md) - ポジションを部分的にクローズ
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 未実現利益の合計を取得
