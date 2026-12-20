# 口座の Equity を取得する (`get_equity`)

> **Sugar メソッド:** 現在の equity（残高 + 変動 P/L）を1行で返します。

**API 情報:**

* **メソッド:** `sugar.get_equity()`
* **戻り値:** 現在の equity（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_equity(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `equity` | `float` | 現在の equity（残高 + 変動利益） |

---

## 🏛️ 基本事項

* **概要:** オープンポジションの変動損益を含む現在の口座価値です。
* **必要な理由:** リアルタイムの口座価値、証拠金維持率の計算、リスク管理に使用します。
* **計算式:** Equity = 残高 + 変動利益 - 変動損失

---

## ⚡ 内部動作

```
MT5Sugar.get_equity()
    ↓ 呼び出し
MT5Service.get_account_summary()
    ↓ 呼び出し
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** シンプルな非同期メソッドが equity フィールドを抽出します
2. **Service レイヤー:** AccountSummary データクラスを返します
3. **Account レイヤー:** ターミナルへの gRPC 呼び出し
4. **結果:** 残高 + すべてのオープンポジションの P/L

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用するタイミング

**リスク管理** - 証拠金維持率と利用可能な資金を計算する

**ポジション監視** - リアルタイムの口座価値を追跡する

**ストップアウトの防止** - マージンコールを避けるために equity を監視する

**パフォーマンス追跡** - オープン取引を含む口座全体の価値を確認する

**取引前** - 新しいポジションに十分な equity があることを検証する

---

## 🔗 使用例

### 1) 基本的な使い方

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# 出力: Equity: $10250.50
```

---

### 2) 残高と equity を比較する

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"残高:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"変動 P/L: ${floating_pl:+.2f}")

# 出力:
# 残高:      $10000.00
# Equity:       $10250.50
# 変動 P/L: +$250.50
```

---

### 3) 証拠金維持率を監視する

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"証拠金:        ${margin:.2f}")
    print(f"証拠金維持率:  {margin_level:.2f}%")

    if margin_level < 100:
        print("警告: 証拠金維持率が低いです！")
```

---

## 関連メソッド

**口座価値のメソッド:**

* `get_balance()` - オープンポジションを含まない残高
* `get_floating_profit()` - オープンポジションからの P/L のみ
* `get_margin()` - 使用証拠金
* `get_margin_level()` - 証拠金維持率（%）
* `get_account_info()` - すべての口座データを一度に取得

**重要な違い:**
```python
# 残高: 開始時の資金 + 決済済みの取引
balance = await sugar.get_balance()

# Equity: 残高 + 変動 P/L（実態の確認）
equity = await sugar.get_equity()

# その差があなたのオープンポジションの P/L です
floating = equity - balance
```

---

## よくある落とし穴

### 1) 証拠金チェックに equity ではなく残高を使用する

```python
# 誤り - 残高はオープンポジションを反映しません
balance = await sugar.get_balance()
if balance < 1000:
    print("資金不足")  # 間違っている可能性があります！

# 正しい - equity は実際の口座価値を示します
equity = await sugar.get_equity()
if equity < 1000:
    print("資金不足")  # 正確なチェック
```

### 2) 変動損失を考慮しない

```python
# 誤り - 残高だけを確認している
balance = await sugar.get_balance()
print(f"保有額: ${balance:.2f}")  # ポジションが損失中だと誤解を招きます

# 正しい - 実態を知るには equity を確認する
equity = await sugar.get_equity()
print(f"実際の価値: ${equity:.2f}")  # 本当の状況を示します
```

---

## プロのヒント

1. **Equity が実態** - 現在の口座価値には常に equity を使用します

2. **証拠金維持率の計算式** - (Equity / Margin) * 100

3. **ストップアウトの監視** - 証拠金維持率がしきい値（通常20～50%）を下回ると、ブローカーはポジションを決済します

4. **get_account_info() を使用する** - equity、残高、証拠金をすべて一度に取得します

5. **equity の変化を追跡する** - パフォーマンスを測定するために equity を経時的に監視します

---

## 📚 関連項目

- [get_balance](get_balance.md) - 現在の口座残高を取得する
- [get_floating_profit](get_floating_profit.md) - 現在の変動損益を取得する
- [get_margin_level](get_margin_level.md) - 証拠金維持率を取得する
