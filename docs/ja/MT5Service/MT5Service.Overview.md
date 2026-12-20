# MT5Service - 中レベル API 概要

---

## ⚠️ 重要な理解

**MT5Service はアーキテクチャ上のミドルウェアです** - MT5Account（gRPC protobuf）と MT5Sugar（ビジネスロジック）の間に位置します。

### 3 層アーキテクチャ:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  上位                                        │
│ ビジネスロジック、すぐ使えるパターン、1 行操作           │
└────────────────────┬─────────────────────────────────────┘
                     │  Service メソッドを使用
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  中位     ← ここです                       │
│ protobuf を dataclass に展開                             │
│ （一部のメソッドは価値を追加、一部は素通し）             │
└────────────────────┬─────────────────────────────────────┘
                     │  Account メソッドを呼び出し
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  下位                                      │
│ 直接 gRPC 呼び出し、protobuf Data オブジェクトを返す      │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### 価値の現実チェック

**すべての MT5Service メソッドが同じ価値を追加するわけではありません:**

- ✅ **高い / 非常に高い価値** - 複雑な protobuf の展開 + dataclass への変換

- ⚪ **中程度 / 低い価値** - 単純な protobuf フィールドの抽出

- ⚪ **価値なし** - 直接の素通し（`return await account.method()` または `yield data`）

**重要なポイント:** MT5Service は主に **MT5Sugar のアーキテクチャ上の必要性** のために存在します。直接利用する場合は、各メソッドの実際の処理価値を評価してください。

---

## クイックナビゲーション - セクション概要

### [1. Account Information](./1.%20Account_Information.md)

**4 メソッド** - 口座の残高 / Equity / 証拠金 / レバレッジ

- ✅ 1 つが高い価値: `get_account_summary()` - 5 つの RPC 呼び出しを集約 + datetime 変換

- ⚪ 3 つが価値なし: アーキテクチャの一貫性のための単純な素通し wrapper

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 メソッド** - シンボルのプロパティ、気配値、取引条件

- ✅ 9 メソッドが価値あり - MT5Account は展開が必要な protobuf Data を返す（非常に高いから低いまで）
- ⚪ 4 メソッドが価値なし - アーキテクチャの一貫性のための直接の素通し

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 メソッド** - オープンポジション、待機注文、履歴

- ✅ 1 つが中程度の価値: `get_opened_tickets()` - protobuf repeated を Python のリストに変換

- ⚪ 1 つが低い価値: 単純な展開

- ⚪ 3 つが価値なし: 直接の素通し

### [4. Market Depth](./4.%20Market_Depth.md)

**3 メソッド** - Level II の気配値、板情報（DOM）

- ✅ 1 つが高い価値: `get_market_depth()` - protobuf repeated を List[BookInfo] に変換

- ⚪ 2 つが中程度の価値: 単純な bool の展開

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 メソッド** - 注文の執行、証拠金計算

- ✅ 1 つが非常に高い価値: `check_order()` - 深くネストされた protobuf 構造を抽出

- ✅ 2 つが高い価値: `place_order()`、`modify_order()` - 10 フィールドを dataclass にフラット化

- ⚪ 3 つが低い価値: 単純な単一フィールドの抽出

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 つの非同期ジェネレーター** - リアルタイムの tick、取引、利益

- ✅ 1 つが高い価値: `stream_ticks()` - datetime 変換 + dataclass の生成

- ⚪ 4 つが価値なし: 直接の素通し（`yield data`）

---

## 全 36 メソッド - 価値別のグループ分け

### ✅ 直接使う価値のあるメソッド

**非常に高い価値**（1 メソッド）:

- `check_order()` - 深くネストされた `mql_trade_check_result` を抽出 → OrderCheckResult

**高い価値**（7 メソッド）:

- `get_account_summary()` - 5 つの RPC 呼び出しを集約 + datetime 変換
- `get_symbol_params_many()` - 17 フィールドを集約 + protobuf リストを展開
- `get_symbol_tick()` - Unix タイムスタンプ → datetime + 8 フィールドを展開
- `get_symbol_session_quote()` - protobuf Timestamp 2 つ → datetime
- `get_symbol_session_trade()` - protobuf Timestamp 2 つ → datetime
- `place_order()` - 10 個の protobuf フィールドを OrderResult dataclass にフラット化
- `modify_order()` - 10 個の protobuf フィールドを OrderResult dataclass にフラット化
- `get_market_depth()` - protobuf repeated を List[BookInfo] dataclass に変換
- `stream_ticks()` - protobuf Timestamp → datetime + SymbolTick dataclass

**中程度の価値**（3 メソッド）:

- `get_symbol_margin_rate()` - protobuf を展開 + dataclass を生成
- `get_opened_tickets()` - protobuf repeated を Python のリストに変換
- `subscribe_market_depth()` - protobuf から `data.opened_successfully` を展開
- `unsubscribe_market_depth()` - protobuf から `data.closed_successfully` を展開

### ⚪ 価値が最小 / ないメソッド

**低い価値**（8 メソッド） - 単純な単一フィールドの抽出:

- `get_symbols_total()` - `data.total` を展開
- `get_symbol_double()` - `data.value` を展開
- `get_symbol_integer()` - `data.value` を展開
- `get_symbol_string()` - `data.value` を展開
- `get_positions_total()` - `data.total_positions` を展開
- `close_order()` - `data.returned_code` を展開
- `calculate_margin()` - `data.margin` を展開
- `calculate_profit()` - `data.profit` を展開

**価値なし**（18 メソッド） - 直接の素通し:

- `get_account_double()` - 単に `account.account_info_double()` を呼び出す
- `get_account_integer()` - 単に `account.account_info_integer()` を呼び出す
- `get_account_string()` - 単に `account.account_info_string()` を呼び出す
- `symbol_exist()` - 単に `account.symbol_exist()` を呼び出す
- `get_symbol_name()` - 単に `account.symbol_name()` を呼び出す
- `symbol_select()` - 単に `account.symbol_select()` を呼び出す
- `is_symbol_synchronized()` - 単に `account.symbol_is_synchronized()` を呼び出す
- `get_opened_orders()` - 単に `account.opened_orders()` を呼び出す
- `get_order_history()` - 単に `account.order_history()` を呼び出す
- `get_positions_history()` - 単に `account.positions_history()` を呼び出す
- `stream_trade_updates()` - 単に `yield data`
- `stream_position_profits()` - 単に `yield data`
- `stream_opened_tickets()` - 単に `yield data`
- `stream_transactions()` - 単に `yield data`

---

## MT5Service と MT5Account の使い分け

### MT5Service を使う場合:

- ✅ メソッドが大きな価値を追加する（上のリストの 高い / 非常に高い）
- ✅ protobuf よりクリーンな API が必要（datetime 変換、dataclass）
- ✅ MT5Sugar を使っている（アーキテクチャ上の要件）

### MT5Account を直接使う場合:

- メソッドが 価値なし / 低い（直接の素通し、または単純な展開）
- protobuf 構造を完全に制御する必要がある
- パフォーマンスが重要（余分な層を避ける）
- MT5Service にメソッドがない

**MT5Service から MT5Account にアクセス:**

```python
account = service.get_account()
# 低レベルのメソッドを直接呼び出せるようになります
```

---

## 使用パターン

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # 低レベル gRPC クライアント
from pymt5.mt5_service import MT5Service  # 中レベル wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account を作成（低レベル gRPC クライアント）
    account = MT5Account(
        user=12345678,  # MT5 ログイン番号
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # デフォルト "mt5.mrpc.pro:443"
        id_=uuid4()  # ターミナルインスタンス用の任意の UUID
    )

    # 2. MT5 サーバーに接続
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 ブローカーのサーバー / クラスター名
        base_chart_symbol="EURUSD",  # チャート初期化用のシンボル
        timeout_seconds=120
    )

    # 3. MT5Service でラップ（中レベル）
    service = MT5Service(account)

    # 4. 高い価値のメソッドを使用
    summary = await service.get_account_summary()
    print(f"残高: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. 価値なしのメソッドでは、Account を直接呼ぶことを検討
    # 次の代わりに: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # 直接呼び出し: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. 終わったら接続を閉じる
    await account.disconnect()

asyncio.run(main())
```

---

## 完全メソッドインデックス

### 1. Account Information（4 メソッド）

**概要:** [Account_Information.md](./1.%20Account_Information.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `get_account_summary()` | ✅ 高い | 5 つの RPC 呼び出しを集約 + datetime 変換 |
| `get_account_double()` | ⚪ なし | 素通し: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ なし | 素通し: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ なし | 素通し: `return await account.account_info_string()` |

---

### 2. Symbol Information（13 メソッド）

**概要:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ 非常に高い | 17 フィールドを集約 + protobuf リストを展開 |
| `get_symbol_tick()` | ✅ 高い | Unix タイムスタンプ → datetime + 8 フィールドを展開 |
| `get_symbol_session_quote()` | ✅ 高い | protobuf Timestamp 2 つ → datetime |
| `get_symbol_session_trade()` | ✅ 高い | protobuf Timestamp 2 つ → datetime |
| `get_symbol_margin_rate()` | ⚪ 中程度 | protobuf を展開 + dataclass を生成 |
| `get_symbols_total()` | ⚪ 低い | protobuf から `data.total` を展開 |
| `get_symbol_double()` | ⚪ 低い | protobuf から `data.value` を展開 |
| `get_symbol_integer()` | ⚪ 低い | protobuf から `data.value` を展開 |
| `get_symbol_string()` | ⚪ 低い | protobuf から `data.value` を展開 |
| `symbol_exist()` | ⚪ なし | 素通し: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ なし | 素通し: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ なし | 素通し: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ なし | 素通し: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders（5 メソッド）

**概要:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ 中程度 | protobuf repeated を Python のリストに変換 |
| `get_positions_total()` | ⚪ 低い | protobuf から `data.total_positions` を展開 |
| `get_opened_orders()` | ⚪ なし | 素通し: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ なし | 素通し: `return await account.order_history()` |
| `get_positions_history()` | ⚪ なし | 素通し: `return await account.positions_history()` |

---

### 4. Market Depth（3 メソッド）

**概要:** [Market_Depth.md](./4.%20Market_Depth.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `get_market_depth()` | ✅ 高い | protobuf repeated を List[BookInfo] dataclass に変換 |
| `subscribe_market_depth()` | ⚪ 中程度 | protobuf から `data.opened_successfully` を展開 |
| `unsubscribe_market_depth()` | ⚪ 中程度 | protobuf から `data.closed_successfully` を展開 |

---

### 5. Trading Operations（6 メソッド）

**概要:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `check_order()` | ✅ 非常に高い | 深くネストされた `mql_trade_check_result` を抽出 → OrderCheckResult（8 フィールド） |
| `place_order()` | ✅ 高い | 10 個の protobuf フィールドを OrderResult dataclass にフラット化 |
| `modify_order()` | ✅ 高い | 10 個の protobuf フィールドを OrderResult dataclass にフラット化 |
| `close_order()` | ⚪ 低い | protobuf から `data.returned_code` を展開 → int |
| `calculate_margin()` | ⚪ 低い | protobuf から `data.margin` を展開 → float |
| `calculate_profit()` | ⚪ 低い | protobuf から `data.profit` を展開 → float |

---

### 6. Streaming Methods（5 つの非同期ジェネレーター）

**概要:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| メソッド | 価値 | 何をするか |
|--------|-------|--------------|
| `stream_ticks()` | ✅ 高い | protobuf Timestamp → datetime + SymbolTick dataclass を生成（8 フィールド） |
| `stream_trade_updates()` | ⚪ なし | 素通し: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ なし | 素通し: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ なし | 素通し: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ なし | 素通し: `async for data in account.on_trade_transaction(): yield data` |

---

## ベストプラクティス

### 1. 高い価値のメソッドを使う

```python
# 良い例 - 実際に価値を追加するメソッドを使う
summary = await service.get_account_summary()  # 5 つの RPC 呼び出しを集約
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 フィールドを集約
result = await service.check_order(request)  # 深くネストされた protobuf を抽出

# 検討 - 価値なしのメソッドでは Account を直接呼ぶ
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# 次の代わりに: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. 取引操作を検証する

```python
# place_order() の前に必ず check_order() を使う - 非常に高い価値があります！
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"成功！注文: {result.order}")
```

### 3. エラーを処理する

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"エラー: {e}")
```

### 4. ストリームにはキャンセルイベントを使う

```python
import asyncio

cancel_event = asyncio.Event()

# 高い価値の stream_ticks() を使う
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time はすでに datetime 型です！
    if should_stop:
        cancel_event.set()
```

---


**API のレベルだけでなく、実際の処理価値に基づいて賢く選択してください！**
