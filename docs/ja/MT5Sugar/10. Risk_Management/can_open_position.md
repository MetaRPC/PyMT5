# ポジションを開けるか確認 (`can_open_position`)

> **Sugar メソッド:** 指定したパラメータでポジションを開けるかどうかを検証します。

**API 情報:**

* **メソッド:** `sugar.can_open_position(symbol, volume)`
* **戻り値:** (can_open: bool, reason: str) のタプル
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |
| `volume` | `float` | はい | - | ポジションのロット数 |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `Tuple[bool, str]` | 第 1 要素: 開ける場合は True、それ以外は False。第 2 要素: 理由の文字列（"OK" またはエラーの説明） |

---

## 🏛️ 基本事項

**機能:**

- 実際の発注前に注文を検証します
- 証拠金の要件を確認します
- シンボルの利用可能性を確認します
- ロット数の制約を確認します
- 理由付きの検証結果を返します

**主な動作:**

- 現在の ASK 価格で BUY 注文をシミュレートします
- 実際には注文を発注しません
- MT5 の order_check 関数を使用します
- タプル (success, message) を返します
- リターンコード 0 = OK
- 0 以外のコード = 検証失敗

---

## ⚡ 内部の仕組み

```
MT5Sugar.can_open_position()
    ↓ 呼び出し
MT5Service.get_symbol_tick(symbol)
    ↓ MrpcMqlTradeRequest を作成（ASK での BUY）
    ↓ OrderCheckRequest にラップ
    ↓ 呼び出し
MT5Service.check_order(request)
    ↓ 呼び出し
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 ターミナルが注文を検証
    ↓ (returned_code, comment) を返す
```

**呼び出しチェーン:**

1. Sugar は現在価格のために Service.get_symbol_tick() を呼び出します
2. Sugar は BUY 注文で MrpcMqlTradeRequest を作成します
3. Sugar はリクエストを OrderCheckRequest にラップします
4. Sugar は Service.check_order() を呼び出します
5. Service は Account.order_check() へ転送します
6. Account は gRPC の注文チェックリクエストを送信します
7. ターミナルは注文パラメータを検証します
8. コードとコメントを持つ結果を返します
9. Sugar はタプル (success: bool, reason: str) を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## 使用するタイミング

**`can_open_position()` を使う場面:**
- 発注前に注文を検証する
- 証拠金の利用可能性を確認する
- 取引システムの事前チェック
- エラー防止
- 安全な取引アプリケーションを構築する

**使わない場面:**
- 注文が成功すると既に確信している
- パフォーマンスが重要（呼び出しが 1 回増える）
- 注文検証が冗長
- デモ口座でテスト中

---

## 🔗 例

### 例 1: オープン前に検証する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # 開けるか確認
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"検証に合格: {reason}")

        # 安全にオープンできる
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"オープンした注文: {ticket}")
    else:
        print(f"ポジションを開けません: {reason}")

# 出力:
# 検証に合格: OK
# オープンした注文: 123456789
```

### 例 2: 取引前に証拠金を確認する

```python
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

    # 大きなポジションを開きたい
    desired_volume = 10.0

    # 可能か確認
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lots を開けません: {reason}")

        # より小さいサイズを試す
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"{volume} lots を開けます")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"オープン: {ticket}")
                break
    else:
        print(f"{desired_volume} lots を全量開けます")

# 出力:
# 10.0 lots を開けません: Check failed: code=1
# 2.0 lots を開けます
# オープン: 123456789
```

### 例 3: 複数のシンボルを検証する

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 複数のシンボルを確認
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("どのシンボルが取引可能か確認:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\n取引可能 ({len(tradable)}): {tradable}")
    print(f"取引不可 ({len(not_tradable)}): {not_tradable}")
```

---

## よくある落とし穴

**落とし穴 1: 詳細なエラーメッセージを期待する**
```python
# エラー: 理由の文字列はあまり説明的でないことがあります
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # 単に "Check failed: code=1" かもしれません
```

**解決策:** 個別の条件を別々に確認します
```python
# 証拠金を個別に確認
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"証拠金が不足: ${margin_needed:.2f} 必要、${free_margin:.2f} 保有")
```

**落とし穴 2: 検証が成功を保証すると思い込む**
```python
# 検証に合格しても注文は失敗する可能性があります
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # チェックと実行の間に市場状況が変わる可能性があります
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # それでも失敗する可能性があります
```

**解決策:** 注文エラーを処理します
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"検証に合格したが注文が失敗: {e}")
```

**落とし穴 3: BUY 注文のみを検証する**
```python
# can_open_position は BUY 注文のみを確認します
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# しかし SELL を開きたいかもしれません
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**解決策:** 検証は証拠金の点では方向に依存しません
```python
# 証拠金の目的では、BUY/SELL の検証は同様です
# ロット数と証拠金の要件は同じです
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # どちらの方向でも機能するはずです
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## プロのヒント

**ヒント 1: 安全な取引ラッパー**
```python
async def safe_buy_market(sugar, symbol, volume):
    """検証付きで BUY ポジションを開きます。"""
    # まず検証
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # ポジションを開く
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# 使用例
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"オープン: {ticket}")
except ValueError as e:
    print(f"エラー: {e}")
```

**ヒント 2: 取引可能な最大ロット数を見つける**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """開ける最大ロット数を見つけます。"""
    volume = start_volume

    # 最大値を二分探索
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # 半分を試す
        volume = volume / 2

    return 0.01  # 最小

# 使用例
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"最大ロット数: {max_vol} lots")
```

**ヒント 3: 取引前の検証チェックリスト**
```python
async def validate_trade(sugar, symbol, volume):
    """完全な取引検証。"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # チェック 1: シンボルが存在する
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "シンボルが利用できません"

    # チェック 2: ポジションを開ける
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"検証に失敗: {reason}"

    # チェック 3: 証拠金の確認
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"証拠金が不足: ${margin_needed:.2f} 必要、${free_margin:.2f} 利用可能"

    return checks, "すべてのチェックに合格"

# 使用例
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"検証: {message}")
print(f"チェック: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 関連項目

- [calculate_required_margin](calculate_required_margin.md) - 必要な証拠金を計算
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 利用可能な証拠金を確認
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY ポジションをオープン
- [calculate_position_size](calculate_position_size.md) - 安全なポジションサイズを計算
