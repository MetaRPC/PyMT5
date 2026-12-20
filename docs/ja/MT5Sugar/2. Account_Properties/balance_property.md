# 残高プロパティ (`balance`)

> **非同期プロパティ:** `get_balance()` の代替構文です。

**API 情報:**

* **プロパティ:** `await sugar.balance`
* **戻り値:** 現在の残高（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## プロパティシグネチャ

```python
@property
async def balance(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `balance` | `float` | 現在の口座残高 |

---

## 🏛️ 基本事項

* **概要:** 残高を取得するための Python プロパティ構文です。
* **使う理由:** `get_balance()` よりもすっきりとした、より Python らしい構文です。
* **違い:** `await sugar.balance` と `await sugar.get_balance()` はどちらも同一です。

---

## ⚡ 内部動作

```
await sugar.balance
    ↓ 内部で呼び出し
sugar.get_balance()
    ↓ 呼び出し
MT5Service.get_account_summary()
    ↓ 呼び出し
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 ターミナル
```

**処理の流れ:**

1. **プロパティ:** `get_balance()` メソッドに転送します
2. **同じチェーン:** `get_balance()` を直接呼び出すのと同一です

**関連ファイル:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## 使用するタイミング

**よりすっきりした構文** - プロパティ形式を好む場合

**素早いアクセス** - 残高確認のためのより短いコード

**Python らしいコード** - より自然な Python 構文

---

## 🔗 使用例

### 1) プロパティ構文とメソッド構文

```python
# プロパティを使用（よりすっきり）
balance = await sugar.balance
print(f"残高: ${balance:.2f}")

# メソッドを使用（従来型）
balance = await sugar.get_balance()
print(f"残高: ${balance:.2f}")

# どちらも同一です
```

---

### 2) 式の中で使用する

```python
# プロパティ構文のほうがすっきり見える
if await sugar.balance < 1000:
    print("残高が少ない")

# メソッド構文との比較
if await sugar.get_balance() < 1000:
    print("残高が少ない")
```

---

### 3) 複数のプロパティをまとめて使用する

```python
# プロパティを使うと非常にすっきりする
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"残高: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"利益:  ${profit:+.2f}")
```

---

## 関連プロパティ

**その他の非同期プロパティ:**

* `equity` - 現在の equity
* `margin` - 使用証拠金
* `free_margin` - 余剰証拠金
* `margin_level` - 証拠金維持率（%）
* `profit` - 変動損益

**同等のメソッド:**

* `get_balance()` - 同じ結果、異なる構文
* `get_account_info()` - すべての口座データを一度に取得

---

## よくある落とし穴

### 1) await の忘れ

```python
# 誤り - await がない
balance = sugar.balance  # コルーチンを返します！

# 正しい - プロパティには常に await を付ける
balance = await sugar.balance
```

### 2) プロパティの設定を試みる

```python
# 誤り - プロパティは読み取り専用です
sugar.balance = 10000  # 許可されていません！

# プロパティは読み取り専用です
balance = await sugar.balance  # 正しい
```

---

## プロのヒント

1. **スタイルを選ぶ** - プロパティ対メソッド - どちらも同一に動作します

2. **非同期であることに変わりはない** - メソッドと同様にプロパティにも await が必要です

3. **読み取り専用** - プロパティで値を設定することはできません

4. **IDE のサポート** - プロパティはオートコンプリートに表示されます

5. **get_account_info() を使用する** - 複数の値を取得する場合はより効率的です

---

## 📚 関連項目

- [get_balance](get_balance.md) - メソッド形式での残高へのアクセス
- [get_equity](get_equity.md) - equity を取得する（残高 + 変動 P/L）
