# シンボル別にポジションを取得 (`get_positions_by_symbol`)

> **Sugar メソッド:** 特定のシンボルのすべてのポジションを返します。

**API 情報:**

* **メソッド:** `sugar.get_positions_by_symbol(symbol)`
* **戻り値:** シンボルのポジションのリスト（空の場合があります）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `list[PositionInfo]` | シンボルのポジションのリスト（なければ空のリスト） |

---

## 🏛️ 基本事項

**機能:**

- 開いているすべてのポジションをシンボルで絞り込みます
- 一致するポジションのリストを返します
- 一致がなければ空のリストを返します
- symbol の照合は大文字小文字を区別します

**主な動作:**

- リストを返します（空の場合があります）
- シンボルの完全一致が必要です
- BUY と SELL の両方のポジションを含みます
- 同じシンボルで複数のポジションがサポートされます

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_positions_by_symbol()
    ↓ 呼び出し
MT5Service.get_opened_orders(sort_mode=0)
    ↓ position_infos を絞り込み
    ↓ pos.symbol == symbol
    ↓ 絞り込んだリストを返す
```

**呼び出しチェーン:**

1. Sugar は Service.get_opened_orders() を呼び出します
2. Sugar は position_infos をシンボルで絞り込みます
3. 一致するポジションのリストを返します
4. 一致がなければ空のリストを返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用するタイミング

**`get_positions_by_symbol()` を使う場面:**

- 特定のシンボルのポジションを管理する
- シンボル固有のエクスポージャーを計算する
- シンボルのすべてのポジションをクローズする
- シンボルに焦点を当てた戦略

**使わない場面:**

- すべてのポジションが必要（`get_open_positions()` を使用）
- カウントだけが必要（`count_open_positions(symbol)` を使用）
- 存在のみを確認する（`has_open_position(symbol)` を使用）

---

## 🔗 例

### 例 1: EURUSD のポジションを取得する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべての EURUSD ポジションを取得
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD のポジションはありません")
    else:
        print(f"EURUSD ポジション: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# 出力:
# EURUSD ポジション: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### 例 2: シンボルのすべてのポジションをクローズする

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # すべての GBPUSD ポジションを取得
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{len(positions)} 件の {symbol} ポジションをクローズします...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} をクローズ")

    print(f"{len(positions)} 件中 {closed} 件のポジションをクローズしました")
```

### 例 3: シンボルのエクスポージャー分析

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # ネットエクスポージャーを計算
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # 損益を計算
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} のエクスポージャー:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## よくある落とし穴

**落とし穴 1: 大文字小文字の区別**
```python
# エラー: symbol の大文字小文字は重要です
positions = await sugar.get_positions_by_symbol("eurusd")
# ポジションが "EURUSD" の場合は [] を返します
```

**解決策:** 大文字のシンボル名を使用します
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# または
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**落とし穴 2: リストが空にならないと思い込む**
```python
# エラー: ポジションがないとクラッシュします
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # 空なら IndexError
```

**解決策:** リストが空かどうかを確認します
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD のポジションはありません")
```

**落とし穴 3: 反復中に変更する**
```python
# エラー: 反復中にポジションをクローズする
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 反復中にリストは更新されません
```

**解決策:** 先にチケットを収集します
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## プロのヒント

**ヒント 1: ネットポジションを計算する**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# ネットエクスポージャーを計算（BUY - SELL）
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"ネット LONG: {net} lots")
elif net < 0:
    print(f"ネット SHORT: {abs(net)} lots")
else:
    print("フラット（ヘッジ済み）")
```

**ヒント 2: 最大のポジションを見つける**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"最大のポジション: #{largest.ticket} ({largest.volume} lots)")
```

**ヒント 3: すべてのシンボルを一度に確認する**
```python
async def analyze_all_symbols(sugar):
    """取引しているすべてのシンボルのエクスポージャーを分析します。"""
    all_positions = await sugar.get_open_positions()

    # シンボルごとにグループ化
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} 件, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 関連項目

- [get_open_positions](get_open_positions.md) - すべてのポジションを取得
- [get_position_by_ticket](get_position_by_ticket.md) - 特定のポジションを取得
- [count_open_positions](count_open_positions.md) - シンボルでカウント
- [get_profit_by_symbol](get_profit_by_symbol.md) - シンボルの利益
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - シンボルのすべてをクローズ
