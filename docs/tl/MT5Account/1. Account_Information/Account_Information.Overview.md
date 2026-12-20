# MT5Account - Impormasyon ng Account - Pangkalahatang-ideya

> Balance, equity, margin, leverage, currency, at iba pang property ng account. Gamitin ang pahinang ito para pumili ng tamang API sa pag-access ng estado ng account.

## 📁 Ano ang makikita rito

* **[account_summary](./account_summary.md)** - **lahat ng info ng account** sa isang tawag (balance, equity, leverage, credit, server time, atbp.). **INIREREKOMENDA**
* **[account_info_double](./account_info_double.md)** - **isang double value** mula sa account (balance, equity, margin, profit, credit, margin level, atbp.).
* **[account_info_integer](./account_info_integer.md)** - **isang integer value** mula sa account (login, leverage, trade mode, limit order, trade allowed, atbp.).
* **[account_info_string](./account_info_string.md)** - **isang string value** mula sa account (name, server, currency, company).

---

## 📚 Tutorial nang sunud-sunod

Gusto mo ng detalyadong paliwanag na may code line-by-line? Tingnan ang mga gabay na ito:

* **[account_summary - Paano gumagana](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Paano gumagana](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Paano gumagana](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Paano gumagana](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Sa madaling salita

* **account_summary** — **one-stop shop** para sa buong snapshot ng account (balance, equity, leverage, currency, atbp.).
* **account_info_double** — kunin ang **isang numeric property** kapag balance o margin lang ang kailangan mo.
* **account_info_integer** — kunin ang **isang integer property** tulad ng login number o leverage.
* **account_info_string** — kunin ang **isang text property** tulad ng pangalan ng account o currency.

> Rule of thumb: kailangan mo ng **buong snapshot** — `account_summary()`; kailangan mo ng **isang partikular na value** — `account_info_*` (double/integer/string).

---

## Mabilisang pagpili

| Kung kailangan mo ng                                 | Gamitin                     | Nagbabalik                  | Pangunahing input                           |
| ---------------------------------------------------- | --------------------------- | --------------------------- | ------------------------------------------- |
| Buong snapshot ng account (lahat ng value)           | `account_summary`           | AccountSummaryData          | *(wala)*                                    |
| Isang numeric value (balance, equity, margin, atbp.) | `account_info_double`       | Isang `float`               | Property enum (BALANCE, EQUITY, atbp.)      |
| Isang integer value (login, leverage, atbp.)         | `account_info_integer`      | Isang `int`                 | Property enum (LOGIN, LEVERAGE, atbp.)       |
| Isang text value (name, currency, server, atbp.)     | `account_info_string`       | Isang `str`                 | Property enum (NAME, CURRENCY, atbp.)        |

---

## ℹ️ Mga kaugnay na tala at karaniwang bitag

* **Margin Level** — gamitin ang `account_info_double(ACCOUNT_MARGIN_LEVEL)` para makuha ito bilang porsyento.
* **Free Margin** — gamitin ang `account_info_double(ACCOUNT_MARGIN_FREE)` para sa available na margin.
* Kasama sa **account_summary** ang pangunahing info (balance, equity, leverage); para sa margin gamitin ang `account_info_double`.
* Mas magaan ang mga method na **account_info_*** kung isang property lang ang kailangan mo.
* **Currency** — nakakaapekto sa pagkalkula ng profit; palaging suriin ang currency ng account.
* **Leverage** — tumutukoy sa margin requirement — mas mataas ang leverage, mas mababa ang margin na kailangan.
* **Deadline/timeout** — huwag kalimutang mag-set ng angkop na deadline para sa async call.

---

## 🟢 Maikling halimbawa

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Kunin ang buong snapshot ng account
summary = await account.account_summary()

print(f"Balance: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Kunin ang isang property — balance ng account
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Balance: ${balance:.2f}")
```

```python
# Kunin ang leverage ng account
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leverage: 1:{leverage}")
```

```python
# Kunin ang currency ng account
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Currency: {currency}")
```

```python
# Suriin ang kalusugan ng account
summary = await account.account_summary()

# Kunin ang margin level (hindi kasama sa account_summary, kailangan ng hiwalay na tawag)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Kritikal ang margin level!")
elif margin_level < 200:
    print("[WARNING] Mababa ang margin level")
else:
    print("[OK] Malusog ang margin level")
```

```python
# I-validate ang account bago mag-trade
summary = await account.account_summary()

# Suriin kung pinapayagan ang trading
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Naka-disable ang trading sa account na ito")

# Suriin ang minimum na balance
if summary.account_balance < 100:
    raise ValueError(f"Masyadong mababa ang balance: ${summary.account_balance:.2f}")

print(f"[OK] Handa nang mag-trade ang account")
print(f"   Balance: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leverage: 1:{summary.account_leverage}")
```

```python
# Subaybayan ang equity ng account nang real-time
async def monitor_equity(interval: float = 5.0):
    """Subaybayan ang equity tuwing N segundo"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Kunin ang lahat ng detalye ng account para sa logging
async def log_account_details():
    """I-log ang komprehensibong impormasyon ng account"""
    summary = await account.account_summary()

    # Karagdagang info sa margin
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"DETALYE NG ACCOUNT")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Name:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mode:           {mode}")
    print(f"Currency:       {summary.account_currency}")
    print(f"Leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"Balance:        ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Credit:         ${summary.account_credit:,.2f}")
    print(f"Free Margin:    ${free_margin:,.2f}")
    print(f"Margin Level:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Tingnan din

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) — data ng symbol/market
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) — pamamahala ng posisyon at order
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) — paglagay at pamamahala ng trade