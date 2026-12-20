# 証拠金維持率を取得する (`get_margin_level`)

> **Sugar メソッド:** 証拠金維持率（Equity/Margin × 100）を1行で返します。

**API 情報:**

* **メソッド:** `sugar.get_margin_level()`
* **戻り値:** 証拠金維持率（`float`、パーセント）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| *なし* | - | パラメータは不要 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `margin_level` | `float` | 証拠金維持率（%） |

---

## 🏛️ 基本事項

* **概要:** equity と使用証拠金の比率をパーセントで表したものです。
* **必要な理由:** 口座の健全性を監視し、マージンコールを回避します。
* **計算式:** 証拠金維持率 = (Equity / 使用証拠金) × 100

---

## ⚡ 内部動作

```
MT5Sugar.get_margin_level()
    ↓ 呼び出し
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ 呼び出し
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** ACCOUNT_MARGIN_LEVEL 定数を指定してサービスを呼び出します
2. **Service レイヤー:** 証拠金維持率プロパティをリクエストします
3. **Account レイヤー:** ターミナルへの gRPC 呼び出し
4. **結果:** MT5 が事前に計算した証拠金維持率

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用するタイミング

**リスク監視** - 口座の安全性を継続的に確認する

**ストップアウトの防止** - 強制的なポジション決済を回避する

**ポジション管理** - ポジションを決済または縮小するタイミングを決める

**取引の制限** - 最低証拠金維持率のしきい値を設定する

**自動化システム** - 水準に応じてアラートやアクションをトリガーする

---

## 🔗 使用例

### 1) 基本的な証拠金維持率の確認

```python
margin_level = await sugar.get_margin_level()
print(f"証拠金維持率: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: 証拠金維持率が低い")
# 出力: 証拠金維持率: 450.00%
```

---

### 2) リスクに基づくポジション管理

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: ストップアウトが迫っています！")
    # 損失中のポジションを決済
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: エクスポージャーを減らしてください")
    # ポジションの50%を決済
elif margin_level > 500:
    print("取引して安全です")
```

---

### 3) 完全な証拠金ダッシュボード

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("証拠金の健全性ダッシュボード")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"使用証拠金:   ${margin:>10,.2f}")
print(f"余剰証拠金:   ${free_margin:>10,.2f}")
print(f"証拠金維持率:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"ステータス: {status}")
```

---

## 関連メソッド

**証拠金分析のメソッド:**

* `get_equity()` - 口座全体の価値
* `get_margin()` - 使用証拠金
* `get_free_margin()` - 利用可能な証拠金
* `get_balance()` - 口座残高
* `get_account_info()` - すべての口座データを一度に取得

**証拠金維持率の理解:**
```python
# 手動計算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# または MT5 から直接取得
margin_level = await sugar.get_margin_level()

# 両方とも一致するはずです
```

---

## よくある落とし穴

### 1) 証拠金維持率のしきい値を理解していない

```python
# 誤り - ブローカーの制限を知らない
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("ポジションを決済する必要があります")  # 手遅れです！

# 正しい - 早めに行動する
if margin_level < 200:
    print("今すぐエクスポージャーを減らしてください")
elif margin_level < 100:
    print("CRITICAL: ただちにポジションを決済してください")
```

### 2) 証拠金ゼロのケースを無視する

```python
# 誤り - ポジションがないときにゼロ除算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0 の場合エラー！

# 正しい - get_margin_level() を使用するか、先に確認する
margin_level = await sugar.get_margin_level()
# または確認を加えて手動で:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## プロのヒント

1. **ブローカーのしきい値** - 一般的なストップアウト水準: 20～50%、マージンコール: 80～100%

2. **継続的に監視する** - ライブ取引では数分ごとに確認します

3. **アラートを設定する** - 200%、150%、100%で警告をトリガーします

4. **早めに行動する** - マージンコールを待たず、200%でポジションを減らします

5. **ゼロ = ポジションなし** - オープンポジションがない場合、証拠金維持率は0です

---

## 📚 関連項目

- [get_margin](get_margin.md) - 使用証拠金を取得する
- [get_free_margin](get_free_margin.md) - 取引に利用可能な証拠金を取得する
- [get_equity](get_equity.md) - equity を取得する（残高 + 変動 P/L）
