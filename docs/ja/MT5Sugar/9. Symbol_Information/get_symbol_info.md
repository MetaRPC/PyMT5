# シンボル情報を取得 (`get_symbol_info`)

> **Sugar メソッド:** シンボルの完全な取引パラメータを返します。

**API 情報:**

* **メソッド:** `sugar.get_symbol_info(symbol)`
* **戻り値:** 取引パラメータを持つ `SymbolInfo` データクラス
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |

---

## 戻り値

以下のフィールドを持つ `SymbolInfo` データクラス:

| フィールド | 型 | 説明 |
|-------|------|-------------|
| `name` | `str` | シンボル名 |
| `bid` | `float` | 現在の BID 価格 |
| `ask` | `float` | 現在の ASK 価格 |
| `spread` | `int` | 現在の Spread（points） |
| `digits` | `int` | 価格の小数桁数 |
| `point` | `float` | 最小価格変動（EURUSD は 0.00001） |
| `volume_min` | `float` | 最小ロット数 |
| `volume_max` | `float` | 最大ロット数 |
| `volume_step` | `float` | ロット数の刻み（例: 0.01） |
| `contract_size` | `float` | 契約サイズ（標準 forex は 100,000） |

**発生する例外:**

- シンボルが見つからない場合は `ValueError`

---

## 🏛️ 基本事項

**機能:**

- シンボルの完全なパラメータを 1 回の呼び出しで取得します
- 構造化された SymbolInfo オブジェクトを返します
- 複数の個別呼び出しより効率的です
- 現在価格と取引制約を含みます

**主な動作:**

- シンボルが存在しない場合は ValueError を発生させます
- 現在価格（bid/ask）を返します
- 検証用のロット数制約を含みます
- 証拠金/pip 計算用の契約サイズ

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_symbol_info()
    ↓ 呼び出し
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ 呼び出し
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 ターミナル
    ↓ 10 個の主要フィールドを SymbolInfo に抽出
```

**呼び出しチェーン:**

1. Sugar はシンボルフィルタを指定して Service.get_symbol_params_many() を呼び出します
2. Service は Account.symbol_params_many() へ転送します
3. Account はターミナルへ gRPC リクエストを送信します
4. Sugar は SymbolParams から 10 個の主要フィールドを抽出します
5. SymbolInfo データクラスを返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo データクラス: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 使用するタイミング

**`get_symbol_info()` を使う場面:**

- 複数のシンボルパラメータが必要
- 取引前にロット数を検証する
- pip 値を計算する
- 正しい digits で価格をフォーマットする
- 取引制約を確認する

**使わない場面:**

- 現在価格だけが必要（`get_bid()`/`get_ask()` を使用）
- 1 つのパラメータだけが必要（専用メソッドを使用）
- すべてのシンボルが必要（`get_all_symbols()` を使用）

---

## 🔗 例

### 例 1: 基本的なシンボル情報

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD の情報を取得
    info = await sugar.get_symbol_info("EURUSD")

    print(f"シンボル: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"桁数: {info.digits}")
    print(f"Point: {info.point}")
    print(f"ロット数の範囲: {info.volume_min} - {info.volume_max}")
    print(f"ロット数の刻み: {info.volume_step}")
    print(f"契約サイズ: {info.contract_size}")

# 出力:
# シンボル: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# 桁数: 5
# Point: 0.00001
# ロット数の範囲: 0.01 - 100.0
# ロット数の刻み: 0.01
# 契約サイズ: 100000.0
```

### 例 2: ロット数の検証

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # シンボル情報を取得
    info = await sugar.get_symbol_info(symbol)

    # ロット数を検証
    if desired_volume < info.volume_min:
        print(f"ロット数が小さすぎます（最小: {info.volume_min}）")
    elif desired_volume > info.volume_max:
        print(f"ロット数が大きすぎます（最大: {info.volume_max}）")
    elif (desired_volume % info.volume_step) != 0:
        # 最も近い刻みに丸める
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"ロット数を調整: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # これで安全に取引できる
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### 例 3: pip 値を計算する

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 1 lot あたりの pip 値を計算
    # forex の場合: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} の pip 値（1 lot）:")
    print(f"  Point: {info.point}")
    print(f"  契約サイズ: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot の場合
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: 1 pip あたり ${pip_value_mini:.2f}")

# 出力:
# EURUSD の pip 値（1 lot）:
#   Point: 1e-05
#   契約サイズ: 100000.0
#   1 pip = $10.00
#   0.1 lot: 1 pip あたり $1.00
```

---

## よくある落とし穴

**落とし穴 1: ValueError を処理しない**
```python
# エラー: シンボルが存在しない
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**解決策:** try-except で囲むか、先に確認します
```python
# まず存在するか確認
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**落とし穴 2: 古い価格を使用する**
```python
# SymbolInfo の価格はスナップショットです
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid と info.ask は 60 秒前のものです！
```

**解決策:** 情報を更新するか、get_bid()/get_ask() を使用します
```python
# 現在価格には専用メソッドを使用
current_bid = await sugar.get_bid("EURUSD")

# またはシンボル情報を更新
info = await sugar.get_symbol_info("EURUSD")
```

**落とし穴 3: point と pip を混同する**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = 最小価格変動（0.00001）
# Pip = 10 points（0.0001）

# points から pips を計算
spread_pips = info.spread / 10  # points を pips に変換
```

---

## プロのヒント

**ヒント 1: 価格を正しくフォーマットする**
```python
info = await sugar.get_symbol_info("EURUSD")

# フォーマットに digits を使用
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"価格: {formatted}")  # 1.08432（小数 5 桁）
```

**ヒント 2: ロット数を検証して調整する**
```python
def adjust_volume(desired, info):
    """ロット数をシンボルの制約に調整します。"""
    # 最小/最大にクランプ
    volume = max(info.volume_min, min(desired, info.volume_max))

    # 刻みに丸める
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**ヒント 3: シンボル情報をキャッシュする**
```python
# 頻繁に使用するシンボルをキャッシュ
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """キャッシュ付きでシンボル情報を取得します。"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# キャッシュした情報を使用
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 関連項目

- [get_all_symbols](get_all_symbols.md) - 利用可能なすべてのシンボルを一覧表示
- [is_symbol_available](is_symbol_available.md) - シンボルが存在するか確認
- [get_symbol_digits](get_symbol_digits.md) - 小数桁数のみを取得
- [get_min_stop_level](get_min_stop_level.md) - 最小 SL/TP 距離を取得
