# PyMT5 Glossary

> 프로젝트 고유의 용어와 개념. 이 용어집은 코드베이스 전반에서 사용되는 PyMT5 아키텍처, 구성 요소, 트레이딩 자동화 용어를 다룹니다.

---

## 🏗️ 아키텍처 용어

### Three-Tier Architecture

세 가지 추상화 수준을 갖춘 PyMT5의 핵심 설계 패턴:

- **계층 1 (MT5Account):** MT5 터미널과의 저수준 gRPC 통신
- **계층 2 (MT5Service):** dataclass와 Python 타입을 사용하는 wrapper 메서드
- **계층 3 (MT5Sugar):** 바로 쓸 수 있는 패턴을 갖춘 고수준 편의 메서드

---

### MT5Account

**🔹 계층 1 - 저수준 API**

gRPC 프로토콜을 통해 MT5 터미널에 직접 접근하는 기반 계층입니다.

**주요 특징:**

- MT5 터미널에 대한 원시 gRPC 호출
- 자동 재연결을 갖춘 내장 연결 복원력
- protobuf Request/Response 객체와 함께 작동
- 완전한 제어, 최대의 복잡성
- 모든 MT5 작업을 처리하는 **43개의 비동기 메서드**
- protobuf Data 객체를 반환
- 지수 백오프를 사용한 자동 재연결
- UUID 추적을 통한 세션 관리

**사용 시점:** 세분화된 제어가 필요한 고급 사용자, 맞춤형 통합, 맞춤형 wrapper 구축.

**위치:** `package/MetaRpcMT5/mt5_account.py` (약 1900줄) — `MetaRpcMT5`가 내보내는 클래스

**문서:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 계층 2 - Wrapper API**

proto의 복잡성 없이 단순화된 메서드 시그니처를 제공하는 중간 계층입니다.

**주요 특징:**

- 깔끔한 Python 타입(float, int, str, datetime)을 반환
- protobuf .data wrapper를 자동으로 언패킹
- Timestamp를 datetime 객체로 변환
- 타입 변환 (proto에서 Python 기본 타입/dataclass로)
- 단순화된 메서드 이름
- 자동 정규화 없음 (정밀도는 직접 제어)
- 일반적인 시나리오를 위한 **37개 메서드**
- 주요 목적: MT5Sugar를 위한 아키텍처 미들웨어 계층

**가치 분포:**

- ✅ **높음/매우 높음 가치 메서드 11개** - 여러 RPC 호출을 집계하고, 복잡한 protobuf 언패킹, datetime 변환을 수행

- ⚪ **없음/낮음 가치 메서드 25개** - 직접 전달하거나 단순한 단일 필드 추출

**사용 시점:** Sugar보다 많은 제어가 필요하지만 MT5Account보다 복잡성이 덜한 맞춤형 전략을 구축할 때.

**위치:** `src/pymt5/mt5_service.py` (1200줄 이상)

**문서:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 계층 3 - 편의 API**

일반적인 트레이딩 작업을 위한 고수준 API입니다.

**주요 특징:**

- 즉시 접근을 위한 프로퍼티(`await sugar.balance`)
- 컨텍스트 매니저 지원(`async with MT5Sugar(service) as sugar`)
- 매직 넘버 대신 enum(`Period.TODAY`, `OrderType.BUY`)
- 스마트 기본값을 갖춘 통합 메서드
- 한 줄 작업
- 모든 곳에 타입 힌트
- 가장 단순한 API, 엣지 케이스 처리
- 사용 사례의 95%에 대한 **최적의 출발점**
- **메서드 62개 + 프로퍼티 7개 = 총 69개**

**주요 기능:**

- `buy_market(symbol, volume)` - 한 줄로 포지션 열기
- `calculate_position_size(symbol, risk_percent, sl_pips)` - 리스크에 따른 자동 볼륨 계산
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - SL/TP를 pips로 지정해 진입
- `get_balance()`, `get_equity()` - 계좌 정보를 위한 비동기 메서드
- `close_all_positions()` - 비상 청산

**사용 시점:** 빠른 개발, 프로토타이핑, 간단한 전략, 빠른 스크립트.

**위치:** `src/pymt5/mt5_sugar.py` (2100줄 이상)

**문서:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python 고유 개념

### Async/Await Pattern
Python에 내장된 비동기 프로그래밍 모델입니다.

**PyMT5의 모든 메서드는 비동기입니다:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 생성 및 연결
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # 모든 비동기 작업에는 'await'를 사용해야 합니다
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# 비동기 함수 실행
asyncio.run(main())
```

**왜 비동기인가?**

- gRPC 호출을 위한 논블로킹 I/O
- 여러 작업에 대한 더 나은 성능
- streaming 데이터를 효율적으로 처리 가능
- 네트워크 작업을 위한 표준 Python 패턴

**문서:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Python의 구조화된 데이터 컨테이너입니다.

**MT5Service는 깔끔한 데이터 구조를 위해 dataclass를 사용합니다:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # 계좌 로그인 번호
    balance: float                                  # 계좌 잔고
    equity: float                                   # Equity (잔고 + 미실현 P&L)
    user_name: str                                  # 고객 이름
    leverage: int                                   # 계좌 레버리지 (예: 100)
    trade_mode: Any                                 # 거래 모드 (demo/real/contest)
    company_name: str                               # 브로커 회사 이름
    currency: str                                   # 입금 통화
    server_time: Optional[datetime]                 # 서버 시간
    utc_timezone_shift_minutes: int                 # UTC 시간대 오프셋
    credit: float                                   # 크레딧 한도
    margin: float                                   # 사용 증거금
    free_margin: float                              # 여유 증거금
    margin_level: float                             # 증거금 유지율 %
    profit: float                                   # 미실현 P&L

# 사용 예
summary = await service.get_account_summary()
print(f"잔고: {summary.balance}")  # 깔끔한 속성 접근
print(f"시간: {summary.server_time}")  # 이미 datetime 객체
```

**장점:**

- IDE 자동 완성을 위한 타입 힌트
- 깔끔한 속성 접근 (dict 키 없음)
- 자동 __repr__ 및 __eq__
- frozen=True로 불변

---

### 비동기 제너레이터
데이터를 비동기적으로 streaming하는 Python의 방식입니다.

**Streaming 메서드는 비동기 제너레이터를 반환합니다:**
```python
# Streaming은 비동기 제너레이터를 반환합니다
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"시간: {tick.time}")

    # 언제든지 break 할 수 있습니다
    if some_condition:
        break

# 루프를 빠져나오면 자동으로 정리됩니다
```

**중요한 규칙:**

- 데이터를 소비하려면 `async for`를 사용
- break 하면 제너레이터가 자동으로 멈춤
- 수동 정리 불필요
- 범위가 지정된 streaming에는 `async with` 사용 가능

**타임아웃을 적용한 예:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("처리 시간 초과")
```

---

### ➕ 프로퍼티
단순한 필드처럼 보이는 Python의 계산된 속성입니다.

**MT5Sugar는 즉시 접근을 위해 프로퍼티를 사용합니다:**

```python
# 프로퍼티 - 괄호가 필요 없습니다!
balance = await sugar.balance       # sugar.get_balance()가 아님
equity = await sugar.equity         # sugar.get_equity()가 아님
margin = await sugar.margin         # sugar.get_margin()가 아님
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# 모두 비동기 프로퍼티입니다
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**장점:**

- 더 깔끔한 구문
- 속성 접근처럼 보임
- 내부적으로는 여전히 비동기
- 빠른 스크립트에 더 적합

---

### 컨텍스트 매니저
자동 리소스 정리를 위한 Python 패턴입니다.

**MT5Sugar는 async with를 지원합니다:**
```python
# 전체 스택 생성
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# 컨텍스트 매니저로 sugar 사용
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# 완료되면 정리
await account.disconnect()
```

**왜 컨텍스트 매니저인가?**

- 더 깔끔한 코드 구조
- 표준 Python 패턴
- 범위가 지정된 리소스 사용

**중요: 수동 정리 필요**

작업이 끝나면 `await account.disconnect()`를 호출하세요. 이는 영구 gRPC 연결(`account.channel`)을 닫고 리소스를 해제합니다:

- 영구 gRPC 연결을 닫음
- 네트워크 리소스를 해제
- 연결 누수를 방지
- 종료 시 DEADLINE_EXCEEDED 오류를 방지

`disconnect()`가 없으면 연결이 열린 채로 남아 프로그램 종료 시 리소스 누수나 오류를 일으킬 수 있습니다.

**적절한 정리를 포함한 권장 패턴:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 여기서 작업
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # 항상 정리
```

---

## 📦 기술 개념

### Auto-Normalization
트레이딩 파라미터를 브로커 요구사항에 맞춰 자동으로 조정하는 것입니다.

**무엇이 정규화되는가:**

- **볼륨:** 브로커의 볼륨 step에 맞춰 반올림 (예: 0.01 lot)
- **가격:** 심볼의 tick size/자릿수에 맞춰 반올림 (예: EURUSD는 소수점 5자리)
- **Stop Loss / Take Profit:** 심볼 정밀도에 맞춰 조정

**어디서:** MT5 터미널 자체가 정규화를 처리 (MT5Service와 MT5Sugar 모두 혜택)

**예:**
```python
# 전달한 값: volume=0.0234
# 터미널이 정규화한 값: volume=0.02 (브로커의 step이 0.01인 경우)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**필요한 경우 수동 정규화:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 볼륨 step 가져오기
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# step에 맞춰 반올림
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# 결과: 0.02

# 가격 정규화를 위한 심볼 자릿수 가져오기
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# 가격을 자릿수에 맞춰 반올림
price = 1.09876543
normalized_price = round(price, digits)
# 결과: 1.09877 (5자리 브로커의 경우)
```

---

### Risk-Based Volume Calculation

고정 lot 크기가 아니라 달러 리스크를 기준으로 포지션 크기를 계산합니다.

**공식:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**파라미터:**

- `risk_amount` - 감수할 달러 금액 (예: $50)
- `stop_loss_pips` - pips 단위의 SL까지 거리 (예: 20 pips)
- 결과: SL이 체결되면 정확히 $50를 리스크하는 lot 크기

**메서드 (MT5Sugar):**

```python
# 주어진 리스크에 대한 볼륨 계산
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 50 pip SL로 2% 리스크

# 리스크 기반 계산으로 매수
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**사용 사례:** 모든 거래에 걸친 일관된 리스크 관리.

---

### Points vs Pips
**Point:** 심볼의 최소 가격 변동 (1 tick).

**Pip:** 전통적인 forex 단위 (대부분의 페어에서 0.0001).

**관계:**

- **5자리 브로커:** 1 pip = 10 points (EURUSD: 1.10000에서 1.10010 = 1 pip)
- **3자리 브로커:** 1 pip = 1 point (USDJPY: 110.00에서 110.01 = 1 pip)

**PyMT5에서:** 모든 API는 일관성을 위해 **points**를 사용합니다.

**변환:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# point 크기 가져오기
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 5자리 브로커의 경우 point = 0.00001

# pips를 points로 변환
pips = 20
points = pips * 10  # 5자리 페어의 경우
```

**왜 points인가?** 모든 상품(forex, 금속, 지수, 암호화폐)에 걸쳐 보편적이기 때문입니다.

---

### Pip 기반 메서드
forex 트레이더를 위해 points 대신 pips로 작동하는 편의 메서드입니다.

**메서드 (MT5Sugar):**

```python
# SL/TP를 pips로 지정하는 시장가 주문
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# 또는 별칭 사용:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# 또는 별칭 사용:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# SL/TP를 pips로 지정하는 예약 주문 (절대 가격 필요)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**장점:**

- SL/TP를 pips로 지정 (forex 트레이더에게 익숙함)
- 가격으로 자동 변환
- 수동 계산보다 오류가 적음

---

### Trailing Stop

수익 방향으로 가격을 따라가는 동적 Stop Loss입니다.

**작동 방식:**

1. 포지션이 초기 SL과 함께 열림
2. 수익이 임계값에 도달하면 (예: +40 pips)
3. SL이 본전 또는 그 이상으로 이동
4. SL이 고정 거리를 유지하며 계속 가격을 따라감
5. 가격이 유리하게 움직이면 수익을 확정

**구현 예:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # 수익을 확인하기 위해 포지션 가져오기
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # 달러
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5자리의 경우

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL을 위로만 이동 (BUY 포지션의 경우)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**사용 사례:** 추세장에서 수익 확정.

---

### 헤징
현재 손익 수준을 고정하기 위해 반대 포지션을 여는 것입니다.

**작동 방식:**

1. 메인 포지션 오픈 (예: BUY EURUSD 0.1 lot)
2. 가격이 불리하게 움직임 (-50 pips)
3. 헤지 발동: SELL EURUSD 0.1 lot
4. 순 포지션 = 0 (손실이 -50 pips에서 고정)

**목적:**

- stop-loss에서 청산하는 대신 손실을 고정
- 변동성/뉴스 동안 포지션 보호
- 더 나은 청산 기회를 기다림

**구현:**
```python
# 메인 포지션
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... 가격이 불리하게 움직임 ...

# 헤지
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# 순 포지션 = 0, 손실 고정
```

**경고:** 모든 브로커/규제가 헤징을 허용하는 것은 아닙니다. 미국 브로커는 일반적으로 헤징을 지원하지 않습니다.

---

### 예약 주문
가격이 지정된 레벨에 도달하면 자동으로 체결되는 주문입니다.

**유형:**

- **BUY LIMIT:** 현재가보다 **아래** 가격에 매수 (되돌림 후 상승 예상)
- **SELL LIMIT:** 현재가보다 **위** 가격에 매도 (상승 후 하락 예상)
- **BUY STOP:** 현재가보다 **위** 가격에 매수 (상향 돌파)
- **SELL STOP:** 현재가보다 **아래** 가격에 매도 (하향 돌파)

**메서드 (MT5Sugar):**

```python
# SL/TP 없는 buy limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP 있는 buy limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP 없는 sell stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP 있는 sell stop (전용 메서드 없음, sell_stop + modify 사용)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC 및 프로토콜 용어

### gRPC

HTTP/2를 사용하는 고성능 RPC(Remote Procedure Call) 프레임워크입니다.

**PyMT5에서:**

- MT5Account 계층이 MT5 터미널에 gRPC 요청을 보냄
- 터미널이 gRPC 서버를 실행 (게이트웨이를 통해 구성)
- 모든 작업에 대한 Request/Response 패턴
- 논블로킹 호출을 위한 async/await

**연결 설정:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**문서:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Google의 언어 중립적 데이터 직렬화 형식입니다.

**PyMT5에서:**

- 모든 MT5Account 메서드는 protobuf Request/Response를 사용
- .proto 파일에서 생성됨
- 효율적인 바이너리 직렬화
- 타입 안전 메시지 구조

**예:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account 계층 - 내부적으로 이미 protobuf 응답을 언패킹함
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 반환: float (예: 10000.0)
# 참고: 이 메서드는 반환하기 전에 내부적으로 res.data.requested_value를 추출합니다

# MT5Service 계층 - 동일한 결과, 메서드 이름만 다름
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 반환: float (예: 10000.0)
```

**MT5Account와 MT5Service 모두 protobuf 객체가 아닌 깔끔한 Python 타입(float, int, str)을 반환합니다.**

---

### ℹ️ 반환 코드

작업의 성공/실패를 나타내는 protobuf 반환 코드입니다.

**일반적인 코드:**

- **10009** = 성공 (TRADE_RETCODE_DONE)
- **10008** = 예약 주문 접수 (TRADE_RETCODE_PLACED)
- **10004** = 리쿼트(Requote)
- **10006** = 요청 거부됨
- **10013** = 잘못된 요청
- **10014** = 잘못된 볼륨
- **10015** = 잘못된 가격
- **10016** = 잘못된 스탑
- **10018** = 시장 폐장
- **10019** = 자금 부족
- **10031** = 거래 서버에 연결되지 않음

**트레이딩 작업에서는 항상 returned_code를 확인하세요.**

**예:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"거래 성공! 티켓: {result.order}")
elif result.returned_code == 10019:
    print("자금 부족")
else:
    print(f"거래 실패: 코드 {result.returned_code}")
```

**문서:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming 패턴
비동기 제너레이터를 사용하는 실시간 데이터 stream입니다.

**Streaming 메서드:**
```python
# 틱 데이터 streaming
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # 자동 정리

# 거래 이벤트 streaming
async for trade_data in account.on_trade():
    print(f"유형: {trade_data.type}")
    if trade_data.event_data:
        print(f"신규 주문: {len(trade_data.event_data.new_orders)}")

# 포지션 수익 streaming (500ms마다 폴링)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"티켓 {pos.ticket}: ${pos.profit}")
```

**중요한 규칙:**

- stream을 소비하려면 `async for`를 사용
- stream을 멈추려면 break (자동 정리)
- 수동 정리 불필요
- 시간 제한에는 asyncio.timeout 사용 가능 (Python 3.11+)

**타임아웃 적용:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 최대 60초
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 이하 - 대신 asyncio.wait_for 사용
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**문서:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ 트레이딩 용어

### 기본 트레이딩 용어

MT5로 작업하기 전에 모든 트레이더가 이해해야 하는 핵심 트레이딩 개념입니다.

| 용어 | 설명 | 예시 / 세부 정보 |
|------|-------------|-------------------|
| **Bid** | 브로커가 여러분에게서 **매수**하는 가격 (여러분은 Bid에 **매도**) | EURUSD Bid: 1.10000 |
| **Ask** | 브로커가 여러분에게 **매도**하는 가격 (여러분은 Ask에 **매수**) | EURUSD Ask: 1.10002 |
| **Spread** | Ask와 Bid의 차이 (브로커의 수수료) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **롱 / Buy** | BUY 포지션 진입 (가격이 오르면 수익) | EURUSD를 1.10000에 매수, 1.10050에 청산 = +50 pips 수익 |
| **숏 / Sell** | SELL 포지션 진입 (가격이 내리면 수익) | EURUSD를 1.10000에 매도, 1.09950에 청산 = +50 pips 수익 |
| **Position** | 수익 또는 손실이 날 수 있는 미결제 거래 (BUY 또는 SELL) | EURUSD 0.1 lot BUY를 1.10000에 (현재 +$50 수익) |
| **Order** | 포지션을 여는 명령 | 시장가 주문(즉시), 예약 주문(특정 가격에) |
| **Market Order** | 현재 가격에 즉시 체결되는 주문 | 현재 Ask 가격에 EURUSD BUY |
| **Pending Order** | 가격이 특정 레벨에 도달하면 자동으로 발동되는 주문 | 1.09950에 BUY LIMIT (가격이 그 레벨까지 내려올 때) |
| **Lot / Volume** | 포지션 크기 (1 lot = 기준 통화 100,000 단위) | 0.01 lot = 1,000 단위 (micro lot) |
| **Stop Loss (SL)** | 손실을 제한하며 자동으로 청산하는 가격 레벨 | 1.09950의 SL은 손실을 50 pips로 제한 |
| **Take Profit (TP)** | 수익을 실현하며 자동으로 청산하는 가격 레벨 | 1.10050의 TP는 50 pips 수익을 확정 |
| **Pip** | 표준 가격 변동 단위 (대부분의 forex에서 0.0001) | EURUSD: 1.10000에서 1.10001 = 1 pip |
| **Point** | 최소 가격 변동 (1 tick) | 5자리 브로커의 경우: 1 pip = 10 points |
| **Leverage** | 브로커로부터 빌린 자본 (예: 1:100) | 1:100이면 $1,000 증거금으로 $100,000를 운용 |
| **Margin** | 미결제 포지션의 담보로 묶이는 자금 | 1:100 레버리지로 EURUSD 1 lot 진입 = $1,000 증거금 |
| **Free Margin** | 신규 포지션을 열 수 있는 가용 자금 | 잔고 $10,000 - 증거금 $1,000 = 여유 증거금 $9,000 |
| **Balance** | 미결제 포지션을 고려하지 않은 계좌 자금 | 최초 입금액 + 청산된 거래의 손익 |
| **Equity** | 현재 계좌 가치 (잔고 +/- 미실현 손익) | 잔고 $10,000 + 미실현 수익 $500 = Equity $10,500 |
| **Floating P/L** | 미결제 포지션의 미실현 손익 | 포지션이 현재 +$50 수익 (아직 청산 안 됨) |
| **Margin Level** | Equity 대 증거금 비율 (%) | Equity $10,500 / 증거금 $1,000 = 1050% |
| **Margin Call** | 증거금 유지율이 임계값 아래로 떨어질 때의 경고 | 브로커가 증거금 유지율 100%에서 경고 |
| **Stop Out** | 증거금 유지율이 위험 수준으로 낮아질 때 포지션을 강제 청산 | 브로커가 증거금 유지율 50%에서 포지션을 청산 |
| **Drawdown** | 최고치 잔고/equity로부터의 하락 | 최고치 $11,000에서 현재 $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | 예상 가격과 체결 가격의 차이 | 1.10000 요청, 1.10003에 체결 = 3 pips 슬리피지 |

**API 사용에 중요:**

```python
# 가격 가져오기
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# 계좌 상태 가져오기
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# 포지션 열기
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# 포지션 닫기
await sugar.close_position(buy_ticket)

# SL/TP 수정
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Stop Loss가 체결될 경우 감수할 달러 금액입니다.

**예:** 거래당 $50 리스크는 SL이 체결되면 정확히 $50를 잃는다는 의미입니다.

**사용처:**

```python
# 50 pip SL로 2% 리스크에 대한 볼륨 계산
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# 리스크 기반 계산으로 진입
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# 잔고의 정확히 2%를 리스크
```

---

### 브레이크이븐
리스크를 제거하기 위해 Stop Loss를 진입 가격으로 옮기는 것입니다.

**예:**

- 진입: 1.10000에 BUY
- 가격이 1.10050으로 상승 (+50 pips 수익)
- SL을 1.09950에서 1.10000으로 이동 (브레이크이븐)
- 이제 리스크 없음: 최악의 경우 = 본전

**구현:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### 그리드 트레이딩
현재가의 위아래로 동일한 간격에 여러 예약 주문을 배치하는 전략입니다.

**작동 방식:**

1. 현재가 아래에 Buy Limit 주문 배치 (예: 20 pips마다)
2. 현재가 위에 Sell Limit 주문 배치 (예: 20 pips마다)
3. 가격이 오르내리면 주문이 발동되어 TP에서 청산
4. 횡보장에서 가장 잘 작동

**예:**
```
가격: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**구현:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # pips를 points로 변환

    # Ask 아래의 Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid 위의 Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**경고:** 높은 변동성은 많은 주문을 발동시켜 노출을 늘릴 수 있습니다.

---

### 스캘핑
작은 수익(5-25 pips)과 타이트한 스탑(10-20 pips)을 노리는 빠른 트레이딩 전략입니다.

**특징:**

- 매우 짧은 보유 시간 (초-분)
- 높은 승률, 거래당 작은 수익
- 리스크:보상은 일반적으로 1:1에서 1:2
- 낮은 spread 필요

**구현:**
```python
# 10 pip SL, 15 pip TP로 스캘핑
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### 뉴스 트레이딩
주요 뉴스 이벤트 전에 가격의 양쪽에 주문을 배치하는 것입니다.

**작동 방식:**

1. 뉴스 전: 위에 Buy Stop + 아래에 Sell Stop 배치
2. 뉴스 발표: 가격이 한 방향으로 돌파
3. 한 주문이 발동되면 다른 주문을 취소
4. 변동성 급등을 포착

**예:**
```
현재 가격: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
뉴스 -> 가격이 1.10050으로 급등 -> Buy Stop 발동 -> Sell Stop 취소
```

**구현:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... 뉴스를 기다림 ...

# 참고: MT5Sugar에는 delete_order 메서드가 없습니다
# 예약 주문을 취소하려면 MT5Service 또는 MT5Account 계층 메서드를 사용하세요
```

**경고:** 뉴스 동안의 슬리피지는 두 주문을 모두 발동시킬 수 있습니다.

---

### 볼륨 한도
포지션 크기에 대한 브로커의 제한입니다.

**가져오기:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**용도:** 볼륨 검증.

**검증:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # step에 맞춰 반올림
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 구성 용어

### settings.json

예제는 **`examples/0_common/settings.json`**에서 구성을 읽습니다 — `examples/0_common/demo_helpers.py`의 `load_settings()`가 로드하는 일반 JSON입니다. 이 프로젝트에는 `.env`/환경 변수 계층이 없습니다.

**필드:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **필수** (`load_settings()`가 검증): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **선택:** `api_key` — `MRPC_API_KEY` 환경 변수로, 그다음 `"TRIAL"`로 대체됩니다.
- `host`, `port`, `test_volume`은 참고용으로 유지되지만 `load_settings()` / `create_and_connect_mt5()`가 읽지 **않습니다**.

`grpc_server`는 MetaRPC 게이트웨이 주소이고, `mt_cluster`는 `connect_by_server_name()`에 전달되는 MT5 서버 이름입니다.

**사용법:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json을 읽음
account = await create_and_connect_mt5(config)  # MT5Account를 생성한 뒤 connect_by_server_name(server_name=config["mt_cluster"])
```

**경고:** `settings.json`에는 실제 자격 증명이 들어 있습니다 — git에 포함하지 마세요(`.gitignore`에 추가).

---

## 컴포넌트 공통 용어

### Batch Operations
여러 포지션/주문에 대해 한 번에 작업을 실행하는 것입니다.

**메서드 (MT5Sugar):**
```python
# 모든 포지션 닫기
count = await sugar.close_all_positions()          # 모든 포지션
count = await sugar.close_all_positions("EURUSD")  # 해당 심볼만
```

**참고:** 예약 주문을 삭제하려면 MT5Service 또는 MT5Account 계층 메서드를 사용하세요.

**사용 사례:** 비상 청산, 세션 종료 시 정리, 전략 재설정.

---

### 📝 내역 조회
분석을 위해 과거 주문과 포지션을 가져오는 것입니다.

**메서드 (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# 주문 내역 가져오기
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# 포지션 내역 가져오기
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**사용 사례:** 성과 분석, 거래 로그, 전략 검증.

---

### 교육용 프로젝트

PyMT5 예제와 헬퍼는 교육 자료이자 API 데모이며, 운영 트레이딩 시스템이 **아닙니다**.

**의미:**

- 코드와 패턴 학습 (예)
- 필요에 맞게 수정 (예)
- demo 계좌에서 테스트 (예)
- 전략 구축을 위한 템플릿으로 사용 (예)
- 실제 자금으로 그대로 사용 금지 (아니요)
- 운영 수준의 리스크 관리를 기대하지 말 것 (아니요)
- 모든 엣지 케이스에 대한 적절한 오류 처리를 기대하지 말 것 (아니요)

**기억하세요:** 이들은 교육용 예제이며, 실전에서 검증된 운영 시스템이 아닙니다.

---

## Python 고유 패턴

### Exception Handling
API 오류를 다루기 위한 Python의 오류 처리 메커니즘입니다.

**사용자 지정 예외:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"연결 실패: {e}")
except ApiExceptionMT5 as e:
    print(f"API 오류: {e}")
```

**트레이딩 작업 오류:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"포지션 열림: 티켓 {ticket}")
except RuntimeError as e:
    # returned_code가 10009가 아니면 MT5Sugar가 RuntimeError를 발생시킴
    print(f"거래 실패: {e}")
except Exception as e:
    print(f"예기치 않은 오류: {e}")
```

---

### Type Hints
더 나은 IDE 지원을 위한 Python의 선택적 정적 타이핑입니다.

**모든 PyMT5 코드는 타입 힌트를 사용합니다:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """계좌 잔고를 가져옵니다."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """시장가로 BUY 포지션을 엽니다.

    Returns:
        int: 티켓 번호
    """
    pass
```

**장점:**

- IDE 자동 완성
- 정적 타입 검사 (mypy)
- 더 나은 문서
- 런타임 전에 오류 포착

---

### 🧱 Enum
이름 있는 상수를 위한 Python의 열거형 타입입니다.

**PyMT5는 매직 넘버 대신 enum을 사용합니다:**
```python
# MT5Sugar enum
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enum
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 매직 넘버 대신
order_type = OrderType.BUY  # 0이 아님
period = Period.TODAY       # 0이 아님

# 심볼 속성
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1이 아님
)

# 계좌 속성
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0이 아님
)
```

**문서:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## 함께 보기

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - 완전한 저수준 API 레퍼런스
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - 중간 수준 wrapper API
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - 고수준 Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - streaming 구독 가이드
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - 완전한 반환 코드 레퍼런스
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - 맞춤형 코드 작성 방법
- **[Your First Project](Your_First_Project.md)** - 설정 및 빠른 시작 가이드
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - 사용 가능한 모든 enum
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - protobuf 타입 탐색

---

"안전하게 거래하고, 깔끔하게 코딩하고, 여러분의 비동기 함수가 항상 우아하게 await하기를."
