# MT5 클러스터에 빠른 연결 (`quick_connect`)

> **Sugar 메서드:** 클러스터 이름으로 MT5 서버에 연결하는 가장 쉬운 방법입니다.

**API 정보:**

* **메서드:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **반환:** 없음 (실패 시 예외 발생)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | 예 | - | MT5 클러스터 식별자 (예: "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | 아니요 | `30` | 터미널이 준비될 때까지 기다리는 시간(초) |
| `**kwargs` | - | 아니요 | - | 향후 호환 가능한 연결 옵션을 위해 예약됨 |

---

## 반환 값

| 유형 | 설명 |
|------|-------------|
| `None` | 성공 시 아무것도 반환하지 않으며, 실패 시 예외를 발생시킴 |

**발생시키는 예외:**

- MT5Account에서 자격 증명에 접근할 수 없으면 `RuntimeError`
- 클러스터 연결이 실패하면 `Exception`

---

## 🏛️ 핵심 사항

**하는 일:**

- 클러스터 이름을 사용하여 MT5 서버에 연결합니다
- MT5Account의 자격 증명을 사용합니다
- 터미널과의 연결을 검증합니다
- 터미널이 준비될 때까지 최대 30초 기다립니다
- 서버로부터 세션 GUID를 업데이트합니다

**주요 동작:**

- 가장 간단한 연결 방법입니다 (클러스터 이름만 필요)
- 내부적으로 connect_by_server_name을 사용합니다
- 터미널이 준비되거나 타임아웃될 때까지 블로킹합니다
- 재연결이나 계좌 전환에 적합합니다

---

## ⚡ 내부 동작

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**호출 체인:**

1. Sugar가 기반이 되는 MT5Account에 접근합니다
2. user 및 password 속성이 존재하는지 검증합니다
3. 클러스터 이름으로 Account.connect_by_server_name()을 호출합니다
4. Account가 터미널에 ConnectEx gRPC 요청을 보냅니다
5. 터미널이 자격 증명을 검증하고 연결합니다
6. 30초 타임아웃으로 terminal_is_alive를 기다립니다
7. 서버 응답으로부터 세션 GUID를 업데이트합니다
8. 성공 시 반환하거나 예외를 발생시킵니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## 사용 시점

**다음과 같은 경우에 `quick_connect()`를 사용하세요:**

- MT5 서버에 처음 연결할 때
- 연결이 끊긴 후 재연결할 때
- demo/live 클러스터 간 전환할 때
- 복잡한 설정 없이 간단히 연결할 때

**사용하지 말아야 할 경우:**

- 사용자 지정 연결 파라미터가 필요한 경우
- 클러스터 이름을 모르는 경우
- 논블로킹 연결을 원하는 경우

---

## 🔗 예제

### 예제 1: 기본 연결

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # 자격 증명으로 account 생성
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro 데모 클러스터에 연결
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("연결 성공")

    # 연결 확인
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"잔고: ${balance}")
```

### 예제 2: 사용자 지정 타임아웃으로 연결

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 터미널이 준비될 때까지 최대 60초 허용
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("연결됨")
```

### 예제 3: 실패 시 자동 재연결

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"연결 시도 {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("연결 성공")
            break

        except Exception as e:
            print(f"시도 {attempt} 실패: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6초
                print(f"{wait_time}초 후 재시도...")
                await asyncio.sleep(wait_time)
            else:
                print("모든 연결 시도 실패")
                raise

    # 연결 확인
    if await sugar.ping():
        print("서버가 응답함")
```

---

## 흔한 실수

**실수 1: 잘못된 클러스터 이름**
```python
# 오류: 클러스터 이름이 존재하지 않거나 오타
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # 잘못된 하이픈
except Exception as e:
    print(e)  # 연결 실패
```

**해결책:** 브로커가 제공하는 정확한 클러스터 이름을 사용하세요
```python
# 브로커 문서에서 클러스터 이름을 확인하세요
await sugar.quick_connect("FxPro-MT5 Demo")  # 올바름
```

**실수 2: 자격 증명이 설정되지 않음**
```python
# 오류: 자격 증명 없이 MT5Account를 생성함
account = MT5Account(id_=uuid4())  # user/password 없음
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**해결책:** 항상 자격 증명과 함께 create()를 사용하세요
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**실수 3: 연결 실패를 처리하지 않음**

```python
# 오류 처리 없음
await sugar.quick_connect("FxPro-MT5 Demo")
# 실패하면 프로그램이 중단됨
```

**해결책:** try-except로 감싸세요
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("연결됨")
except Exception as e:
    print(f"연결 실패: {e}")
    # 적절히 처리
```

---

## 유용한 팁

**팁 1: 클러스터 이름을 설정 파일에 저장**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**팁 2: 연결 후 연결 상태 확인**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# 채널과 서버를 모두 확인
assert sugar.is_connected(), "채널이 연결되지 않음"
assert await sugar.ping(), "서버가 응답하지 않음"

print("완전히 연결되고 확인됨")
```

**팁 3: demo와 live 간 전환**
```python
# demo에 연결
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO에서 거래 중")

# 이후: live로 전환 (다른 계좌를 사용하는 경우)
# 참고: live 자격 증명으로 새 MT5Account를 생성해야 함
# quick_connect()는 기존 자격 증명을 사용함
```

**팁 4: 자동 정리를 위한 컨텍스트 사용**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # 거래 작업 수행
        balance = await sugar.get_balance()
        print(f"잔고: ${balance}")

    finally:
        # 필요 시 정리
        print("세션 종료")
```

---

## 📚 함께 보기

- [is_connected](is_connected.md) - 연결 상태 확인
- [ping](ping.md) - 서버 응답 테스트
