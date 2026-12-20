# ポジションサイズを計算 (`calculate_position_size`)

> **Sugar メソッド:** 口座のリスク割合と stop loss に基づいて最適なポジションサイズを計算します。

**API 情報:**

* **メソッド:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **戻り値:** ポジションサイズ（lots、float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |
| `risk_percent` | `float` | はい | - | 残高に対するリスクの割合（例: 2% なら 2.0） |
| `sl_pips` | `float` | はい | - | Stop Loss の距離（pips） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `float` | シンボルの制約に調整された最適なポジションサイズ（lots） |

---

## 🏛️ 基本事項

**機能:**

- 固定のリスク割合に基づいてポジションサイズを計算します
- 標準的な forex のリスク管理の計算式を使用します
- シンボルのロット数制約に自動的に調整します
- 注文にそのまま使えるロット数を返します

**主な動作:**

- 計算式: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- pip 値の計算: `point × 10 × contract_size`
- シンボルの volume_step に丸めます
- volume_min と volume_max にクランプします
- 現在の口座残高に基づきます

**リスク管理の計算式:**

1. 口座通貨建てのリスク額を計算
2. 1 lot あたりの pip 値を計算
3. volume = risk_amount / (sl_pips × pip_value) を計算
4. シンボルの制約に丸めてクランプ

---

## ⚡ 内部の仕組み

```
MT5Sugar.calculate_position_size()
    ↓ 呼び出し
MT5Sugar.get_balance()
    ↓ 呼び出し
MT5Sugar.get_symbol_info(symbol)
    ↓ 計算:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ volume_step に丸める
    ↓ volume_min/volume_max にクランプ
    ↓ 調整後のロット数を返す
```

**呼び出しチェーン:**

1. Sugar は get_balance() を呼び出して現在の残高を取得します
2. Sugar は get_symbol_info() を呼び出してシンボルパラメータを取得します
3. Sugar は balance と risk_percent から risk_amount を計算します
4. Sugar は point と contract_size を使って pip_value を計算します
5. Sugar は計算式を使って生のロット数を計算します
6. Sugar は volume を volume_step に丸めます
7. Sugar は volume_min と volume_max にクランプします
8. 最終的なロット数を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- 使用: get_balance (行 386)、get_symbol_info (行 1615)

---

## 使用するタイミング

**`calculate_position_size()` を使う場面:**

- 固定割合のリスク管理を実装する
- 自動取引システムを構築する
- 安全なポジションサイズを計算する
- リスクベースのポジションサイジング
- 資金管理ルールに従う

**使わない場面:**

- 固定ロットサイズを使用する
- 手動でポジションサイズを決める
- stop loss を使用しない
- より複雑なリスク計算が必要
- ポジションサイズが事前に決まっている

---

## 🔗 例

### 例 1: 取引ごとに 2% の基本リスク

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # 取引ごとに 2% のリスク
    sl_pips = 50  # 50 pip の stop loss

    # ポジションサイズを計算
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # 口座情報を取得
    balance = await sugar.get_balance()

    print(f"口座残高: ${balance:.2f}")
    print(f"取引ごとのリスク: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"stop loss: {sl_pips} pips")
    print(f"ポジションサイズ: {volume} lots")

    # 計算したサイズで注文を発注
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"発注した注文: {ticket}")

# 出力:
# 口座残高: $10000.00
# 取引ごとのリスク: 2.0% = $200.00
# stop loss: 50 pips
# ポジションサイズ: 0.4 lots
# 発注した注文: 123456789
```

### 例 2: 異なるリスクレベル

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # 異なるリスクレベルを試す
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{sl_pips} pip SL での {symbol} のポジションサイズ:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% リスク: {volume} lots")

# 出力:
# 30 pip SL での EURUSD のポジションサイズ:
#   0.5% リスク: 0.17 lots
#   1.0% リスク: 0.33 lots
#   2.0% リスク: 0.67 lots
#   5.0% リスク: 1.67 lots
```

### 例 3: 狭い stop loss と広い stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # 異なる stop loss のサイズ
    stop_losses = [20, 50, 100, 200]

    print(f"{risk_percent}% リスクでのポジションサイズ:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# 出力:
# 2.0% リスクでのポジションサイズ:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## よくある落とし穴

**落とし穴 1: pips の代わりに points を使用する**
```python
# エラー: sl_pips は points ではなく pips を期待します
sl_points = 200  # EURUSD の 200 points = 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 pips ではなく 200 pips として計算され、ロット数が 10 分の 1 になります
```

**解決策:** points を pips に変換します
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**落とし穴 2: 最小ロット数を確認しない**
```python
# 非常に狭い SL や低リスクではロット数が最小値を下回ることがあります
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# 計算結果が 0.001 でも volume_min (0.01) を返します
```

**解決策:** 得られた値を確認します
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"警告: 最小ロット数 {volume} を使用しています")
    print("リスク% を増やすか、stop loss を広げることを検討してください")
```

**落とし穴 3: 取引中に残高が変わる**
```python
# 開始時の残高に基づいて計算したロット数
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 複数回の取引の後、残高が変わった
# しかし古いロット数の計算を使用している
await sugar.buy_market("EURUSD", volume=volume)  # 2% 以上または以下のリスクになる可能性があります
```

**解決策:** 各取引の前に再計算します
```python
# 各取引の前に常に新しく計算
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# すぐに使用
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## プロのヒント

**ヒント 1: 検証付きの安全なポジションサイザー**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """検証付きでポジションサイズを計算します。"""
    # 計算
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 制約を取得
    info = await sugar.get_symbol_info(symbol)

    # 最小値かどうかを確認
    if volume == info.volume_min:
        print(f"警告: 最小ロット数 {volume} です")
        print(f"実際のリスクが {risk_pct}% より高くなる可能性があります")

    # 最大値かどうかを確認
    if volume == info.volume_max:
        print(f"警告: 最大ロット数 {volume} です")
        print(f"リスクが {risk_pct}% を超えています - リスクを減らすか SL を広げてください")

    return volume

# 使用例
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**ヒント 2: 実際のドルリスクを計算する**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """ドルリスクを計算して表示します。"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # シンボル情報を取得
    info = await sugar.get_symbol_info(symbol)

    # pip 値を計算
    pip_value = info.point * 10 * info.contract_size

    # ドルリスクを計算
    dollar_risk = sl_pips * pip_value * volume

    print(f"残高: ${balance:.2f}")
    print(f"リスク: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"ロット数: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"実際のリスク: ${dollar_risk:.2f}")

# 使用例
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**ヒント 3: 複数ポジションへのリスク配分**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """複数のポジションに合計リスクを配分します。"""
    # リスクを均等に分割
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# 使用例
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# 各ポジションは 2% のリスク（6% / 3 ポジション）

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 関連項目

- [calculate_required_margin](calculate_required_margin.md) - ポジションの証拠金を計算
- [can_open_position](can_open_position.md) - ポジションを開けるか確認
- [get_balance](../2.%20Account_Properties/get_balance.md) - 口座残高を取得
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - シンボルパラメータを取得
