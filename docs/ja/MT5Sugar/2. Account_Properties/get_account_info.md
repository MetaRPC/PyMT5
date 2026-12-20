# 口座情報を取得する (`get_account_info`)

> **Sugar メソッド:** 完全な口座情報を構造化されたデータクラスとして返します。

**API 情報:**

* **メソッド:** `sugar.get_account_info()`
* **戻り値:** 10個のフィールドを持つ `AccountInfo` データクラス
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | 完全な口座情報 |

**AccountInfo のフィールド:**

- `login` (int) - 口座番号
- `balance` (float) - 口座残高
- `equity` (float) - 現在の equity
- `profit` (float) - 変動 P/L
- `margin` (float) - 使用証拠金
- `free_margin` (float) - 余剰証拠金
- `margin_level` (float) - 証拠金維持率（%）
- `leverage` (int) - 口座のレバレッジ
- `currency` (str) - 口座の通貨
- `company` (str) - ブローカー名

---

## 🏛️ 基本事項

* **概要:** すべての口座データを一度に取得する単一のメソッドです。
* **必要な理由:** 10 以上の個別メソッドを呼び出すより効率的です。
* **利点:** 複数のリクエストではなく、1回の API 呼び出しで済みます。

---

## ⚡ 内部動作

```
MT5Sugar.get_account_info()
    ↓ 呼び出し
MT5Service.get_account_summary()
    ↓ 複数を呼び出し
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf（内部で5回の呼び出し）
AccountHelperService + AccountInformationService
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** サービスを呼び出し、結果を AccountInfo データクラスでラップします
2. **Service レイヤー:** 内部で5回の gRPC 呼び出しを行い、AccountSummary を返します
3. **Account レイヤー:** account_summary() と4回の account_info_double() 呼び出しを組み合わせます
4. **結果:** 完全な口座のスナップショットを1つのデータクラスで取得

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用するタイミング

**口座ダッシュボード** - すべての口座指標を表示する

**リスクチェック** - 複数のパラメータを一度に検証する

**ログ記録** - 完全な口座状態を記録する

**意思決定** - 取引ロジックのためにすべてのデータにアクセスする

**効率化** - 複数の個別呼び出しを置き換える

---

## 🔗 使用例

### 1) すべての口座データを一度に取得する

```python
info = await sugar.get_account_info()

print(f"口座:      {info.login}")
print(f"残高:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"利益:       ${info.profit:+.2f}")
print(f"余剰証拠金:  ${info.free_margin:.2f}")
print(f"証拠金維持率: {info.margin_level:.2f}%")
print(f"レバレッジ:     1:{info.leverage}")
print(f"通貨:     {info.currency}")
```

---

### 2) 効率的な方法と非効率的な方法

```python
# 非効率的 - 6回の個別呼び出し
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# 効率的 - 1回の呼び出しですべてを取得
info = await sugar.get_account_info()
# アクセス: info.balance、info.equity、info.margin など
```

---

### 3) 完全な口座ヘルスチェック

```python
info = await sugar.get_account_info()

print("=" * 50)
print("口座の健全性レポート")
print("=" * 50)
print(f"ブローカー:        {info.company}")
print(f"口座:       {info.login}")
print(f"通貨:      {info.currency}")
print(f"レバレッジ:      1:{info.leverage}")
print("-" * 50)
print(f"残高:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"損益:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"使用証拠金:   ${info.margin:>12,.2f}")
print(f"余剰証拠金:   ${info.free_margin:>12,.2f}")
print(f"証拠金維持率:  {info.margin_level:>11.2f}%")
print("=" * 50)

# 健全性の評価
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "低証拠金"
else:
    status = "HEALTHY"

print(f"ステータス: {status}")
```

---

## 関連メソッド

**個別のゲッター（効率は劣る）:**

* `get_balance()` - 残高のみ
* `get_equity()` - equity のみ
* `get_margin()` - 証拠金のみ
* `get_free_margin()` - 余剰証拠金のみ
* `get_margin_level()` - 証拠金維持率のみ
* `get_floating_profit()` - 変動 P/L のみ

**ベストプラクティス:**

```python
# 1～2個の値が必要な場合:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 3個以上の値が必要な場合:
info = await sugar.get_account_info()
# info.balance、info.equity、info.margin などを使用
```

---

## よくある落とし穴

### 1) 1回で済むのに複数回呼び出す

```python
# 誤り - 無駄が多い
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4回の個別 gRPC ラウンドトリップ！

# 正しい - 効率的
info = await sugar.get_account_info()
# 1回の呼び出しで、すべてのフィールドにアクセス
```

### 2) データクラスを適切に使用しない

```python
# 誤り - 既にあるものを作り直している
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# info を直接使用すればよい！

# 正しい - データクラスをそのまま使用
info = await sugar.get_account_info()
print(f"残高: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## プロのヒント

1. **ダッシュボードに使用する** - 完全な口座状態の表示に最適です

2. **効率化のためにキャッシュする** - 複数のフィールドが必要な場合は、一度呼び出して再利用します

3. **データクラスの利点** - 型ヒント、IDE でのオートコンプリート

4. **証拠金の健全性を確認する** - リスク監視には `margin_level` と `free_margin` を使用します

5. **単一呼び出しの利点** - 複数の個別メソッド呼び出しより効率的です

---

## 📚 関連項目

- [get_balance](get_balance.md) - 現在の口座残高を取得する
- [get_equity](get_equity.md) - equity を取得する（残高 + 変動 P/L）
- [get_margin](get_margin.md) - 使用証拠金を取得する
