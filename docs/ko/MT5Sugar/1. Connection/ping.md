# MT5 서버에 Ping 보내기 (`ping`)

> **Sugar 메서드:** 가벼운 요청으로 서버 응답 여부를 테스트합니다.

**API 정보:**

* **메서드:** `sugar.ping(timeout: float = 5.0)`
* **반환:** 서버가 응답하면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | 아니요 | `5.0` | ping 시도에 대한 타임아웃(초) |

---

## 반환 값

| 유형 | 설명 |
|------|-------------|
| `bool` | 타임아웃 내에 서버가 응답하면 `True`, 그렇지 않으면 `False` |

---

## 🏛️ 핵심 사항

**하는 일:**

- MT5 서버에 가벼운 요청을 보냅니다
- 타임아웃 기간 내에 응답을 기다립니다
- 실제 서버 상태를 테스트합니다 (단순 채널 상태가 아님)
- 타임아웃이나 오류가 발생하면 False를 반환합니다

**주요 동작:**

- ping 요청으로 get_symbols_total()을 사용합니다
- 기본 타임아웃은 5초입니다
- TimeoutError 및 모든 예외를 포착합니다
- 어떠한 상태도 변경하지 않습니다

---

## ⚡ 내부 동작

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 asyncio.timeout 컨텍스트로 요청을 감쌉니다
2. selected_only=True로 Service.get_symbols_total()을 호출합니다
3. Service가 Account.symbols_total()로 전달합니다
4. Account가 터미널에 gRPC 요청을 보냅니다
5. 타임아웃 내에 응답하면 True를 반환합니다
6. 타임아웃이나 예외가 발생하면 False를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## 사용 시점

**다음과 같은 경우에 `ping()`을 사용하세요:**

- 서버가 실제로 응답하는지 테스트할 때
- 타임아웃 후 연결을 검증할 때
- 모니터링 시스템에서 상태를 점검할 때
- 중요한 작업 전에

**사용하지 말아야 할 경우:**

- 채널 상태만 필요한 경우 (`is_connected()` 사용)
- 실제 작업을 수행하는 경우 (먼저 ping할 필요 없음)
- 고빈도 확인 (오버헤드가 너무 큼)

---

## 🔗 예제

### 예제 1: 기본 서버 Ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 서버에 ping
    responsive = await sugar.ping()

    if responsive:
        print("서버가 응답함")
    else:
        print("서버가 응답하지 않음")

# 출력:
# 서버가 응답함
```

### 예제 2: 사용자 지정 타임아웃으로 Ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2초 타임아웃으로 빠른 ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("서버가 2초 이내에 응답함")
    else:
        print("서버가 느리거나 응답하지 않음")
```

### 예제 3: 연결 상태 모니터

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # 채널과 서버를 모두 확인
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("상태: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"상태: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("재연결 중...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## 흔한 실수

**실수 1: 모든 작업마다 사용**
```python
# 나쁨: 모든 작업 전에 ping
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # 오버헤드가 너무 큼!
```

**해결책:** 각 작업 전이 아니라 주기적으로 ping하세요
```python
# 시작 시 한 번만 ping
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 이후에는 ping 없이 작업 수행
for _ in range(100):
    balance = await sugar.get_balance()
```

**실수 2: 너무 짧은 타임아웃**
```python
# 오류: 0.1초 타임아웃은 너무 짧음
responsive = await sugar.ping(timeout=0.1)
# 연결이 양호해도 실패할 수 있음
```

**해결책:** 합리적인 타임아웃을 사용하세요 (2~5초)
```python
# 네트워크 왕복에 충분한 시간을 주세요
responsive = await sugar.ping(timeout=3.0)
```

**실수 3: False 결과를 처리하지 않음**
```python
# ping 실패 시 아무 동작 없음
if not await sugar.ping():
    pass  # 이제 어떻게?
```

**해결책:** 복구 로직을 구현하세요
```python
if not await sugar.ping():
    print("ping 실패 - 재연결 시도 중")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"재연결 실패: {e}")
```

---

## 유용한 팁

**팁 1: 완전한 확인을 위해 is_connected와 결합**

```python
# 완전한 연결 확인
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # 빠른 채널 확인
    server_ok = await sugar.ping()     # 실제 서버 테스트

    return channel_ok and server_ok

# 중요한 작업 전에 사용
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**팁 2: 점진적 타임아웃 사용**
```python
# 먼저 빠른 ping을 시도하고, 그다음 더 긴 ping
async def smart_ping(sugar):
    # 빠른 시도 (1초)
    if await sugar.ping(timeout=1.0):
        return True

    # 느린 시도 (5초)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**팁 3: ping 지연 시간 로깅**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 함께 보기

- [is_connected](is_connected.md) - 채널 상태 확인
- [quick_connect](quick_connect.md) - MT5 클러스터에 연결
