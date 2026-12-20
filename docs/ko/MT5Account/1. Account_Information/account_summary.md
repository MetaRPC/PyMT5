# 전체 계좌 요약 가져오기

> **Request:** 단일 호출로 **모든 필수 속성**을 담은 전체 계좌 스냅샷(잔고, equity, 레버리지, 통화, 서버 시간 등).

**API 정보:**

* **저수준 API:** `MT5Account.account_summary(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `AccountSummary` (`mt5-term-api-account-helper.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **저수준 클라이언트(생성됨):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 한 번의 호출로 모든 필수 속성을 담은 전체 계좌 스냅샷을 가져옵니다.
* **왜 필요한가.** 여러 계좌 속성(잔고, equity, 레버리지 등)을 가져오는 가장 효율적인 방법입니다.
* **언제 사용하는가.** 일반적인 계좌 정보에는 이것을 사용하세요. `account_info_*` 메서드는 단일 특정 속성에만 사용하세요.

---

## 🎯 목적

종합적인 계좌 정보를 가져올 때 사용합니다:

* 계좌 개요를 가져오는 **권장** 메서드
* 한 번의 호출로 잔고, equity, 크레딧 가져오기
* 계좌 login, 이름, 서버, 회사 확인
* 레버리지 및 trade mode(demo/real) 가져오기
* 계좌 통화 가져오기
* UTC 오프셋과 함께 서버 시간 가져오기
* 효율적 - 여러 호출 대신 한 번의 왕복

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [account_summary - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## 메서드 시그니처

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**요청 메시지:**

```protobuf
message AccountSummaryRequest {
  // 비어 있음 - 파라미터 필요 없음
}
```

**응답 메시지:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                       |

**property_id 필요 없음** - 이 메서드는 사용 가능한 모든 속성을 반환합니다.

**데드라인 옵션:**

```python
from datetime import datetime, timedelta, timezone

# 1. 데드라인 사용(권장)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. 취소 이벤트 사용
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. 데드라인 없음(설정된 경우 기본 타임아웃 사용)
summary = await account.account_summary()
```

---

## ⬆️ 출력 - `AccountSummaryData`

| 필드                                   | 타입                        | Python 타입 | 설명                                                 |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | 계좌 번호                                            |
| `account_balance`                      | `double`                    | `float`     | 예치 통화 기준 계좌 잔고                             |
| `account_equity`                       | `double`                    | `float`     | 계좌 equity(잔고 + 미실현 손익)                      |
| `account_user_name`                    | `string`                    | `str`       | 계좌 소유자 이름                                     |
| `account_leverage`                     | `int64`                     | `int`       | 계좌 레버리지(예: 1:100의 경우 100)                 |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | trade mode: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | 브로커/회사 이름                                     |
| `account_currency`                     | `string`                    | `str`       | 계좌 통화(USD, EUR 등)                               |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | 현재 서버 시간                                       |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | UTC로부터의 서버 시간대 오프셋(분)                   |
| `account_credit`                       | `double`                    | `float`     | 예치 통화 기준 계좌 크레딧                           |
| `account_margin`                       | `double`                    | `float`     | 현재 사용된 증거금(예치 통화)                        |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | UTC로부터의 서버 시간대 오프셋(초)                   |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | UTC 기준 현재 서버 시간                              |
| `account_margin_free`                  | `double`                    | `float`     | 사용 가능한 여유 증거금(예치 통화)                   |
| `account_margin_level`                 | `double`                    | `float`     | 백분율 기준 증거금 유지율                            |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | 증거금 계산 모드                                     |
| `account_trade_allowed`                | `bool`                      | `bool`      | 계좌에서 트레이딩이 허용되는지 여부                  |
| `account_trade_expert`                 | `bool`                      | `bool`      | Expert Advisor 트레이딩이 허용되는지 여부            |
| `terminal_connected`                   | `bool`                      | `bool`      | 터미널이 서버에 연결되어 있는지 여부                 |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | 터미널에서 트레이딩이 허용되는지 여부                |

**반환 값:** 메서드는 모든 필드에 속성으로 접근할 수 있는 `AccountSummaryData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** 표에는 가독성을 위해 단순화된 상수 이름이 표시됩니다.
> Python 코드에서는 account_helper 모듈의 전체 enum 경로를 사용하세요.

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | demo 계좌 |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | contest 계좌 |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | real 계좌 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 상수 접근
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# 계좌 모드 확인
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("real 계좌 - 주의하세요!")
```

---

## 🧩 참고 및 팁

* **권장 메서드:** 계좌 정보를 가져오는 가장 효율적인 방법입니다. 여러 번의 `account_info_*` 호출 대신 사용하세요.
* **자동 재연결:** 모든 `MT5Account` 메서드에는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **연결 필요:** 이 메서드를 사용하기 전에 `connect_by_host_port()` 또는 `connect_by_server_name()`를 호출해야 합니다.
* **증거금 정보 포함:** 이 메서드는 이미 `account_margin`, `account_margin_free`, `account_margin_level`(그리고 `account_margin_mode`)을 반환합니다 — 이에 대해 별도의 `account_info_double()` 호출이 필요 없습니다.
* **서버 시간:** `server_time` 필드는 protobuf Timestamp입니다 - `.ToDatetime()` 또는 `.seconds`로 변환하세요.

---

## 🔗 사용 예제

### 1) 전체 계좌 요약 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # 계좌 인스턴스 생성
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # 먼저 연결
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 데드라인 설정
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 요약 가져오기
        summary = await account.account_summary(deadline=deadline)

        # 필드 접근
        print(f"계좌 요약:")
        print(f"  Login: {summary.account_login}")
        print(f"  이름: {summary.account_user_name}")
        print(f"  잔고: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  크레딧: ${summary.account_credit:.2f}")
        print(f"  통화: {summary.account_currency}")
        print(f"  레버리지: 1:{summary.account_leverage}")
        print(f"  브로커: {summary.account_company_name}")

        # trade mode
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  모드: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 포맷된 계좌 정보 출력

```python
async def print_account_info(account: MT5Account):
    """보기 좋게 포맷된 계좌 정보를 출력합니다"""
    summary = await account.account_summary()

    # 계좌 유형 결정
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 미실현 P/L 계산
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"계좌 정보")
    print(f"{'='*60}")
    print(f"계좌:     #{summary.account_login} ({summary.account_user_name})")
    print(f"유형:        {mode}")
    print(f"브로커:      {summary.account_company_name}")
    print(f"통화:    {summary.account_currency}")
    print(f"레버리지:    1:{summary.account_leverage}")
    print(f"")
    print(f"잔고:     ${summary.account_balance:,.2f}")
    print(f"크레딧:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"미실현:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# 사용:
await print_account_info(account)
```

### 3) 계좌 상태 확인

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    종합적인 계좌 상태 확인.

    반환:
        상태 지표와 status를 담은 딕셔너리
    """
    summary = await account.account_summary()

    # 지표 계산
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # 상태 결정
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # 상태 평가
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"계좌 상태: {status}")
    print(f"  잔고: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# 사용:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] 계좌에 주의가 필요합니다!")
```

### 4) 서버 시간 가져오기

```python
async def get_server_time(account: MT5Account):
    """서버 시간 및 시간대 정보 가져오기"""
    summary = await account.account_summary()

    # UTC 기준 서버의 현재 시간(명확하고 시간대 정보 포함)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # UTC로부터의 서버 시간대 오프셋
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # 서버의 로컬 벽시계 시간 = 서버 UTC + 오프셋
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"서버 시간(UTC): {server_utc}")
    print(f"UTC 오프셋: {tz_offset_hours:+.1f} 시간")
    print(f"서버 로컬 시간: {server_local}")

    return server_utc

# 사용:
server_time = await get_server_time(account)
```

### 5) 거래 전 계좌 검증

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    계좌가 거래 준비가 되었는지 검증합니다.

    반환:
        계좌가 모든 확인을 통과하면 True
    """
    summary = await account.account_summary()

    # 확인 1: 최소 잔고
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] 잔고가 너무 낮음: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # 확인 2: Equity > 잔고(큰 손실 없음)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] 큰 손실: ${pnl:.2f}")
        return False

    # 확인 3: 적절한 레버리지
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] 비정상적인 레버리지: 1:{summary.account_leverage}")

    # 확인 4: 지원되는 통화
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] 지원되지 않는 통화: {summary.account_currency}")

    print(f"[OK] 계좌 검증 통과:")
    print(f"   잔고: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   레버리지: 1:{summary.account_leverage}")

    return True

# 사용:
if await validate_for_trading(account):
    # 거래 시작
    pass
else:
    print("이 계좌에서는 거래할 수 없음")
```

### 6) 세션 시작 로깅

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """전체 계좌 세부 정보와 함께 세션 시작을 기록합니다"""
    summary = await account.account_summary()

    # 로깅 설정
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # 모드 이름 가져오기
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 세션 정보 기록
    logging.info("=" * 60)
    logging.info("트레이딩 세션 시작됨")
    logging.info(f"계좌: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"브로커: {summary.account_company_name}")
    logging.info(f"모드: {mode}")
    logging.info(f"잔고: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"레버리지: 1:{summary.account_leverage}")

    # 서버 시간
    server_time = summary.server_time.ToDatetime()
    logging.info(f"서버 시간: {server_time}")
    logging.info("=" * 60)

# 사용:
await log_session_start(account)
```

### 7) 계좌 equity 모니터링

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    계좌 equity 변화를 모니터링합니다.

    인자:
        account: MT5Account 인스턴스
        interval: 업데이트 간격(초)
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # 변화 계산
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"미실현: ${floating:+,.2f} | "
                      f"변화: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"미실현: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"오류: {e}")

        await asyncio.sleep(interval)

# 사용:
# await monitor_equity(account, interval=10.0)  # 10초마다 업데이트
```

### 8) 여러 계좌 비교

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    여러 계좌의 요약을 가져옵니다.

    인자:
        accounts: MT5Account 인스턴스 목록

    반환:
        AccountSummary 객체 목록
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # 비교 출력
    print("\n계좌 비교:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# 사용:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## 일반 패턴

### 계좌 초기화 확인

```python
async def initialize_account(account: MT5Account):
    """계좌 연결을 초기화하고 검증합니다"""
    # 연결
    await account.connect_by_server_name("MetaQuotes-Demo")

    # 연결을 확인하기 위해 요약 가져오기
    summary = await account.account_summary()

    print(f"[OK] 계좌 #{summary.account_login}에 연결됨")
    print(f"   잔고: ${summary.account_balance:.2f} {summary.account_currency}")

    # 추가 사용을 위해 요약 반환
    return summary
```

### 위험 평가

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """트레이딩 위험 수준을 평가합니다"""
    summary = await account.account_summary()

    # 위험 요인 계산
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # 위험 점수
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 현재 손실 확인
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"위험 평가: {risk}")
    print(f"  레버리지: 1:{leverage}")
    print(f"  잔고: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 함께 보기

* [account_info_double](./account_info_double.md) - 특정 double 계좌 속성 가져오기(증거금 등)
* [account_info_integer](./account_info_integer.md) - 특정 정수 계좌 속성 가져오기
* [account_info_string](./account_info_string.md) - 특정 문자열 계좌 속성 가져오기
