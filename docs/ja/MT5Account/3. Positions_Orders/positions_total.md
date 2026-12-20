# オープンポジションの総数を取得する

> **リクエスト:** トレード口座で現在オープン中のポジションの合計件数。

**API 情報:**

* **低レベル API:** `MT5Account.positions_total(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradeFunctions`
* **Proto 定義:** `PositionsTotal`（`mt5-term-api-trade-functions.proto` で定義）
* **このメソッドの enum:** enum は 0 個（単純な件数のみ）

### RPC

* **サービス:** `mt5_term_api.TradeFunctions`
* **メソッド:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **低レベルクライアント（生成済み）:** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** 詳細なポジションデータを取得せずに、オープンポジションの合計件数を取得します。
* **なぜ必要か。** オープンポジションを素早くチェックできます。リスク管理やトレードロジックに役立ちます。
* **いつ使うか。** 件数のみが必要なときに使用します。完全なポジションの詳細には `opened_orders()` を使用します。

---

## 🎯 目的

オープンポジションの単純な件数を取得するために使用します:

* オープンポジションがあるか確認する
* 新しいトレードを発注する前にポジション数を監視する
* ポジション上限を実装する（最大同時ポジション数）
* 完全なポジションデータを読み込まずに素早くステータスを確認する
* 効率的 - 最小限のデータ転送

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [positions_total - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## メソッドシグネチャ

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**リクエストメッセージ:**

```protobuf
message Empty {
  // No parameters needed
}
```

**レスポンスメッセージ:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 入力

| パラメータ    | 型                      | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`（任意）      | gRPC 呼び出しの期限（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（任意） | 操作をキャンセルするための event                 |

**追加のパラメータはありません** - このメソッドは合計件数のみを返します。

**deadline のオプション:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline を指定（推奨）
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. キャンセル event を指定
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline なし（設定されていればデフォルトのタイムアウトを使用）
result = await account.positions_total()
```

---

## ⬆️ 出力 - `PositionsTotalData`

| フィールド        | 型      | Python の型 | 説明                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | 現在オープン中のポジションの総数                 |

**戻り値:** このメソッドは、`total_positions` フィールドを属性としてアクセスできる `PositionsTotalData` オブジェクトを返します。

**件数へのアクセス:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"オープンポジション: {count}")
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に（またはサーバーのタイムアウトまで）待機します。
* **軽量:** このメソッドは件数のみを返します。完全なポジションの詳細を取得するには `opened_orders()` を使用します。
* **接続が必要:** このメソッドを使用する前に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **リアルタイムの件数:** 件数は、呼び出し時点の現在の状態を反映します。
* **スレッドセーフティ:** すべての async メソッドは、複数の asyncio タスクから同時に呼び出しても安全です。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定されない場合サーバーによって自動生成されます。明示的に制御したい場合（例: ストリーミングのシナリオ）は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) オープンポジションの総数を取得する

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # account インスタンスを作成する
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # まず接続する
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # deadline を設定する
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ポジションの総数を取得する
        data = await account.positions_total(deadline=deadline)

        print(f"オープンポジションの総数: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) オープンポジションがあるか確認する

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    オープンポジションがあるか確認する。

    Returns:
        オープンポジションがあれば True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} 件のポジションがオープン中")
    else:
        print("[OK] オープンポジションはありません")

    return has_positions

# 使い方:
if await has_open_positions(account):
    print("口座にはアクティブなポジションがあります")
else:
    print("口座はフラットです")
```

### 3) ポジション上限のチェッカー

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    現在のポジション数が上限未満か確認する。

    Args:
        account: MT5Account インスタンス
        max_positions: 許可される最大オープンポジション数

    Returns:
        さらにポジションを開けるなら True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] ポジションの上限に達しました: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] あと {remaining} 件のポジションを開けます")
    return True

# 使い方:
if await check_position_limit(account, max_positions=5):
    # 新しい注文を発注する
    pass
else:
    print("新しいポジションを開けません - 上限に達しました")
```

### 4) ポジション数を監視する

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    N 秒ごとにポジション数を監視する。

    Args:
        account: MT5Account インスタンス
        interval: 更新間隔（秒）
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] ポジションがオープンされました: 合計 {count}")
                else:
                    print(f"[-] ポジションがクローズされました: 合計 {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] ポジション: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 使い方:
# await monitor_positions(account, interval=5.0)  # 5 秒ごとに更新
```

### 5) トレード前のバリデーション

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    口座が新しいポジションを受け入れられるか検証する。

    Args:
        account: MT5Account インスタンス
        max_positions: 許可される最大同時ポジション数

    Returns:
        トレードが許可されるなら True
    """
    # ポジション数を取得する
    data = await account.positions_total()
    count = data.total_positions

    # ポジション上限を確認する
    if count >= max_positions:
        print(f"[ERROR] ポジションの上限を超過しました: {count}/{max_positions}")
        return False

    print(f"[OK] 現在のポジション: {count}/{max_positions}")
    return True

# 使い方:
if await validate_can_trade(account, max_positions=10):
    # 注文を発注する
    pass
else:
    print("トレードがブロックされました - ポジションが多すぎます")
```

### 6) すべてのポジションがクローズするのを待つ

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    すべてのポジションがクローズするまで待つ。

    Args:
        account: MT5Account インスタンス
        timeout_seconds: 待機する最大時間
        check_interval: 確認する頻度

    Raises:
        TimeoutError: タイムアウト内にポジションがクローズしない場合
    """
    import time
    start_time = time.time()

    print("すべてのポジションがクローズするのを待っています...")

    while True:
        # タイムアウトを確認する
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"タイムアウト: {timeout_seconds} 秒経過後も {data.total_positions} 件のポジションがオープン中です"
            )

        # ポジション数を取得する
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] すべてのポジションがクローズされました")
            return

        print(f"[INFO] 待機中... {count} 件のポジションがまだオープン中です")
        await asyncio.sleep(check_interval)

# 使い方:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) ポジション数のアラートシステム

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    ポジション数がしきい値に達したらアラートを出す。

    Args:
        account: MT5Account インスタンス
        warning_threshold: この件数で警告する
        critical_threshold: この件数で重大とする
        interval: 確認間隔（秒）
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} 件のポジション - 上限です！")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} 件のポジション - 上限に近づいています")
            else:
                print(f"[OK] {count} 件のポジション")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 使い方:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) ポジション数を目標値と比較する

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    現在のポジションを目標値と比較する。

    Args:
        account: MT5Account インスタンス
        target_positions: 目標のポジション数

    Returns:
        比較データを含む辞書
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] ちょうど目標どおり: {current} 件のポジション")
    elif difference > 0:
        print(f"[INFO] 目標より {abs(difference)} 件多い（{current}/{target_positions}）")
    else:
        print(f"[INFO] 目標より {abs(difference)} 件少ない（{current}/{target_positions}）")

    return result

# 使い方:
result = await compare_with_target(account, target_positions=5)
print(f"ステータス: {result['status']}")
```

---

## よくあるパターン

### 素早いポジションチェック

```python
async def is_flat(account: MT5Account) -> bool:
    """口座にオープンポジションがないか確認する"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### ポジション上限のガード

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """もう 1 つポジションを開けるか確認する"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### トレード前のリスクチェック

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """トレード前の包括的なリスクチェック"""
    data = await account.positions_total()

    # 同時ポジションは 10 件まで
    if data.total_positions >= 10:
        print("[ERROR] オープンポジションが多すぎます")
        return False

    print(f"[OK] リスクチェックに合格しました（{data.total_positions} 件のポジション）")
    return True
```

---

## 📚 関連項目

* [opened_orders](./opened_orders.md) - すべてのオープン中の注文とポジションの完全な詳細を取得する
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID のみを取得する（opened_orders より軽量）
* [positions_history](./positions_history.md) - 過去のクローズ済みポジションを取得する
