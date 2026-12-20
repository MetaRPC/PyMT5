# 티켓으로 포지션 조회 (`get_position_by_ticket`)

> **Sugar 메서드:** 티켓 번호로 특정 포지션을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_position_by_ticket(ticket)`
* **반환값:** 포지션 객체, 찾을 수 없으면 `None`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 찾을 포지션의 티켓 번호 |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `PositionInfo \| None` | 찾으면 포지션 객체, 찾을 수 없으면 `None` |

---

## 🏛️ 핵심 사항

**기능:**

- 특정 티켓 번호의 포지션을 검색합니다
- 찾으면 전체 포지션 정보를 반환합니다
- 포지션을 찾을 수 없으면 `None`을 반환합니다
- 열린 모든 포지션을 검색합니다

**주요 동작:**

- 찾을 수 없으면 예외가 아닌 None을 반환합니다
- 열린 포지션만 검색합니다 (종료된 것은 제외)
- 첫 번째 일치 항목을 반환합니다 (티켓은 고유함)
- 모든 필드를 포함한 전체 포지션 객체

---

## ⚡ 내부 동작

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. Sugar가 position_infos 목록을 순회합니다
3. 각 pos.ticket을 대상 티켓과 비교합니다
4. 일치하면 포지션 객체를 반환합니다
5. 일치하는 것이 없으면 None을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `get_position_by_ticket()`을 사용하세요:**

- 특정 포지션의 상세 정보가 필요할 때
- 이전 작업에서 얻은 티켓 번호가 있을 때
- 특정 포지션이 여전히 열려 있는지 확인할 때
- 특정 거래를 모니터링할 때

**사용하지 말아야 할 경우:**

- 모든 포지션이 필요할 때 (`get_open_positions()` 사용)
- 존재 여부만 확인할 때 (`has_open_position()` 사용)
- 심볼별 포지션이 필요할 때 (`get_positions_by_symbol()` 사용)

---

## 🔗 예제

### 예제 1: 포지션 상태 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 포지션 열기
    ticket = await sugar.buy_market(volume=0.1)
    print(f"포지션 #{ticket} 열림")

    # 나중에: 포지션 상세 정보 가져오기
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"포지션 발견:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  수익: ${position.profit:.2f}")
    else:
        print(f"포지션 #{ticket}을(를) 찾을 수 없음 (이미 종료됨?)")
```

### 예제 2: 목표까지 포지션 모니터링

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 포지션 열기
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"${target_profit} 수익까지 포지션 #{ticket} 모니터링 중")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("포지션 종료됨 (SL/TP 도달 또는 수동 종료)")
            break

        print(f"현재 수익: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("목표 도달, 포지션 종료")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 예제 3: 여러 포지션 검증

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 여러 포지션 열기
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # 나중에: 모두 여전히 열려 있는지 검증
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"여전히 열림: {len(still_open)}")
    print(f"종료됨: {len(closed)}")
```

---

## 흔한 실수

**실수 1: None을 확인하지 않음**
```python
# 오류: 포지션이 종료되면 크래시
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # None이면 AttributeError
```

**해결책:** 항상 None을 확인하세요
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("포지션을 찾을 수 없음")
```

**실수 2: 잘못된 티켓 사용**
```python
# 주문 체결 시의 티켓 (대기 주문)
order_ticket = await sugar.buy_limit(price=1.0840)

# 오류: 대기 주문 티켓 != 포지션 티켓
position = await sugar.get_position_by_ticket(order_ticket)
# 주문이 체결될 때까지 None을 반환
```

**해결책:** 주문 티켓과 포지션 티켓을 구분하세요
```python
# 지정가 주문이 체결되면 동일한 티켓으로 포지션이 됩니다
order_ticket = await sugar.buy_limit(price=1.0840)

# 주문이 체결되기를 대기...
# 그러면 포지션이 됩니다
position = await sugar.get_position_by_ticket(order_ticket)
```

**실수 3: 타이트한 루프에서 반복 호출**
```python
# 비효율적: 모든 포지션을 반복적으로 가져옴
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # 매 반복마다 모든 포지션을 가져옴
    await asyncio.sleep(0.1)  # 초당 10번!
```

**해결책:** 합리적인 폴링 간격을 사용하세요
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 5초마다 한 번
```

---

## 프로 팁

**팁 1: 포지션 데이터 캐싱**

```python
# 반복 조회 방지
position = await sugar.get_position_by_ticket(ticket)

if position:
    # 여러 작업에 캐싱된 데이터 사용
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**팁 2: 작업 전반에 걸쳐 포지션 추적**
```python
# 포지션을 열고 추적
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# 일정 시간 후
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"진입가에서 {pips_moved:.1f} pips 이동")
```

**팁 3: 여러 티켓 일괄 확인**

```python
async def check_tickets(sugar, tickets):
    """여러 티켓을 효율적으로 확인합니다."""
    # 모든 포지션을 한 번만 가져오기
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # 메모리에서 필터링
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# 사용 예
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(tickets)}개 중 {len(positions)}개 포지션 발견")
```

---

## 📚 참고

- [get_open_positions](get_open_positions.md) - 모든 포지션 조회
- [get_positions_by_symbol](get_positions_by_symbol.md) - 심볼별 필터링
- [has_open_position](has_open_position.md) - 포지션 존재 여부 확인
- [close_position](../6.%20Position_Management/close_position.md) - 포지션 종료
