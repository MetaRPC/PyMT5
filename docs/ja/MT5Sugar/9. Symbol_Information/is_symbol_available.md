# シンボルが利用可能か確認 (`is_symbol_available`)

> **Sugar メソッド:** 取引シンボルが存在し、利用可能かどうかを確認します。

**API 情報:**

* **メソッド:** `sugar.is_symbol_available(symbol)`
* **戻り値:** シンボルが存在するかどうかを示すブール値
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 確認する取引シンボル（例: "EURUSD"） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `bool` | シンボルが存在し利用可能な場合は `True`、それ以外は `False` |

---

## 🏛️ 基本事項

**機能:**

- シンボルがブローカーに存在するか確認します
- シンボルが現在利用可能か検証します
- 取引前の高速な検証
- ブール値（True/False）を返します

**主な動作:**

- シンボルが存在しなければ False を返します
- シンボルが無効の場合は False を返します
- シンボル名は大文字小文字を区別します
- 高速な単一クエリ（一括ではありません）
- シンボルが取引可能かは確認しません（存在するかのみ）

---

## ⚡ 内部の仕組み

```
MT5Sugar.is_symbol_available()
    ↓ 呼び出し
MT5Service.symbol_exist(symbol)
    ↓ 呼び出し
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 ターミナル
    ↓ (exists: bool, _) を返す
```

**呼び出しチェーン:**

1. Sugar はシンボル名を指定して Service.symbol_exist() を呼び出します
2. Service は Account.symbol_exist() へ転送します
3. Account はターミナルへ gRPC リクエストを送信します
4. ターミナルはシンボルが存在するか確認します
5. タプル (exists: bool, unknown) を返します
6. Sugar は exists のブール値を抽出して返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## 使用するタイミング

**`is_symbol_available()` を使う場面:**

- 取引前にユーザー入力を検証する
- 情報を取得する前にシンボルの存在を確認する
- 取引ループでのエラー防止
- 設定内のシンボル検証
- 安全な取引アプリケーションを構築する

**使わない場面:**

- シンボルが存在すると既に分かっている（確認をスキップ）
- 完全なシンボル情報が必要（`get_symbol_info()` を使用）
- すべてのシンボルを一覧表示する（`get_all_symbols()` を使用）
- シンボルがハードコードされ、有効と分かっている

---

## 🔗 例

### 例 1: 取引前にシンボルを検証する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # シンボルが存在するか確認
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} は利用可能です")

        # 安全に取引できる
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"発注した注文: {ticket}")
    else:
        print(f"{symbol} はこのブローカーでは利用できません")

# 出力:
# EURUSD は利用可能です
# 発注した注文: 123456789
```

### 例 2: ユーザー入力を検証する

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ユーザーがシンボルを指定
    user_symbol = input("シンボルを入力してください: ").upper()

    # 検証
    if not await sugar.is_symbol_available(user_symbol):
        print(f"エラー: '{user_symbol}' は利用できません")
        print("シンボル名を確認してもう一度お試しください")
        return

    # 有効なシンボルで続行
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# やり取りの例:
# シンボルを入力してください: FAKEUSD
# エラー: 'FAKEUSD' は利用できません
# シンボル名を確認してもう一度お試しください
```

### 例 3: シンボルリストを検証する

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

    # ユーザーのウォッチリスト
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # すべてのシンボルを検証
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"有効なシンボル ({len(valid_symbols)}): {valid_symbols}")
    print(f"無効なシンボル ({len(invalid_symbols)}): {invalid_symbols}")

# 出力:
# 有効なシンボル (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# 無効なシンボル (1): ['FAKEUSD']
```

---

## よくある落とし穴

**落とし穴 1: 大文字小文字の区別**
```python
# エラー: symbol の大文字小文字は重要です
exists = await sugar.is_symbol_available("eurusd")
# ブローカーが "EURUSD" を使用している場合は False を返します
```

**解決策:** 常に大文字を使用します
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**落とし穴 2: 利用可能 = 取引可能だと思い込む**
```python
# シンボルは存在するが、今すぐ取引できるとは限りません
if await sugar.is_symbol_available("EURUSD"):
    # シンボルは存在するが、以下の可能性があります:
    # - 市場がクローズ
    # - 取引が無効
    # - 証拠金不足
    await sugar.buy_market("EURUSD", volume=0.1)  # それでも失敗する可能性があります
```

**解決策:** 取引エラーは別途処理します
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"取引に失敗しました: {e}")
```

**落とし穴 3: すべての操作の前に確認する**
```python
# 冗長な確認
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # すでに検証します

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # これも検証します
```

**解決策:** 一度確認してから続行します
```python
# 単一の検証
if await sugar.is_symbol_available("EURUSD"):
    # 以降のすべての呼び出しは機能します
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## プロのヒント

**ヒント 1: フォールバック付きで検証する**
```python
async def get_symbol_with_fallback(primary, fallback):
    """プライマリのシンボルを試し、利用できなければフォールバックします。"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} が利用できないため、{fallback} を使用します")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# 使用例
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**ヒント 2: 一括検証のヘルパー**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """複数のシンボルを効率的に検証します。"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# 使用例
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"有効: {valid}")
print(f"無効: {invalid}")
```

**ヒント 3: 安全なシンボル取得**
```python
async def get_symbol_info_safe(symbol: str):
    """存在確認付きでシンボル情報を取得します。"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# 使用例
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"取得した情報: {info.name}")
except ValueError as e:
    print(f"エラー: {e}")
```

---

## 📚 関連項目

- [get_symbol_info](get_symbol_info.md) - 完全なシンボル情報を取得
- [get_all_symbols](get_all_symbols.md) - 利用可能なすべてのシンボルを一覧表示
- [get_symbol_digits](get_symbol_digits.md) - 小数桁数を取得
