# 必要証拠金を計算 (`calculate_required_margin`)

> **Sugar メソッド:** 指定したパラメータでポジションを開くのに必要な証拠金を計算します。

**API 情報:**

* **メソッド:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **戻り値:** 口座通貨建ての必要証拠金（float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |
| `volume` | `float` | はい | - | ポジションのロット数 |
| `order_type` | `Optional[int]` | いいえ | `None` | 注文タイプの enum（デフォルトは BUY） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `float` | 口座通貨建ての必要証拠金（例: USD） |

---

## 🏛️ 基本事項

**機能:**

- ポジションを開くのに必要な証拠金を計算します
- MT5 の組み込み証拠金計算を使用します
- レバレッジとシンボル仕様を考慮します
- 口座通貨建ての金額を返します

**主な動作:**

- タイプが指定されない場合は BUY 注文がデフォルトです
- 現在の市場価格を使用します（BUY は ASK、SELL は BID）
- 計算: `margin = (volume × contract_size × price) / leverage`
- Service レイヤーをバイパスし、Account を直接呼び出します
- MT5 からの実際の必要証拠金を返します

**計算式:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ 内部の仕組み

```
MT5Sugar.calculate_required_margin()
    ↓ 呼び出し
MT5Service.get_symbol_tick(symbol)
    ↓ OrderCalcMarginRequest を作成
    ↓ 呼び出し
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 ターミナルが証拠金を計算
    ↓ result.margin を返す
```

**呼び出しチェーン:**

1. Sugar は現在価格のために Service.get_symbol_tick() を呼び出します
2. Sugar は order_type に基づいて価格を判定します（BUY は ASK、SELL は BID）
3. Sugar は symbol、type、volume、price で OrderCalcMarginRequest を作成します
4. Sugar は Service から Account インスタンスを取得します
5. Sugar は Account.order_calc_margin() を直接呼び出します
6. Account は gRPC の証拠金計算リクエストを送信します
7. ターミナルは正確な必要証拠金を計算します
8. 証拠金の値を float で返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## 使用するタイミング

**`calculate_required_margin()` を使う場面:**

- 取引前に証拠金が十分か確認する
- 負担できる最大ポジションサイズを計算する
- リスク管理の計算
- 取引前の検証
- 証拠金維持率の監視

**使わない場面:**

- 正確な証拠金が不要（概算を使用）
- おおよその証拠金を既に知っている
- 証拠金に制約されていない
- パフォーマンスが重要

---

## 🔗 例

### 例 1: 取引前に証拠金を確認する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # 必要証拠金を計算
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # 利用可能な証拠金を取得
    free_margin = await sugar.get_free_margin()

    print(f"必要証拠金: ${margin_needed:.2f}")
    print(f"利用可能な証拠金: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("証拠金は十分です - ポジションをオープンします")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"オープンした注文: {ticket}")
    else:
        print("証拠金が不足しています")
        shortage = margin_needed - free_margin
        print(f"不足額: ${shortage:.2f}")

# 出力:
# 必要証拠金: $1084.32
# 利用可能な証拠金: $5000.00
# 証拠金は十分です - ポジションをオープンします
# オープンした注文: 123456789
```

### 例 2: 負担できる最大ロット数を計算する

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 利用可能な証拠金を取得
    free_margin = await sugar.get_free_margin()

    print(f"利用可能な証拠金: ${free_margin:.2f}")

    # 最大ロット数を二分探索
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # シンボルの刻みに丸める
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"負担できる最大ロット数: {best_volume} lots")
    print(f"必要証拠金: ${margin_for_best:.2f}")

# 出力:
# 利用可能な証拠金: $5000.00
# 負担できる最大ロット数: 4.61 lots
# 必要証拠金: $4998.23
```

### 例 3: 異なるシンボルの証拠金を比較する

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"{volume} lot に必要な証拠金:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # 利用可能な証拠金を取得
    free_margin = await sugar.get_free_margin()
    print(f"\n利用可能な証拠金: ${free_margin:.2f}")

    # 最も安いシンボルを見つける
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\n最も安く取引できる: {cheapest} (${margins[cheapest]:.2f})")

# 出力:
# 1.0 lot に必要な証拠金:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# 利用可能な証拠金: $5000.00
#
# 最も安く取引できる: EURUSD ($1084.32)
```

---

## よくある落とし穴

**落とし穴 1: 既存のポジションを考慮しない**
```python
# エラー: 余剰証拠金は既に開いているポジションを考慮しています
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# これは正しい - free_margin は開いているポジションの分だけ既に減っています
if margin_needed <= free_margin:
    # 安全にオープンできる
```

**落とし穴 2: 古い証拠金計算を使用する**
```python
# エラー: 価格が変われば証拠金も変わる
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# 証拠金計算は古くなっています
if margin <= free_margin:  # 古い証拠金の値
    await sugar.buy_market("EURUSD", volume=1.0)
```

**解決策:** 取引直前に計算します
```python
# 取引直前に新しい証拠金を計算
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # すぐに実行
    await sugar.buy_market("EURUSD", volume=1.0)
```

**落とし穴 3: order_type パラメータを無視する**
```python
# 多くの場合、BUY/SELL の証拠金は同じです
# しかし一部のシンボルでは方向による証拠金の違いがあることがあります

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# BUY がデフォルト
```

**解決策:** 必要なら注文タイプを指定します
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY の場合
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL の場合
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## プロのヒント

**ヒント 1: 証拠金チェックのヘルパー**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """ポジションに証拠金が十分か確認します。"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# 使用例
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"オープンできません: {e}")
```

**ヒント 2: 取引後の証拠金維持率を計算する**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """取引後に証拠金維持率がどう変わるかを表示します。"""
    # 現在の状態
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # 追加で必要な証拠金を計算
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # 取引後のシミュレーション状態
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("現在の状態:")
    print(f"  証拠金: ${margin:.2f}")
    print(f"  余剰証拠金: ${free_margin:.2f}")
    print(f"  証拠金維持率: {margin_level:.2f}%")

    print(f"\n{symbol} を {volume} lots オープンした後:")
    print(f"  証拠金: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  余剰証拠金: ${new_free_margin:.2f}")
    print(f"  証拠金維持率: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\n警告: 証拠金維持率が 100% を下回ります！")

# 使用例
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**ヒント 3: 目標の証拠金維持率に対する最適なロット数を見つける**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """目標の証拠金維持率を維持するロット数を計算します。"""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # 許容される最大の追加証拠金を計算
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"すでに目標の証拠金維持率を下回っています")
        return 0.0

    # ロット数を二分探索
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # シンボルの刻みに丸める
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# 使用例
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"200% の証拠金維持率を維持する安全なロット数: {volume} lots")
```

---

## 📚 関連項目

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 利用可能な証拠金を取得
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - 証拠金維持率のパーセンテージを取得
- [can_open_position](can_open_position.md) - ポジションを開けるか検証
- [calculate_position_size](calculate_position_size.md) - リスクでポジションサイズを計算
