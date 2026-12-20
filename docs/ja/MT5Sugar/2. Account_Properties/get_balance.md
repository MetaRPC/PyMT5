# 口座残高を取得する (`get_balance`)

> **Sugar メソッド:** 現在の口座残高を1行で返します。

**API 情報:**

* **メソッド:** `sugar.get_balance()`
* **戻り値:** 現在の残高（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_balance(self) -> float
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

* **概要:** 口座残高を取得します。オープンポジションを考慮する前に持っている資金です。
* **必要な理由:** 利用可能な資金を確認し、リスク額を計算し、取引前に検証します。
* **妥当性チェック:** 残高 <= Equity（equity は変動 P/L を含みます）。

---

## ⚡ 内部動作

このメソッドは3層アーキテクチャの動作を示しています。

```
MT5Sugar.get_balance()
    ↓ 呼び出し
MT5Service.get_account_summary()
    ↓ 呼び出し
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** パラメータのないシンプルな非同期メソッド
2. **Service レイヤー:** `account_summary()` を呼び出し、AccountSummary データクラスから `balance` フィールドを抽出します
3. **Account レイヤー:** MT5 ターミナルに gRPC 呼び出しを行い、protobuf Data オブジェクトを返します
4. **結果:** そのまま使用できるクリーンな float 値

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用するタイミング

**取引前** - 十分な資金があるかを確認する

**リスク計算** - 残高に基づいてポジションサイズを計算する

**監視** - 口座の価値を追跡する

**レポート作成** - 口座レポートを生成する

**検証** - 取引に十分な資金があることを確認する

---

## 🔗 使用例

### 1) 基本的な使い方

```python
balance = await sugar.get_balance()
print(f"残高: ${balance:.2f}")
# 出力: 残高: $10000.00
```

---

### 2) 取引前の確認

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("取引に十分な残高がありません")
    return

print("残高は十分です - 取引を続行します")
```

---

### 3) リスク額を計算する

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"残高:     ${balance:.2f}")
print(f"リスク (2%):   ${risk_amount:.2f}")

# より良い方法: calculate_position_size() を使用する
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"ロットサイズ:    {lot_size:.2f}")
```

---

## 関連メソッド

**その他の残高関連メソッド:**

* `get_equity()` - 残高 + 変動 P/L
* `get_margin()` - 使用証拠金
* `get_free_margin()` - 取引に利用可能な証拠金
* `get_floating_profit()` - 現在の変動損益
* `get_account_info()` - すべての口座データを一度に取得

**推奨パターン:**

```python
# get_balance、get_equity などを個別に呼び出す代わりに:
account_info = await sugar.get_account_info()
# これで balance、equity、margin、free_margin、profit などが得られます
```

---

## よくある落とし穴

### 1) 残高と Equity の混同

```python
# 誤り - Equity が必要なときに残高を使用
balance = await sugar.get_balance()  # オープンポジションを含みません！

# 正しい - 口座全体の価値には Equity を使用
equity = await sugar.get_equity()  # 変動 P/L を含みます
```

### 2) await を使用しない

```python
# 誤り - await を忘れている
balance = sugar.get_balance()  # float ではなくコルーチンを返します！

# 正しい - 非同期メソッドには常に await を付ける
balance = await sugar.get_balance()
```

---

## プロのヒント

1. **get_account_info() を使用する** - 複数のメソッドを呼び出すより効率的です

2. **リスク計算には残高を** - ポジションサイズの計算には（equity ではなく）残高を使用します

3. **取引前に確認する** - 常に十分な残高を確認します

4. **変化を追跡する** - 残高を監視してパフォーマンスを測定します

5. **Equity が実態** - 残高は履歴上の値で、Equity は現在の値です

---

## 📚 関連項目

- [get_equity](get_equity.md) - equity を取得する（残高 + 変動 P/L）
- [get_account_info](get_account_info.md) - すべての口座データを一度に取得
