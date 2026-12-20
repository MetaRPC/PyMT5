# 모든 포지션 종료 (`close_all_positions`)

> **Sugar 메서드:** 열린 모든 포지션을 종료하며, 선택적으로 심볼로 필터링할 수 있습니다.

**API 정보:**

* **메서드:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **반환값:** 종료된 포지션 수 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니오 | `None` | 지정하면 해당 심볼의 포지션만 종료 |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `int` | 정상적으로 종료된 포지션 수 |

---

## 🏛️ 핵심 사항

**기능:**

- 터미널에서 열린 모든 포지션을 가져옵니다
- 각 포지션을 하나씩 종료합니다
- 선택적으로 심볼로 필터링합니다
- 일부가 실패해도 계속 종료합니다

**주요 동작:**

- 정상적으로 종료된 포지션 수를 반환합니다
- 심볼이 제공되면 심볼로 필터링합니다
- 개별 실패 시에도 계속 진행합니다 (오류 기록됨)
- 포지션 목록이 비어 있어도 안전합니다 (0 반환)

---

## ⚡ 내부 동작

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출하여 모든 포지션을 가져옵니다
2. Sugar가 position_infos 목록을 순회합니다
3. 심볼 필터가 제공되면 심볼이 일치하지 않는 포지션을 건너뜁니다
4. 각 포지션에 대해 내부적으로 close_position()을 호출합니다
5. 성공적으로 종료된 건수를 셉니다 (close_position이 True를 반환한 경우)
6. 개별 종료가 실패해도 계속 진행합니다 (오류 기록)
7. 성공적으로 종료된 총 건수를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- 내부 종료: `src/pymt5/mt5_sugar.py:1141`

---

## 사용 시점

**다음과 같은 경우에 `close_all_positions()`를 사용하세요:**

- 거래일/세션 종료 시 정리할 때
- 긴급하게 모든 포지션을 청산할 때
- 전략을 리셋하거나 재시작할 때
- 계좌 전반의 리스크 관리를 할 때

**사용하지 말아야 할 경우:**

- 특정 포지션을 종료하려 할 때 (`close_position()` 사용)
- 부분 종료가 필요할 때 (`close_position_partial()` 사용)
- 일부 포지션을 열어 두려 할 때

---

## 🔗 예제

### 예제 1: 모든 포지션 종료 (필터 없음)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 여러 포지션 열기
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"열린 포지션: #{ticket1}, #{ticket2}, #{ticket3}")

    # 모든 포지션 종료
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count}개 포지션 종료됨")

# 출력:
# 열린 포지션: #123456, #123457, #123458
# 3개 포지션 종료됨
```

### 예제 2: 특정 심볼의 포지션 종료

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 서로 다른 심볼로 포지션 열기
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # EURUSD 포지션만 종료
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed}개 EURUSD 포지션 종료됨")
    print("GBPUSD 포지션은 여전히 열려 있음")

# 출력:
# 2개 EURUSD 포지션 종료됨
# GBPUSD 포지션은 여전히 열려 있음
```

### 예제 3: 거래일 종료 정리

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 하루 동안의 트레이딩 로직...
    # (포지션 열기, 모니터링 등)

    # 오후 5시에 모든 포지션 종료
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 오후 5:00

        if now >= close_time:
            print("거래일 종료 - 모든 포지션 종료")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count}개 포지션 종료됨")

            # 최종 잔고 표시
            balance = await sugar.get_balance()
            print(f"최종 잔고: ${balance}")

            break

        await asyncio.sleep(60)  # 1분마다 확인
```

---

## 흔한 실수

**실수 1: 모든 포지션이 종료될 것이라고 기대함**
```python
# 일부 포지션은 종료에 실패할 수 있습니다
closed = await sugar.close_all_positions()

# 5개 포지션이 있었다면 closed는 4나 3일 수 있습니다
# (시장 상황 등으로 일부가 실패할 수 있음)
```

**해결책:** 반환값을 확인하고 검증하세요
```python
# 종료 전 개수 가져오기
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# 모두 종료
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"경고: {initial_count}개 중 {closed_count}개만 종료됨")
    # 재시도 또는 조사
```

**실수 2: 대기 주문이 있는 포지션 종료**
```python
# close_all_positions()는 대기 주문이 아닌 포지션만 종료합니다
await sugar.buy_limit(price=1.0840)  # 대기 주문
await sugar.buy_market()              # 열린 포지션

closed = await sugar.close_all_positions()  # 포지션만 종료
# 대기 주문은 여전히 활성 상태!
```

**해결책:** 대기 주문은 별도로 취소하세요
```python
# 포지션 종료
await sugar.close_all_positions()

# 참고: close_all_positions()는 열린 포지션만 종료하며, 대기 주문은
# 영향받지 않으므로 service/account 계층을 통해 취소해야 합니다.
```

**실수 3: 부분 실패를 처리하지 않음**
```python
# 5개 중 1개가 실패하면 알아차리지 못할 수 있습니다
closed = await sugar.close_all_positions()
# 조용히 계속 진행되어 5 대신 4를 반환
```

**해결책:** 기록하고 확인하세요
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed}개 포지션 종료 실패")

    # 남아 있는 포지션 확인
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"포지션 #{pos.ticket}이(가) 여전히 열려 있음")
```

---

## 프로 팁

**팁 1: 종료 전 총 수익 조회**
```python
# 모두 종료하기 전 총 손익 확인
total_profit = await sugar.get_floating_profit()

print(f"총 P&L: ${total_profit:.2f}")

# 모든 포지션 종료
closed = await sugar.close_all_positions()

print(f"P&L ${total_profit:.2f}로 {closed}개 포지션 종료됨")
```

**팁 2: 심볼별로 순차 종료**
```python
# 더 나은 제어를 위해 심볼별로 포지션 종료
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count}개 포지션 종료됨")
    total_closed += count

print(f"총 종료됨: {total_closed}")
```

**팁 3: 부분 실패 시 재시도**
```python
# 남아 있는 포지션 종료 재시도
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("모든 포지션 종료됨")
        break

    print(f"시도 {attempt + 1}: {remaining}개 포지션 종료 중")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("모든 포지션 종료됨")
        break

    await asyncio.sleep(2)  # 재시도 전 대기
```

---

## 📚 참고

- [close_position](close_position.md) - 티켓으로 특정 포지션 종료
- [close_position_partial](close_position_partial.md) - 포지션 부분 종료
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 총 미실현 수익 조회
