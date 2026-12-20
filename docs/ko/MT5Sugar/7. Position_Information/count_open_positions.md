# 열린 포지션 개수 조회 (`count_open_positions`)

> **Sugar 메서드:** 열린 포지션 수를 반환합니다 (선택적으로 심볼로 필터링).

**API 정보:**

* **메서드:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **반환값:** 포지션 수(정수)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니오 | `None` | 심볼로 필터링 (None = 전체 개수) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `int` | 열린 포지션 수 (없으면 0) |

---

## 🏛️ 핵심 사항

**기능:**

- 열린 포지션을 셉니다
- 선택적으로 심볼로 필터링합니다
- 정수 개수를 반환합니다
- 포지션이 없으면 0을 반환합니다

**주요 동작:**

- 심볼 없음: 모든 포지션을 셉니다
- 심볼 지정: 해당 심볼만 셉니다
- 심볼은 대소문자를 구분합니다
- 항상 정수를 반환합니다 (None 아님)

---

## ⚡ 내부 동작

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. 심볼이 없으면: len(position_infos)를 반환합니다
3. 심볼이 제공되면: 일치하는 포지션을 셉니다
4. 정수 개수를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `count_open_positions()`를 사용하세요:**

- 포지션 수가 필요할 때
- 최대 포지션 수를 제한할 때
- 포지션 개수를 모니터링할 때
- 통계 및 보고 용도

**사용하지 말아야 할 경우:**

- 존재 여부만 확인할 때 (`has_open_position()` 사용)
- 포지션 상세 정보가 필요할 때 (`get_open_positions()` 사용)
- 특정 포지션이 필요할 때 (`get_position_by_ticket()` 사용)

---

## 🔗 예제

### 예제 1: 기본 포지션 개수

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 포지션 개수
    total = await sugar.count_open_positions()
    print(f"열린 포지션 총수: {total}")

    # 심볼별 개수
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### 예제 2: 최대 포지션 수 제한

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # 열기 전에 확인
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"포지션 #{ticket} 열림 ({current_count + 1}/{max_positions})")
    else:
        print(f"최대 포지션 수 도달 ({max_positions})")
```

### 예제 3: 심볼별 제한

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD 포지션 개수
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} 포지션 열림 ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"최대 {symbol} 포지션 수 도달")
```

---

## 흔한 실수

**실수 1: 대소문자를 구분하는 심볼**
```python
# 오류: 심볼 대소문자가 중요함
count = await sugar.count_open_positions("eurusd")
# 포지션이 "EURUSD"이면 0을 반환
```

**해결책:** 대문자 심볼을 사용하세요
```python
count = await sugar.count_open_positions("EURUSD")
```

**실수 2: 0 대신 None을 기대함**
```python
# count_open_positions는 None이 아닌 0을 반환합니다
count = await sugar.count_open_positions()

if count:  # 정상 작동 (0은 falsy)
    print("포지션 있음")
```

**해결책:** 명시적으로 비교하거나 truthiness를 사용하세요
```python
# 둘 다 작동
if count > 0:
    print("포지션 있음")

if count:
    print("포지션 있음")
```

**실수 3: 개수를 캐싱하지 않음**
```python
# 비효율적: 루프에서 반복적으로 개수 조회
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # 매 반복마다 모든 포지션을 가져옴
        pass
```

**해결책:** 여러 번 확인한다면 개수를 캐싱하세요
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # 캐싱된 값 사용
        pass
```

---

## 프로 팁

**팁 1: 포지션 수용 여력 확인**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """더 열 수 있는 포지션 수를 구합니다."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# 사용 예
remaining = await get_remaining_capacity(sugar)
print(f"포지션을 {remaining}개 더 열 수 있음")
```

**팁 2: 심볼 분포 분석**
```python
# 심볼에 걸친 포지션 분포 분석
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count}개 포지션")
```

**팁 3: 개수가 목표에 도달할 때까지 대기**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """포지션 개수가 예상값에 도달할 때까지 대기합니다."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current}개 포지션 도달")
            break

        print(f"대기 중... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 참고

- [has_open_position](has_open_position.md) - 포지션 존재 여부 확인
- [get_open_positions](get_open_positions.md) - 모든 포지션 조회
- [get_positions_by_symbol](get_positions_by_symbol.md) - 심볼별 포지션 조회
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 모두 종료
