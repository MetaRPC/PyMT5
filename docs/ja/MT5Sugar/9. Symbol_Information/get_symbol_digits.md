# シンボルの小数桁数を取得 (`get_symbol_digits`)

> **Sugar メソッド:** シンボル価格の小数点以下の桁数を返します。

**API 情報:**

* **メソッド:** `sugar.get_symbol_digits(symbol)`
* **戻り値:** 小数点以下の桁数（整数）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | 小数点以下の桁数（例: EURUSD は 5、USDJPY は 3、XAUUSD は 2） |

---

## 🏛️ 基本事項

**機能:**

- シンボル価格の小数精度を取得します
- 価格のフォーマットに不可欠です
- 価格計算に使用します
- ブローカー固有の値です

**主な動作:**

- forex メジャーは通常 5 桁（EURUSD: 1.08432）
- JPY ペアは通常 3 桁（USDJPY: 149.385）
- 貴金属は通常 2 桁（XAUUSD: 2043.50）
- 適切な価格表示に必要です
- 丸め計算に使用します

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_symbol_digits()
    ↓ 呼び出し
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ 呼び出し
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 ターミナル
    ↓ digits 値を返す
```

**呼び出しチェーン:**

1. Sugar は SYMBOL_DIGITS プロパティを指定して Service.get_symbol_integer() を呼び出します
2. Service は Account.symbol_info_integer() へ転送します
3. Account はプロパティの enum を付けて gRPC リクエストを送信します
4. ターミナルはシンボルの digits 値を取得します
5. 整数（小数点以下の桁数）を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 使用するタイミング

**`get_symbol_digits()` を使う場面:**

- 表示用に価格をフォーマットする
- 価格を有効な精度に丸める
- 価格差を計算する
- 価格の値をログに記録する
- 価格入力の検証を構築する

**使わない場面:**

- すでに SymbolInfo がある（info.digits を使用）
- 桁数が既知のハードコードされたシンボル
- 正確なフォーマットが不要
- ロット数を扱う（価格ではない）

---

## 🔗 例

### 例 1: 価格を正しくフォーマットする

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # digits を取得
        digits = await sugar.get_symbol_digits(symbol)

        # 現在価格を取得
        bid = await sugar.get_bid(symbol)

        # 正しい精度でフォーマット
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} 桁)")

# 出力:
# EURUSD: 1.08432 (5 桁)
# USDJPY: 149.385 (3 桁)
# XAUUSD: 2043.50 (2 桁)
```

### 例 2: 価格を有効な精度に丸める

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ユーザーがカスタム価格を計算
    calculated_price = 1.084567890123  # 小数が多すぎる

    # 有効な精度を取得
    digits = await sugar.get_symbol_digits(symbol)

    # 有効な精度に丸める
    valid_price = round(calculated_price, digits)

    print(f"計算値: {calculated_price}")
    print(f"丸め後 ({digits} 桁): {valid_price:.{digits}f}")

    # これで注文に安全に使用できる
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# 出力:
# 計算値: 1.084567890123
# 丸め後 (5 桁): 1.08457
```

### 例 3: pip 値を計算する

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 2 つの価格を取得
    price1 = 1.08432
    price2 = 1.08567

    # pip サイズを判定するために digits を取得
    digits = await sugar.get_symbol_digits(symbol)

    # 差を計算
    diff = abs(price2 - price1)

    # digits に基づいて pips に変換
    if digits == 5 or digits == 3:
        # 5 桁価格: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4 桁価格: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} 桁):")
    print(f"価格 1: {price1:.{digits}f}")
    print(f"価格 2: {price2:.{digits}f}")
    print(f"差: {pips:.1f} pips")

# 出力:
# EURUSD (5 桁):
# 価格 1: 1.08432
# 価格 2: 1.08567
# 差: 13.5 pips
```

---

## よくある落とし穴

**落とし穴 1: digits をハードコードする**
```python
# エラー: digits はブローカーによって異なることがあります
price = 1.08432
formatted = f"{price:.5f}"  # 5 桁を想定

# 一部のブローカーでは機能しますが、他では失敗します
```

**解決策:** 常に動的に取得します
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**落とし穴 2: digits と point を混同する**
```python
# エラー: digits != point 値
digits = await sugar.get_symbol_digits("EURUSD")  # 5 を返す

# これは point（0.00001）と同じではありません
point = 10 ** -digits  # 0.00001 ✓
```

**解決策:** point には SymbolInfo を使用します
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**落とし穴 3: 間違った小数点記号を使用する**
```python
# システムのロケールがカンマを使用する可能性があります
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # 一部のロケールでは "1,08432" と表示されることがあります

# MT5 はカンマではなくドットを期待します
```

**解決策:** ドット記号を強制します
```python
# MT5 には常にドットを使用
formatted = f"{price:.{digits}f}".replace(',', '.')

# または明示的なフォーマットを使用
formatted = "{:.{}f}".format(price, digits)
```

---

## プロのヒント

**ヒント 1: 価格フォーマットのヘルパー**
```python
async def format_price(sugar, symbol, price):
    """シンボルに正しい精度で価格をフォーマットします。"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# 使用例
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**ヒント 2: 価格の検証**
```python
async def validate_price_precision(sugar, symbol, price):
    """価格が有効な精度を持つか確認します。"""
    digits = await sugar.get_symbol_digits(symbol)

    # 有効な精度に丸める
    rounded = round(price, digits)

    # 変化したか確認
    if rounded != price:
        print(f"警告: 価格 {price} を {rounded:.{digits}f} に丸めました")
        return rounded

    return price

# 使用例
price = 1.084567890  # 小数が多すぎる
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**ヒント 3: 複数シンボルの価格テーブル**
```python
async def price_table(sugar, symbols):
    """複数のシンボルのフォーマットされた価格を表示します。"""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# 使用例
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# 出力:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 関連項目

- [get_symbol_info](get_symbol_info.md) - 完全なシンボル情報を取得（digits を含む）
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - 現在の BID 価格を取得
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - 現在の ASK 価格を取得
