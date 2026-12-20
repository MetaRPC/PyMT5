# MT5Account - Account Information - 概要

> 口座の残高、Equity、証拠金、レバレッジ、通貨、その他の口座プロパティ。口座の状態にアクセスするための適切なAPIを選ぶには、このページを使ってください。

## 📁 ここにあるもの

* **[account_summary](./account_summary.md)** - **すべての口座情報**を一度に取得 (残高、Equity、レバレッジ、クレジット、サーバー時刻など)。**推奨**
* **[account_info_double](./account_info_double.md)** - 口座からの**単一のdouble値** (残高、Equity、証拠金、利益、クレジット、証拠金維持率など)。
* **[account_info_integer](./account_info_integer.md)** - 口座からの**単一の整数値** (login、レバレッジ、トレードモード、limit orders、トレード許可など)。
* **[account_info_string](./account_info_string.md)** - 口座からの**単一の文字列値** (名前、サーバー、通貨、会社)。

---

## 📚 ステップバイステップのチュートリアル

行ごとのコード解説付きの詳しい説明が欲しいですか? こちらのガイドを参照してください:

* **[account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 平易な言葉で

* **account_summary** - 完全な口座スナップショット (残高、Equity、レバレッジ、通貨など) のための**ワンストップショップ**。
* **account_info_double** - 残高や証拠金だけが必要なときに**1つの数値プロパティ**を取得。
* **account_info_integer** - login番号やレバレッジのような**1つの整数プロパティ**を取得。
* **account_info_string** - 口座名や通貨のような**1つのテキストプロパティ**を取得。

> 目安: **完全なスナップショット**が必要なら `account_summary()`、**特定の1つの値**が必要なら `account_info_*` (double/integer/string)。

---

## クイック選択

| 必要なもの                                           | 使用                      | 返り値                     | 主な入力                            |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 完全な口座スナップショット (すべての値)              | `account_summary`         | AccountSummaryData         | *(なし)*                            |
| 1つの数値 (残高、Equity、証拠金など)                 | `account_info_double`     | 単一の `float`             | プロパティenum (BALANCE、EQUITYなど) |
| 1つの整数値 (login、レバレッジなど)                  | `account_info_integer`    | 単一の `int`               | プロパティenum (LOGIN、LEVERAGEなど) |
| 1つのテキスト値 (名前、通貨、サーバーなど)           | `account_info_string`     | 単一の `str`               | プロパティenum (NAME、CURRENCYなど) |

---

## ℹ️ 相互参照と注意点

* **証拠金維持率** - パーセンテージとして取得するには `account_info_double(ACCOUNT_MARGIN_LEVEL)` を使用。
* **余剰証拠金** - 利用可能な証拠金を取得するには `account_info_double(ACCOUNT_MARGIN_FREE)` を使用。
* **account_summary** は基本情報 (残高、Equity、レバレッジ) を含みます。証拠金には `account_info_double` を使用してください。
* **account_info_*** メソッドは、1つのプロパティだけが必要な場合はより軽量です。
* **通貨** は利益の計算方法に影響します。常に口座通貨を確認してください。
* **レバレッジ** は証拠金要件を決定します。レバレッジが高いほど必要な証拠金は少なくなります。
* **期限/タイムアウト** - 非同期呼び出しには適切な期限を設定することを忘れないでください。

---

## 🟢 最小限のスニペット

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# 完全な口座スナップショットを取得
summary = await account.account_summary()

print(f"残高: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"レバレッジ: 1:{summary.account_leverage}")
```

```python
# 単一のプロパティを取得 - 口座残高
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"残高: ${balance:.2f}")
```

```python
# 口座レバレッジを取得
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"レバレッジ: 1:{leverage}")
```

```python
# 口座通貨を取得
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"通貨: {currency}")
```

```python
# 口座の健全性を確認
summary = await account.account_summary()

# 証拠金維持率を取得 (account_summaryは証拠金を含まないため、別の呼び出しが必要)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] 証拠金維持率が危険です!")
elif margin_level < 200:
    print("[WARNING] 証拠金維持率が低い")
else:
    print("[OK] 証拠金維持率は健全です")
```

```python
# 取引前に口座を検証
summary = await account.account_summary()

# 取引が許可されているか確認
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("この口座では取引が無効になっています")

# 最低残高を確認
if summary.account_balance < 100:
    raise ValueError(f"残高が低すぎます: ${summary.account_balance:.2f}")

print(f"[OK] 口座は取引の準備ができました")
print(f"   残高: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   レバレッジ: 1:{summary.account_leverage}")
```

```python
# 口座Equityをリアルタイムで監視
async def monitor_equity(interval: float = 5.0):
    """N秒ごとにEquityを監視する"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"含み P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# ログ用にすべての口座詳細を取得
async def log_account_details():
    """包括的な口座情報をログに記録する"""
    summary = await account.account_summary()

    # 追加の証拠金情報を取得
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"口座詳細")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"名前:           {summary.account_user_name}")
    print(f"ブローカー:     {summary.account_company_name}")
    print(f"モード:         {mode}")
    print(f"通貨:           {summary.account_currency}")
    print(f"レバレッジ:     1:{summary.account_leverage}")
    print(f"")
    print(f"残高:           ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"クレジット:     ${summary.account_credit:,.2f}")
    print(f"余剰証拠金:     ${free_margin:,.2f}")
    print(f"証拠金維持率:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 関連項目

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - シンボル/マーケットデータを取得
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - ポジションと注文を管理
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 取引の発注と管理
