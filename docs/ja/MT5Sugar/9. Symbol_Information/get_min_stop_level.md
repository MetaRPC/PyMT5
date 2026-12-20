# 最小ストップレベルを取得 (`get_min_stop_level`)

> **Sugar メソッド:** Stop Loss と Take Profit に許される最小距離を points で返します。

**API 情報:**

* **メソッド:** `sugar.get_min_stop_level(symbol)`
* **戻り値:** 最小ストップレベル（points、整数）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | 最小ストップレベル（points。0 は制限なしを意味します） |

---

## 🏛️ 基本事項

**機能:**

- 価格と SL/TP の間に許される最小距離を取得します
- 値を points で返します（pips ではありません）
- SL/TP の配置を検証するために使用します
- ブローカーが定義する制限です

**主な動作:**

- 最小制限がなければ 0 を返します
- 値は points です（EURUSD: 1 point = 0.00001）
- 同じ最小値が SL と TP の両方に適用されます
- オープン価格ではなく現在価格から測定されます
- これに違反すると取引が拒否されます

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_min_stop_level()
    ↓ 呼び出し
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ 呼び出し
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 ターミナル
    ↓ 最小ストップレベルを返す
```

**呼び出しチェーン:**

1. Sugar は SYMBOL_TRADE_STOPS_LEVEL プロパティを指定して Service.get_symbol_integer() を呼び出します
2. Service は Account.symbol_info_integer() へ転送します
3. Account はプロパティの enum を付けて gRPC リクエストを送信します
4. ターミナルはシンボルの最小ストップレベルを取得します
5. points の整数値を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 使用するタイミング

**`get_min_stop_level()` を使う場面:**

- 注文発注前に SL/TP を検証する
- 安全な SL/TP 距離を計算する
- 注文検証ロジックを構築する
- 自動取引でのエラー防止
- SL/TP をブローカーの要件に合わせて調整する

**使わない場面:**

- ブローカーに制限がない（いずれにせよ 0 を返します）
- すでに最小レベルを知っている
- 注文で SL/TP を使用していない
- SL/TP なしの成行注文のみを行う

---

## 🔗 例

### 例 1: 最小ストップレベルを確認する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 最小ストップレベルを取得
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: 最小ストップレベルの制限なし")
    else:
        print(f"{symbol}: 最小ストップレベル = {min_level} points")

        # points を価格に変換するためにシンボル情報を取得
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"最小 SL/TP 距離: {min_distance:.{info.digits}f}")

# 出力:
# EURUSD: 最小ストップレベル = 20 points
# 最小 SL/TP 距離: 0.00020
```

### 例 2: 注文前に SL/TP を検証する

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 現在価格と最小レベルを取得
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 価格から 10 points の希望 SL
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # 検証
    if min_level > 0 and desired_sl_points < min_level:
        print(f"エラー: SL が価格に近すぎます")
        print(f"希望: {desired_sl_points} points")
        print(f"最小: {min_level} points")

        # 最小値に調整
        adjusted_sl = bid - (min_level * info.point)
        print(f"調整後の SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL の検証に合格しました")

        # 注文を安全に発注できる
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# 出力:
# エラー: SL が価格に近すぎます
# 希望: 10 points
# 最小: 20 points
# 調整後の SL: 1.08412
```

### 例 3: 安全な SL/TP 計算ツール

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 要件を取得
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # ユーザーは 50 pips の SL/TP を希望
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # 最小値と照合
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_pips} から {actual_points/10} pips に調整しました（ブローカーの最小）")

    # BUY 注文の SL/TP を計算
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"エントリー: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # 注文を発注
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"発注した注文: {ticket}")
```

---

## よくある落とし穴

**落とし穴 1: points と pips を混同する**
```python
# エラー: min_level は pips ではなく points です
min_level = await sugar.get_min_stop_level("EURUSD")
# 2（pips）ではなく 20（points）を返します

# 20 points ではなく 20 pips 離して SL を設定する
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # 間違い！ 離れすぎ
```

**解決策:** points を直接使用します
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# 正しい: min_level はすでに points です
sl = bid - (min_level * info.point)
```

**落とし穴 2: ゼロを確認しない**
```python
# 最小値が常に存在すると思い込む
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 を返す場合、最小値は不要です
# 検証ロジックが失敗する可能性があります
if desired_points < min_level:  # min_level=0 なら常に False
    print("近すぎます")
```

**解決策:** 明示的にゼロを確認します
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"近すぎます。最小は {min_level} points です")
```

**落とし穴 3: 現在価格ではなくオープン価格を使用する**
```python
# エラー: 最小値はオープン価格ではなく現在価格から測定されます
open_price = 1.08500
sl = open_price - (min_level * info.point)

# 現在価格が動いた場合、この SL は最小値に違反する可能性があります
```

**解決策:** 常に現在の市場価格を使用します
```python
# BUY ポジションの場合（BID と照合）
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL ポジションの場合（ASK と照合）
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## プロのヒント

**ヒント 1: SL/TP 検証ヘルパー**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP が最小距離の要件を満たすか検証します。"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # 制限なし

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL を確認
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL が近すぎます: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP を確認
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP が近すぎます: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# 使用例
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**ヒント 2: 最小値に自動調整する**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP が最小要件を満たすようにします。"""
    min_level = await sugar.get_min_stop_level(symbol)

    # 希望値と最小値の大きい方を使用
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"{desired_points} から {actual_points} points に調整しました（ブローカーの最小）")

    return actual_points

# 使用例
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**ヒント 3: points を価格に変換するヘルパー**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """最小距離を確保しながら SL/TP 価格を計算します。"""
    # 最小値を取得して調整
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# 使用例
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"エントリー: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 関連項目

- [get_symbol_info](get_symbol_info.md) - point 値を含むシンボルパラメータを取得
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP 付きで BUY をオープン
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - ポジションの SL/TP を変更
