# 포지션 존재 여부 확인 (`has_open_position`)

> **Sugar 메서드:** 열린 포지션이 있는지 빠르게 확인합니다 (선택적으로 심볼로 필터링).

**API 정보:**

* **메서드:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **반환값:** 포지션이 있으면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니오 | `None` | 심볼로 필터링 (None = 모든 심볼 확인) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `bool` | (필터와 일치하는) 포지션이 있으면 `True`, 그렇지 않으면 `False` |

---

## 🏛️ 핵심 사항

**기능:**

- 열린 포지션이 있는지 확인합니다
- 선택적으로 심볼로 필터링합니다
- 불리언(True/False)을 반환합니다
- 전체 상세 정보를 가져오지 않고 효율적으로 확인합니다

**주요 동작:**

- 심볼 없음: 모든 열린 포지션을 확인합니다
- 심볼 지정: 해당 심볼의 포지션만 확인합니다
- 심볼은 대소문자를 구분합니다
- 포지션이 없으면 False를 반환합니다

---

## ⚡ 내부 동작

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 호출합니다
2. 심볼이 없으면: position_infos 길이가 0보다 큰지 확인합니다
3. 심볼이 제공되면: 심볼과 일치하는 포지션이 있는지 확인합니다
4. 발견되면 True, 그렇지 않으면 False를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## 사용 시점

**다음과 같은 경우에 `has_open_position()`을 사용하세요:**

- 작업 전에 빠르게 존재 여부를 확인할 때
- 조치 전에 포지션이 없는지 검증할 때
- 포지션에 따른 조건 로직을 쓸 때
- 사전 점검(pre-flight check)을 할 때

**사용하지 말아야 할 경우:**

- 포지션 개수가 필요할 때 (`count_open_positions()` 사용)
- 포지션 상세 정보가 필요할 때 (`get_open_positions()` 사용)
- 특정 포지션이 필요할 때 (`get_position_by_ticket()` 사용)

---

## 🔗 예제

### 예제 1: 열기 전에 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 포지션이 없을 때만 열기
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"포지션 #{ticket} 열림")
    else:
        print("이미 열린 포지션이 있어 건너뜀")
```

### 예제 2: 심볼별 확인

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 특정 심볼 확인
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD 포지션: {'예' if has_eurusd else '아니오'}")
    print(f"GBPUSD 포지션: {'예' if has_gbpusd else '아니오'}")

    # EURUSD가 없을 때만 열기
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 예제 3: 모두 종료될 때까지 대기

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 포지션 종료
    await sugar.close_all_positions()

    print("모든 포지션이 종료되기를 대기 중...")

    # 남은 포지션이 없을 때까지 대기
    while await sugar.has_open_position():
        print("아직 열린 포지션이 있음...")
        await asyncio.sleep(2)

    print("모든 포지션 종료됨")
```

---

## 흔한 실수

**실수 1: 대소문자를 구분하는 심볼**
```python
# 오류: 심볼 대소문자가 중요함
has_pos = await sugar.has_open_position("eurusd")
# 포지션이 "EURUSD"이면 False를 반환
```

**해결책:** 대문자 심볼을 사용하세요
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**실수 2: 개수와 혼동함**
```python
# has_open_position은 개수가 아닌 bool을 반환합니다
if await sugar.has_open_position():
    # 포지션이 몇 개인지는 알 수 없음
    pass
```

**해결책:** 개수가 필요하면 count를 사용하세요
```python
count = await sugar.count_open_positions()
print(f"포지션 {count}개 있음")
```

**실수 3: await를 하지 않음 (async 메서드)**
```python
# 오류: await 누락
if sugar.has_open_position():  # await 없음
    pass
```

**해결책:** async 메서드는 항상 await하세요
```python
if await sugar.has_open_position():
    pass
```

---

## 프로 팁

**팁 1: 빠른 사전 확인 패턴**
```python
# 흔한 패턴: 조치 전 확인
if await sugar.has_open_position("EURUSD"):
    print("이미 EURUSD를 거래 중")
else:
    # 새 포지션을 안전하게 열 수 있음
    await sugar.buy_market("EURUSD", volume=0.1)
```

**팁 2: 여러 심볼 확인**
```python
# 여러 심볼을 효율적으로 확인
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: 거래 중")
    else:
        print(f"{symbol}: 포지션 없음")
```

**팁 3: assertion으로 사용**
```python
# 테스트 전에 포지션이 없는지 확인
assert not await sugar.has_open_position(), "포지션이 없는 상태로 시작해야 함"

# 테스트 로직 실행
ticket = await sugar.buy_market(volume=0.01)

# 포지션이 열렸는지 검증
assert await sugar.has_open_position(), "포지션이 열려 있어야 함"
```

---

## 📚 참고

- [count_open_positions](count_open_positions.md) - 포지션 개수 조회
- [get_open_positions](get_open_positions.md) - 모든 포지션 조회
- [get_positions_by_symbol](get_positions_by_symbol.md) - 심볼별 포지션 조회
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 모두 종료
