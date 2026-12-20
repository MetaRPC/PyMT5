# MT5Account - Account Information - 개요

> 계좌 잔고, equity, 증거금, 레버리지, 통화 및 기타 계좌 속성. 계좌 상태에 접근하기 위한 적합한 API를 고를 때 이 페이지를 사용하세요.

## 📁 여기에 있는 것

* **[account_summary](./account_summary.md)** - **모든 계좌 정보**를 한 번에(잔고, equity, 레버리지, 크레딧, 서버 시간 등). **권장**
* **[account_info_double](./account_info_double.md)** - 계좌의 **단일 double 값**(잔고, equity, 증거금, 수익, 크레딧, 증거금 유지율 등).
* **[account_info_integer](./account_info_integer.md)** - 계좌의 **단일 정수 값**(login, 레버리지, trade mode, limit 주문, trade allowed 등).
* **[account_info_string](./account_info_string.md)** - 계좌의 **단일 문자열 값**(이름, 서버, 통화, 회사).

---

## 📚 단계별 튜토리얼

코드를 한 줄씩 분석한 자세한 설명을 원하시나요? 다음 가이드를 확인하세요:

* **[account_summary - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 쉬운 설명

* **account_summary** - 전체 계좌 스냅샷(잔고, equity, 레버리지, 통화 등)을 위한 **원스톱 솔루션**.
* **account_info_double** - 잔고나 증거금만 필요할 때 **숫자 속성 하나**를 가져옵니다.
* **account_info_integer** - login 번호나 레버리지 같은 **정수 속성 하나**를 가져옵니다.
* **account_info_string** - 계좌 이름이나 통화 같은 **텍스트 속성 하나**를 가져옵니다.

> 일반 규칙: **전체 스냅샷**이 필요하면 `account_summary()`; **특정 값 하나**가 필요하면 `account_info_*`(double/integer/string).

---

## 빠른 선택

| 필요한 것                                            | 사용                      | 반환                       | 주요 입력                           |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 전체 계좌 스냅샷(모든 값)                            | `account_summary`         | AccountSummaryData         | *(없음)*                            |
| 단일 숫자 값(잔고, equity, 증거금 등)                | `account_info_double`     | 단일 `float`               | 속성 enum(BALANCE, EQUITY 등)       |
| 단일 정수 값(login, 레버리지 등)                     | `account_info_integer`    | 단일 `int`                 | 속성 enum(LOGIN, LEVERAGE 등)       |
| 단일 텍스트 값(이름, 통화, 서버 등)                  | `account_info_string`     | 단일 `str`                 | 속성 enum(NAME, CURRENCY 등)        |

---

## ℹ️ 상호 참조 및 주의사항

* **증거금 유지율** - 백분율로 얻으려면 `account_info_double(ACCOUNT_MARGIN_LEVEL)`을 사용하세요.
* **여유 증거금** - 사용 가능한 증거금을 얻으려면 `account_info_double(ACCOUNT_MARGIN_FREE)`를 사용하세요.
* **account_summary**는 기본 정보(잔고, equity, 레버리지)를 포함합니다. 증거금은 `account_info_double`을 사용하세요.
* **account_info_*** 메서드는 속성 하나만 필요할 때 더 가볍습니다.
* **통화** - 수익 계산 방식에 영향을 줍니다. 항상 계좌 통화를 확인하세요.
* **레버리지** - 증거금 요건을 결정합니다. 레버리지가 높을수록 = 필요한 증거금이 줄어듭니다.
* **데드라인/타임아웃** - async 호출에 적절한 데드라인을 설정하는 것을 잊지 마세요.

---

## 🟢 최소 예제

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# 전체 계좌 스냅샷 가져오기
summary = await account.account_summary()

print(f"잔고: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"레버리지: 1:{summary.account_leverage}")
```

```python
# 단일 속성 가져오기 - 계좌 잔고
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"잔고: ${balance:.2f}")
```

```python
# 계좌 레버리지 가져오기
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"레버리지: 1:{leverage}")
```

```python
# 계좌 통화 가져오기
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"통화: {currency}")
```

```python
# 계좌 상태 확인
summary = await account.account_summary()

# 증거금 유지율 가져오기(account_summary에는 증거금이 포함되지 않아 별도 호출 필요)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] 증거금 유지율이 위험합니다!")
elif margin_level < 200:
    print("[WARNING] 증거금 유지율 낮음")
else:
    print("[OK] 증거금 유지율 양호")
```

```python
# 거래 전 계좌 검증
summary = await account.account_summary()

# 트레이딩 허용 여부 확인
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("이 계좌에서는 트레이딩이 비활성화되어 있습니다")

# 최소 잔고 확인
if summary.account_balance < 100:
    raise ValueError(f"잔고가 너무 낮습니다: ${summary.account_balance:.2f}")

print(f"[OK] 계좌가 거래 준비됨")
print(f"   잔고: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   레버리지: 1:{summary.account_leverage}")
```

```python
# 실시간으로 계좌 equity 모니터링
async def monitor_equity(interval: float = 5.0):
    """N초마다 equity를 모니터링합니다"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"미실현 P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# 로깅을 위한 모든 계좌 세부 정보 가져오기
async def log_account_details():
    """종합적인 계좌 정보를 기록합니다"""
    summary = await account.account_summary()

    # 추가 증거금 정보 가져오기
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"계좌 세부 정보")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"이름:           {summary.account_user_name}")
    print(f"브로커:         {summary.account_company_name}")
    print(f"모드:           {mode}")
    print(f"통화:           {summary.account_currency}")
    print(f"레버리지:       1:{summary.account_leverage}")
    print(f"")
    print(f"잔고:           ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"크레딧:         ${summary.account_credit:,.2f}")
    print(f"여유 증거금:    ${free_margin:,.2f}")
    print(f"증거금 유지율:  {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 함께 보기

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 심볼/시장 데이터 가져오기
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - 포지션 및 주문 관리
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 거래 실행 및 관리
