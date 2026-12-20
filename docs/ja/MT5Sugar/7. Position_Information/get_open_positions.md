# 開いているすべてのポジションを取得 (`get_open_positions`)

> **Sugar メソッド:** 現在開いているすべてのポジションのリストを返します。

**API 情報:**

* **メソッド:** `sugar.get_open_positions()`
* **戻り値:** ポジションオブジェクトのリスト
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_open_positions(self)
```

---

## 🔽 入力パラメータ

なし

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `list[PositionInfo]` | 開いているすべてのポジションのリスト（なければ空のリスト） |

---

## 🏛️ 基本事項

**機能:**

- ターミナルから現在開いているすべてのポジションを取得します
- Python のリストとして返します
- 各ポジションには完全な情報が含まれます（ticket、symbol、volume、profit など）
- 開いているポジションがなければ空のリストを返します

**主な動作:**

- 実際のポジションオブジェクトを返します（サマリーではありません）
- リストは空になることがあります（ポジションなし）
- 各ポジションには ticket、symbol、type、volume、price_open、profit、sl、tp などがあります
- デフォルトのソートモード（0）で並べ替えられます

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_open_positions()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 呼び出し
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 ターミナル
    ↓ position_infos リストを返す
```

**呼び出しチェーン:**

1. Sugar は sort_mode=0 で Service.get_opened_orders() を呼び出します
2. Service は Account.opened_orders() へ転送します
3. Account はターミナルへ gRPC リクエストを送信します
4. ターミナルは開いているすべてのポジションを返します
5. Sugar は position_infos を Python のリストに変換します
6. リストを返します（空の場合があります）

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## 使用するタイミング

**`get_open_positions()` を使う場面:**

- すべてのポジションを反復処理する必要がある
- ポジションの詳細を確認する
- カスタムのポジションフィルタを作成する
- すべてのアクティブな取引を監視する

**使わない場面:**

- ポジション数だけが必要（`count_open_positions()` を使用）
- ポジションが存在するかだけを確認する（`has_open_position()` を使用）
- 特定のポジションだけが必要（`get_position_by_ticket()` を使用）

---

## 🔗 例

### 例 1: すべてのポジションを一覧表示する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのポジションを取得
    positions = await sugar.get_open_positions()

    if not positions:
        print("開いているポジションはありません")
    else:
        print(f"開いているポジション: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"利益: ${pos.profit:.2f}")

# 出力:
# 開いているポジション: 3
# #123456: EURUSD 0.1 lots, 利益: $12.50
# #123457: GBPUSD 0.05 lots, 利益: -$5.30
# #123458: USDJPY 0.2 lots, 利益: $25.80
```

### 例 2: 統計を計算する

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # 統計を計算
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"ポジション合計: {len(positions)}")
        print(f"合計ロット数: {total_volume} lots")
        print(f"合計利益: ${total_profit:.2f}")
        print(f"利益あり: {profitable}, 損失あり: {losing}")
```

### 例 3: 利益の出ているポジションをすべてクローズする

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} を利益 ${pos.profit:.2f} でクローズ")

    print(f"{closed_count} 件の利益ポジションをクローズしました")
```

---

## よくある落とし穴

**落とし穴 1: ポジションのリストが空にならないと思い込む**
```python
# エラー: ポジションがないとクラッシュします
positions = await sugar.get_open_positions()
first_position = positions[0]  # 空なら IndexError
```

**解決策:** 常にリストが空かどうかを確認します
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("開いているポジションはありません")
```

**落とし穴 2: 反復中にリストを変更する**
```python
# エラー: 反復中にリストを変更する
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 反復中にリストが変わる可能性があります
```

**解決策:** コピーを反復するか、先にチケットを収集します
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**落とし穴 3: ポジションのタイプを処理しない**
```python
# すべてのポジションを BUY として扱う
for pos in positions:
    # pos.type は SELL かもしれません！
    pass
```

**解決策:** ポジションのタイプを確認します
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY ポジション: {pos.symbol}")
    else:  # SELL
        print(f"SELL ポジション: {pos.symbol}")
```

---

## プロのヒント

**ヒント 1: 複数の条件で絞り込む**
```python
positions = await sugar.get_open_positions()

# 大きく利益の出ている EUR ポジションを取得
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"大きく利益の出ている EUR ポジションが {len(eur_profitable)} 件見つかりました")
```

**ヒント 2: シンボルごとにグループ化する**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# ポジションをシンボルごとにグループ化
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} 件, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**ヒント 3: 利益で並べ替える**

```python
positions = await sugar.get_open_positions()

# 利益で並べ替え（降順）
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("成績上位:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 関連項目

- [get_position_by_ticket](get_position_by_ticket.md) - 特定のポジションを取得
- [get_positions_by_symbol](get_positions_by_symbol.md) - シンボルで絞り込み
- [count_open_positions](count_open_positions.md) - ポジション数を取得
- [has_open_position](has_open_position.md) - ポジションが存在するか確認
