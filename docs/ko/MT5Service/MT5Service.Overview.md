# MT5Service - 중간 수준 API 개요

---

## ⚠️ 핵심 이해

**MT5Service는 아키텍처 미들웨어입니다** - MT5Account(gRPC protobuf)와 MT5Sugar(비즈니스 로직) 사이에 위치합니다.

### 3계층 아키텍처:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ 비즈니스 로직, 준비된 패턴, 한 줄 작업                    │
└────────────────────┬─────────────────────────────────────┘
                     │  Service 메서드를 사용
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← 현재 위치                       │
│ protobuf를 dataclass로 언패킹                            │
│ (일부 메서드는 가치를 더하고, 일부는 패스스루)           │
└────────────────────┬─────────────────────────────────────┘
                     │  Account 메서드를 호출
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ 직접 gRPC 호출, protobuf Data 객체 반환                  │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### 가치 현실 점검

**모든 MT5Service 메서드가 동일한 가치를 더하는 것은 아닙니다:**

- ✅ **높음/매우 높음 가치** - 복잡한 protobuf 언패킹 + dataclass 변환

- ⚪ **중간/낮음 가치** - 단순 protobuf 필드 추출

- ⚪ **없음 가치** - 직접 패스스루(`return await account.method()` 또는 `yield data`)

**핵심 통찰:** MT5Service는 주로 **MT5Sugar의 아키텍처 요구**를 위해 존재합니다. 직접 사용의 경우 각 메서드의 실제 처리 가치를 평가하세요.

---

## 빠른 탐색 - 섹션 개요

### [1. 계좌 정보](./1.%20Account_Information.md)

**4개 메서드** - 계좌 잔고/equity/증거금/레버리지

- ✅ 높음 가치 1개: `get_account_summary()` - 5개 RPC 호출 집계 + datetime 변환

- ⚪ 없음 가치 3개: 아키텍처 일관성을 위한 단순 패스스루 wrapper

### [2. 심볼 정보](./2.%20Symbol_Information.md)

**13개 메서드** - 심볼 속성, 호가, 거래 조건

- ✅ 9개 메서드가 가치를 가짐 - MT5Account는 언패킹이 필요한 protobuf Data를 반환(매우 높음에서 낮음까지)
- ⚪ 4개 메서드 없음 가치 - 아키텍처 일관성을 위한 직접 패스스루

### [3. 포지션 및 주문](./3.%20Positions_Orders.md)

**5개 메서드** - 열린 포지션, 대기 주문, 이력

- ✅ 중간 가치 1개: `get_opened_tickets()` - protobuf repeated → Python 리스트 변환

- ⚪ 낮음 가치 1개: 단순 언패킹

- ⚪ 없음 가치 3개: 직접 패스스루

### [4. 시장 심도](./4.%20Market_Depth.md)

**3개 메서드** - Level II 호가, 호가창(DOM)

- ✅ 높음 가치 1개: `get_market_depth()` - protobuf repeated → List[BookInfo] 변환

- ⚪ 중간 가치 2개: 단순 bool 언패킹

### [5. 거래 작업](./5.%20Trading_Operations.md)

**6개 메서드** - 주문 실행, 증거금 계산

- ✅ 매우 높음 가치 1개: `check_order()` - 깊이 중첩된 protobuf 구조 추출

- ✅ 높음 가치 2개: `place_order()`, `modify_order()` - 10개 필드 평탄화 → dataclass

- ⚪ 낮음 가치 3개: 단순 단일 필드 추출

### [6. 스트리밍 메서드](./6.%20Streaming_Methods.md)

**5개 async 제너레이터** - 실시간 tick, 거래, 수익

- ✅ 높음 가치 1개: `stream_ticks()` - datetime 변환 + dataclass 생성

- ⚪ 없음 가치 4개: 직접 패스스루(`yield data`)

---

## 36개 메서드 전체 - 가치별 그룹화

### ✅ 직접 사용할 가치가 있는 메서드

**매우 높음 가치**(1개 메서드):

- `check_order()` - 깊이 중첩된 `mql_trade_check_result` 추출 → OrderCheckResult

**높음 가치**(7개 메서드):

- `get_account_summary()` - 5개 RPC 호출 집계 + datetime 변환
- `get_symbol_params_many()` - 17개 필드 집계 + protobuf 리스트 언패킹
- `get_symbol_tick()` - Unix 타임스탬프 → datetime + 8개 필드 언패킹
- `get_symbol_session_quote()` - protobuf Timestamp → datetime 2회
- `get_symbol_session_trade()` - protobuf Timestamp → datetime 2회
- `place_order()` - 10개 protobuf 필드 평탄화 → OrderResult dataclass
- `modify_order()` - 10개 protobuf 필드 평탄화 → OrderResult dataclass
- `get_market_depth()` - protobuf repeated → List[BookInfo] dataclass 변환
- `stream_ticks()` - protobuf Timestamp → datetime 변환 + SymbolTick dataclass

**중간 가치**(3개 메서드):

- `get_symbol_margin_rate()` - protobuf 언패킹 + dataclass 생성
- `get_opened_tickets()` - protobuf repeated → Python 리스트 변환
- `subscribe_market_depth()` - protobuf에서 `data.opened_successfully` 언패킹
- `unsubscribe_market_depth()` - protobuf에서 `data.closed_successfully` 언패킹

### ⚪ 최소한의/없음 가치를 가진 메서드

**낮음 가치**(8개 메서드) - 단순 단일 필드 추출:

- `get_symbols_total()` - `data.total` 언패킹
- `get_symbol_double()` - `data.value` 언패킹
- `get_symbol_integer()` - `data.value` 언패킹
- `get_symbol_string()` - `data.value` 언패킹
- `get_positions_total()` - `data.total_positions` 언패킹
- `close_order()` - `data.returned_code` 언패킹
- `calculate_margin()` - `data.margin` 언패킹
- `calculate_profit()` - `data.profit` 언패킹

**없음 가치**(18개 메서드) - 직접 패스스루:

- `get_account_double()` - 단순히 `account.account_info_double()` 호출
- `get_account_integer()` - 단순히 `account.account_info_integer()` 호출
- `get_account_string()` - 단순히 `account.account_info_string()` 호출
- `symbol_exist()` - 단순히 `account.symbol_exist()` 호출
- `get_symbol_name()` - 단순히 `account.symbol_name()` 호출
- `symbol_select()` - 단순히 `account.symbol_select()` 호출
- `is_symbol_synchronized()` - 단순히 `account.symbol_is_synchronized()` 호출
- `get_opened_orders()` - 단순히 `account.opened_orders()` 호출
- `get_order_history()` - 단순히 `account.order_history()` 호출
- `get_positions_history()` - 단순히 `account.positions_history()` 호출
- `stream_trade_updates()` - 단순히 `yield data`
- `stream_position_profits()` - 단순히 `yield data`
- `stream_opened_tickets()` - 단순히 `yield data`
- `stream_transactions()` - 단순히 `yield data`

---

## MT5Service vs MT5Account를 언제 사용할지

### 다음 경우에 MT5Service 사용:

- ✅ 메서드가 상당한 가치를 더할 때(위 목록에서 높음/매우 높음)
- ✅ protobuf보다 깔끔한 API가 필요할 때(datetime 변환, dataclass)
- ✅ MT5Sugar로 작업할 때(아키텍처 요건)

### 다음 경우에 MT5Account를 직접 사용:

- 메서드가 없음/낮음 가치일 때(직접 패스스루 또는 단순 언패킹)
- protobuf 구조에 대한 완전한 제어가 필요할 때
- 성능이 중요할 때(추가 계층 회피)
- MT5Service에서 메서드를 사용할 수 없을 때

**MT5Service에서 MT5Account 접근:**

```python
account = service.get_account()
# 이제 저수준 메서드를 직접 호출
```

---

## 사용 패턴

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # 저수준 gRPC 클라이언트
from pymt5.mt5_service import MT5Service  # 중간 수준 wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account 생성(저수준 gRPC 클라이언트)
    account = MT5Account(
        user=12345678,  # MT5 로그인 번호
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # 기본값 "mt5.mrpc.pro:443"
        id_=uuid4()  # 터미널 인스턴스를 위한 선택적 UUID
    )

    # 2. MT5 서버에 연결
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 브로커 서버/클러스터 이름
        base_chart_symbol="EURUSD",  # 차트 초기화를 위한 심볼
        timeout_seconds=120
    )

    # 3. MT5Service로 wrapping(중간 수준)
    service = MT5Service(account)

    # 4. 높음 가치 메서드 사용
    summary = await service.get_account_summary()
    print(f"잔고: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. 없음 가치 메서드의 경우, Account를 직접 호출하는 것을 고려
    # 다음 대신: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # 직접 호출: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. 완료되면 연결 종료
    await account.disconnect()

asyncio.run(main())
```

---

## 완전한 메서드 인덱스

### 1. 계좌 정보 (4개 메서드)

**개요:** [Account_Information.md](./1.%20Account_Information.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `get_account_summary()` | ✅ 높음 | 5개 RPC 호출 집계 + datetime 변환 |
| `get_account_double()` | ⚪ 없음 | 패스스루: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ 없음 | 패스스루: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ 없음 | 패스스루: `return await account.account_info_string()` |

---

### 2. 심볼 정보 (13개 메서드)

**개요:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ 매우 높음 | 17개 필드 집계 + protobuf 리스트 언패킹 |
| `get_symbol_tick()` | ✅ 높음 | Unix 타임스탬프 → datetime + 8개 필드 언패킹 |
| `get_symbol_session_quote()` | ✅ 높음 | protobuf Timestamp → datetime 2회 |
| `get_symbol_session_trade()` | ✅ 높음 | protobuf Timestamp → datetime 2회 |
| `get_symbol_margin_rate()` | ⚪ 중간 | protobuf 언패킹 + dataclass 생성 |
| `get_symbols_total()` | ⚪ 낮음 | protobuf에서 `data.total` 언패킹 |
| `get_symbol_double()` | ⚪ 낮음 | protobuf에서 `data.value` 언패킹 |
| `get_symbol_integer()` | ⚪ 낮음 | protobuf에서 `data.value` 언패킹 |
| `get_symbol_string()` | ⚪ 낮음 | protobuf에서 `data.value` 언패킹 |
| `symbol_exist()` | ⚪ 없음 | 패스스루: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ 없음 | 패스스루: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ 없음 | 패스스루: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ 없음 | 패스스루: `return await account.symbol_is_synchronized()` |

---

### 3. 포지션 및 주문 (5개 메서드)

**개요:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ 중간 | protobuf repeated → Python 리스트 변환 |
| `get_positions_total()` | ⚪ 낮음 | protobuf에서 `data.total_positions` 언패킹 |
| `get_opened_orders()` | ⚪ 없음 | 패스스루: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ 없음 | 패스스루: `return await account.order_history()` |
| `get_positions_history()` | ⚪ 없음 | 패스스루: `return await account.positions_history()` |

---

### 4. 시장 심도 (3개 메서드)

**개요:** [Market_Depth.md](./4.%20Market_Depth.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `get_market_depth()` | ✅ 높음 | protobuf repeated → List[BookInfo] dataclass 변환 |
| `subscribe_market_depth()` | ⚪ 중간 | protobuf에서 `data.opened_successfully` 언패킹 |
| `unsubscribe_market_depth()` | ⚪ 중간 | protobuf에서 `data.closed_successfully` 언패킹 |

---

### 5. 거래 작업 (6개 메서드)

**개요:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `check_order()` | ✅ 매우 높음 | 깊이 중첩된 `mql_trade_check_result` 추출 → OrderCheckResult(8개 필드) |
| `place_order()` | ✅ 높음 | 10개 protobuf 필드 평탄화 → OrderResult dataclass |
| `modify_order()` | ✅ 높음 | 10개 protobuf 필드 평탄화 → OrderResult dataclass |
| `close_order()` | ⚪ 낮음 | protobuf에서 `data.returned_code` 언패킹 → int |
| `calculate_margin()` | ⚪ 낮음 | protobuf에서 `data.margin` 언패킹 → float |
| `calculate_profit()` | ⚪ 낮음 | protobuf에서 `data.profit` 언패킹 → float |

---

### 6. 스트리밍 메서드 (5개 async 제너레이터)

**개요:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| 메서드 | 가치 | 하는 일 |
|--------|-------|--------------|
| `stream_ticks()` | ✅ 높음 | protobuf Timestamp → datetime 변환 + SymbolTick dataclass(8개 필드) 생성 |
| `stream_trade_updates()` | ⚪ 없음 | 패스스루: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ 없음 | 패스스루: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ 없음 | 패스스루: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ 없음 | 패스스루: `async for data in account.on_trade_transaction(): yield data` |

---

## 모범 사례

### 1. 높음 가치 메서드 사용

```python
# 좋음 - 실질적 가치를 더하는 메서드 사용
summary = await service.get_account_summary()  # 5개 RPC 호출 집계
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17개 필드 집계
result = await service.check_order(request)  # 깊이 중첩된 protobuf 추출

# 고려 - 없음 가치 메서드의 경우, Account를 직접 호출
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# 다음 대신: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. 거래 작업 검증

```python
# place_order() 이전에 항상 check_order()를 사용 - 매우 높음 가치를 가짐!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"성공! 주문: {result.order}")
```

### 3. 오류 처리

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. 스트림에 취소 이벤트 사용

```python
import asyncio

cancel_event = asyncio.Event()

# 높음 가치 stream_ticks() 사용
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time은 이미 datetime!
    if should_stop:
        cancel_event.set()
```

---


**API 수준만이 아니라 실제 처리 가치를 기준으로 현명하게 선택하세요!**
