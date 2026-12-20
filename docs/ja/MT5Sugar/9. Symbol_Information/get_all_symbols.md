# すべてのシンボルを取得 (`get_all_symbols`)

> **Sugar メソッド:** 利用可能なすべての取引シンボルの完全なリストを返します。

**API 情報:**

* **メソッド:** `sugar.get_all_symbols()`
* **戻り値:** シンボル名のリスト（文字列）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 入力パラメータ

パラメータは不要です。

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `List[str]` | 利用可能なすべてのシンボル名のリスト（例: ["EURUSD", "GBPUSD", ...]） |

---

## 🏛️ 基本事項

**機能:**

- ブローカーで利用可能なすべてのシンボルの完全なリストを取得します
- ページネーションによる最適化された一括取得を使用します
- 1 ページあたり 100 シンボルを返します
- 個別のシンボルクエリより効率的です

**主な動作:**

- ページネーションを自動的に処理します
- すべてのシンボルを返します（表示中のものだけではありません）
- 1 回のリクエストで 100 シンボルを取得します
- 数百のシンボルを返す場合があります
- シンボル名のみを返します（完全な情報ではありません）

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_all_symbols()
    ↓ ページネーションでループ（1 ページあたり 100 件）
    ↓ 呼び出し
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ 呼び出し
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 ターミナル
    ↓ SymbolParams からシンボル名を抽出
```

**呼び出しチェーン:**

1. Sugar はページネーションループを開始します（page=1、size=100）
2. Sugar はフィルタなしで Service.get_symbol_params_many() を呼び出します
3. Service は Account.symbol_params_many() へ転送します
4. Account はターミナルへ gRPC リクエストを送信します
5. Sugar は各 SymbolParams から name を抽出します
6. すべてのシンボルを取得するまでページネーションを続けます
7. シンボル名の完全なリストを返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 使用するタイミング

**`get_all_symbols()` を使う場面:**

- シンボル選択 UI を構築する
- すべてのシンボルから機会をスキャンする
- シンボルリストを検証する
- 利用可能な銘柄を調べる
- シンボルのオートコンプリート機能

**使わない場面:**

- 特定のシンボルだけが必要（ハードコードする）
- forex ペアだけが必要（絞り込みの手法を使用）
- 完全なシンボル情報が必要（`get_symbol_info()` を使用）
- 1 つのシンボルが存在するか確認する（`is_symbol_available()` を使用）

---

## 🔗 例

### 例 1: 利用可能なすべてのシンボルを一覧表示する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのシンボルを取得
    symbols = await sugar.get_all_symbols()

    print(f"利用可能なシンボルの合計: {len(symbols)}")
    print(f"最初の 10 シンボル: {symbols[:10]}")

# 出力:
# 利用可能なシンボルの合計: 358
# 最初の 10 シンボル: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### 例 2: forex ペアのみを見つける

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのシンボルを取得
    all_symbols = await sugar.get_all_symbols()

    # 一般的な forex の通貨コード
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex ペアを絞り込み（両方の通貨が一般的なリストに含まれる）
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"forex ペア: {len(forex_pairs)}")
    print(forex_pairs)

# 出力:
# forex ペア: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### 例 3: 特定のシンボルを検索する

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # すべてのシンボルを取得
    all_symbols = await sugar.get_all_symbols()

    # 金のシンボルを見つける
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"金のシンボル: {gold_symbols}")

    # EUR ペアを見つける
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR ペア ({len(eur_pairs)}): {eur_pairs}")

    # 暗号資産を見つける
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"暗号資産: {crypto}")
```

---

## よくある落とし穴

**落とし穴 1: 結果がソート済みだと思い込む**
```python
# シンボルはアルファベット順でないことがあります
symbols = await sugar.get_all_symbols()
# 順序はブローカーのレスポンスに依存します
```

**解決策:** 必要なら手動でソートします
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**落とし穴 2: 結果をキャッシュしない**
```python
# すべてのシンボルを繰り返し取得すると遅くなります
for i in range(10):
    symbols = await sugar.get_all_symbols()  # 遅い！
    # シンボルで何か処理する
```

**解決策:** リストをキャッシュします
```python
# 一度だけ取得
symbols_cache = await sugar.get_all_symbols()

# キャッシュしたリストを使用
for i in range(10):
    # symbols_cache を使用
    pass
```

**落とし穴 3: すべてのシンボルが取引可能だと思い込む**
```python
# すべてのシンボルが現在取引可能とは限りません
symbols = await sugar.get_all_symbols()

# 一部は無効または制限されている可能性があります
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # 失敗する可能性があります！
```

**解決策:** まずシンボルが取引可能か確認します
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # 利用可能性を確認
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # これで安全に取引できる
        pass
```

---

## プロのヒント

**ヒント 1: TTL 付きでシンボルをキャッシュする**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """1 時間のキャッシュでシンボルを取得します。"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# 使用例
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**ヒント 2: シンボルをタイプ別にグループ化する**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """シンボルをカテゴリにグループ化します。"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['貴金属'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['暗号資産'].append(symbol)
        elif len(symbol) == 6:  # おそらく forex
            groups['Forex'].append(symbol)
        else:
            groups['その他'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} シンボル")
```

**ヒント 3: シンボルのオートコンプリートを作成する**
```python
async def autocomplete_symbol(prefix: str):
    """シンボル名をオートコンプリートします。"""
    all_symbols = await sugar.get_all_symbols()

    # 一致するものを見つける
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # 上位 10 件の一致を返す

# 使用例
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 関連項目

- [get_symbol_info](get_symbol_info.md) - 完全なシンボルパラメータを取得
- [is_symbol_available](is_symbol_available.md) - シンボルが存在するか確認
- [get_symbol_digits](get_symbol_digits.md) - シンボルの小数桁数を取得
