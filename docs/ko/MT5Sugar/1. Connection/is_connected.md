# 연결 상태 확인 (`is_connected`)

> **Sugar 메서드:** MT5 서버와의 gRPC 연결이 활성 상태인지 확인합니다.

**API 정보:**

* **메서드:** `sugar.is_connected()`
* **반환:** 연결되어 있으면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)
* **유형:** 동기 메서드 (async/await 불필요)

---

## 메서드 시그니처

```python
def is_connected(self) -> bool
```

---

## 🔽 입력 파라미터

없음

---

## 반환 값

| 유형 | 설명 |
|------|-------------|
| `bool` | gRPC 채널이 READY 또는 IDLE 상태이면 `True`, 그렇지 않으면 `False` |

---

## 🏛️ 핵심 사항

**하는 일:**

- gRPC 채널의 연결 상태를 확인합니다
- READY 또는 IDLE 상태에서 True를 반환합니다
- 채널을 사용할 수 없거나 오류 상태이면 False를 반환합니다
- 연결을 시도하지 않습니다 (논블로킹 확인)

**주요 동작:**

- 동기 메서드입니다 (await 불필요)
- 언제든지 호출해도 안전합니다 (예외를 포착함)
- 연결 상태를 변경하지 않습니다
- 예외가 발생하면 False를 반환합니다

---

## ⚡ 내부 동작

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**호출 체인:**

1. Sugar가 service에서 기반이 되는 MT5Account에 접근합니다
2. account에 channel 속성이 있는지 확인합니다
3. try_to_connect=False로 channel.get_state()를 호출합니다
4. 상태를 READY 또는 IDLE과 비교합니다
5. 연결되어 있으면 True, 그렇지 않으면 False를 반환합니다
6. 모든 예외를 포착하고 False를 반환합니다

**관련 파일:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## 사용 시점

**다음과 같은 경우에 `is_connected()`를 사용하세요:**

- 작업 전에 연결을 확인할 때
- 연결 상태 모니터링을 구현할 때
- 중요한 작업 전에 상태를 검증할 때
- 연결 재시도 로직을 구성할 때

**사용하지 말아야 할 경우:**

- 서버에 ping을 보내려는 경우 (`ping()` 사용)
- 서버가 실제로 응답하는지 확인해야 하는 경우
- 연결을 설정하려는 경우 (quick_connect() 사용)

---

## 🔗 예제

### 예제 1: 기본 연결 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar 인스턴스 생성
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# 연결 확인 (await 불필요 - 동기)
if sugar.is_connected():
    print("MT5 서버에 연결됨")
else:
    print("연결되지 않음")

# 출력:
# MT5 서버에 연결됨
```

### 예제 2: 조건부 작업

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 먼저 연결
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 작업 전에 확인
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"잔고: ${balance}")
    else:
        print("잔고를 가져올 수 없음 - 연결되지 않음")
```

### 예제 3: 연결 모니터링 루프

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 10초마다 연결 모니터링
    while True:
        if sugar.is_connected():
            print("연결 정상")
        else:
            print("연결 끊김 - 재연결 중...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## 흔한 실수

**실수 1: ping과 혼동**
```python
# is_connected()는 채널 상태만 확인하며 서버 상태는 확인하지 않습니다
if sugar.is_connected():
    # 채널은 열려 있지만 서버가 응답하지 않을 수 있습니다
    pass
```

**해결책:** 실제 서버 상태 확인에는 ping()을 사용하세요
```python
# 채널 상태 확인
channel_ok = sugar.is_connected()

# 서버 응답 확인
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("완전히 연결되어 있고 응답함")
```

**실수 2: await 사용 (동기 메서드임)**
```python
# 오류: is_connected()는 비동기가 아닙니다
connected = await sugar.is_connected()  # SyntaxError
```

**해결책:** await 없이 호출하세요
```python
# 올바름: 동기 호출
connected = sugar.is_connected()
```

**실수 3: False가 영구적인 실패를 의미한다고 가정**
```python
if not sugar.is_connected():
    print("연결이 영구적으로 끊김")
    # 반드시 그런 것은 아님 - 단지 초기화 중일 수 있음
```

**해결책:** 재시도 로직과 결합하세요
```python
if not sugar.is_connected():
    print("연결되지 않음 - 연결 시도 중")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## 유용한 팁

**팁 1: 빠른 사전 확인**
```python
# 중요한 작업 전에 확인
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 작업 진행
balance = await sugar.get_balance()
```

**팁 2: 디버깅을 위한 어서션에서 사용**
```python
# 테스트 전에 연결 확인
assert sugar.is_connected(), "테스트 전에 연결되어 있어야 함"

# 테스트 작업 실행
await sugar.buy_market(volume=0.01)
```

**팁 3: 연결 상태 변화 로깅**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("연결 복구됨")
        else:
            print("연결 끊김")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 함께 보기

- [ping](ping.md) - 서버 응답 테스트
- [quick_connect](quick_connect.md) - MT5 클러스터에 연결
