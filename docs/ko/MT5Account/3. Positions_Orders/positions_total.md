# 열린 포지션의 총 개수 가져오기

> **요청:** 거래 계좌에서 현재 열려 있는 포지션의 총 개수.

**API 정보:**

* **저수준 API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradeFunctions`
* **Proto 정의:** `PositionsTotal` (`mt5-term-api-trade-functions.proto`에 정의됨)
* **이 메서드의 enum:** 0개 (단순 개수만)

### RPC

* **서비스:** `mt5_term_api.TradeFunctions`
* **메서드:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **저수준 클라이언트 (생성됨):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 상세 포지션 데이터를 가져오지 않고 열린 포지션의 총 개수를 가져옵니다.
* **왜 필요한가.** 열린 포지션을 빠르게 확인합니다. 리스크 관리 및 거래 로직에 유용합니다.
* **언제 사용하는가.** 개수만 필요할 때 사용하세요. 전체 포지션 상세 정보는 `opened_orders()`를 사용하세요.

---

## 🎯 목적

열린 포지션의 단순 개수를 가져오는 데 사용합니다:

* 열린 포지션이 있는지 확인
* 새 거래를 실행하기 전에 포지션 개수 모니터링
* 포지션 한도 구현 (최대 동시 포지션 수)
* 전체 포지션 데이터를 로드하지 않고 빠른 상태 확인
* 효율적 - 최소한의 데이터 전송

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [positions_total - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## 메서드 시그니처

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**요청 메시지:**

```protobuf
message Empty {
  // No parameters needed
}
```

**응답 메시지:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 입력

| 파라미터      | 유형                    | 설명                                                     |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (선택)       | gRPC 호출의 기한 (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하기 위한 이벤트                       |

**추가 파라미터 없음** - 이 메서드는 총 개수만 반환합니다.

**Deadline 옵션:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline 지정 (권장)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. 취소 이벤트 지정
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline 미지정 (설정된 경우 기본 timeout 사용)
result = await account.positions_total()
```

---

## ⬆️ 출력 - `PositionsTotalData`

| 필드              | 유형    | Python 유형 | 설명                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | 현재 열려 있는 포지션의 총 개수                   |

**반환 값:** 이 메서드는 `total_positions` 필드를 속성으로 접근할 수 있는 `PositionsTotalData` 객체를 반환합니다.

**개수 접근:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"열린 포지션: {count}")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **기본 timeout:** `deadline`이 `None`이면 메서드는 무한정 (또는 서버 timeout까지) 대기합니다.
* **가벼움:** 이 메서드는 개수만 반환합니다 - 전체 포지션 상세 정보는 `opened_orders()`를 사용하세요.
* **연결 필요:** 이 메서드를 사용하기 전에 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출해야 합니다.
* **실시간 개수:** 개수는 호출 시점의 현재 상태를 반영합니다.
* **스레드 안전성:** 모든 async 메서드는 여러 asyncio 작업에서 동시에 호출해도 안전합니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다. 명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 열린 포지션 총 개수 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # 계좌 인스턴스 생성
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # 먼저 연결
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # deadline 설정
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 총 포지션 가져오기
        data = await account.positions_total(deadline=deadline)

        print(f"열린 포지션 총 개수: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 열린 포지션이 있는지 확인

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    열린 포지션이 있는지 확인합니다.

    Returns:
        열린 포지션이 있으면 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions}개의 포지션이 열려 있음")
    else:
        print("[OK] 열린 포지션 없음")

    return has_positions

# 사용법:
if await has_open_positions(account):
    print("계좌에 활성 포지션이 있음")
else:
    print("계좌가 flat 상태임")
```

### 3) 포지션 한도 검사기

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    현재 포지션 개수가 한도 미만인지 확인합니다.

    Args:
        account: MT5Account 인스턴스
        max_positions: 허용되는 최대 열린 포지션 수

    Returns:
        포지션을 더 열 수 있으면 True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] 포지션 한도 도달: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] {remaining}개의 포지션을 더 열 수 있음")
    return True

# 사용법:
if await check_position_limit(account, max_positions=5):
    # 새 주문 실행
    pass
else:
    print("새 포지션을 열 수 없음 - 한도 도달")
```

### 4) 포지션 개수 모니터링

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    N초마다 포지션 개수를 모니터링합니다.

    Args:
        account: MT5Account 인스턴스
        interval: 초 단위 업데이트 간격
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] 포지션 열림: 총 {count}")
                else:
                    print(f"[-] 포지션 청산됨: 총 {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] 포지션: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 사용법:
# await monitor_positions(account, interval=5.0)  # 5초마다 업데이트
```

### 5) 거래 전 검증

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    계좌가 새 포지션을 수용할 수 있는지 검증합니다.

    Args:
        account: MT5Account 인스턴스
        max_positions: 허용되는 최대 동시 포지션 수

    Returns:
        거래가 허용되면 True
    """
    # 포지션 개수 가져오기
    data = await account.positions_total()
    count = data.total_positions

    # 포지션 한도 확인
    if count >= max_positions:
        print(f"[ERROR] 포지션 한도 초과: {count}/{max_positions}")
        return False

    print(f"[OK] 현재 포지션: {count}/{max_positions}")
    return True

# 사용법:
if await validate_can_trade(account, max_positions=10):
    # 주문 실행
    pass
else:
    print("거래 차단됨 - 포지션이 너무 많음")
```

### 6) 포지션이 모두 청산될 때까지 대기

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    모든 포지션이 청산될 때까지 대기합니다.

    Args:
        account: MT5Account 인스턴스
        timeout_seconds: 대기할 최대 시간
        check_interval: 확인 주기

    Raises:
        TimeoutError: timeout 내에 포지션이 청산되지 않으면 발생
    """
    import time
    start_time = time.time()

    print("모든 포지션이 청산되기를 대기 중...")

    while True:
        # timeout 확인
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {timeout_seconds}초 후에도 {data.total_positions}개의 포지션이 여전히 열려 있음"
            )

        # 포지션 개수 가져오기
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] 모든 포지션 청산됨")
            return

        print(f"[INFO] 대기 중... {count}개의 포지션이 여전히 열려 있음")
        await asyncio.sleep(check_interval)

# 사용법:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) 포지션 개수 경고 시스템

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    포지션 개수가 임계값에 도달하면 경고합니다.

    Args:
        account: MT5Account 인스턴스
        warning_threshold: 이 개수에서 경고
        critical_threshold: 이 개수에서 심각
        interval: 초 단위 확인 간격
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count}개 포지션 - 한도 도달!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count}개 포지션 - 한도 접근 중")
            else:
                print(f"[OK] {count}개 포지션")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 사용법:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) 포지션 개수를 목표와 비교

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    현재 포지션을 목표와 비교합니다.

    Args:
        account: MT5Account 인스턴스
        target_positions: 목표 포지션 수

    Returns:
        비교 데이터가 담긴 dictionary
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 목표에 정확히 도달: {current}개 포지션")
    elif difference > 0:
        print(f"[INFO] 목표보다 {abs(difference)}개 많음 ({current}/{target_positions})")
    else:
        print(f"[INFO] 목표보다 {abs(difference)}개 적음 ({current}/{target_positions})")

    return result

# 사용법:
result = await compare_with_target(account, target_positions=5)
print(f"상태: {result['status']}")
```

---

## 공통 패턴

### 빠른 포지션 확인

```python
async def is_flat(account: MT5Account) -> bool:
    """계좌에 열린 포지션이 없는지 확인"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### 포지션 한도 가드

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """포지션을 하나 더 열 수 있는지 확인"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### 거래 전 리스크 확인

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """거래 전 포괄적인 리스크 확인"""
    data = await account.positions_total()

    # 동시 포지션은 10개를 넘지 않음
    if data.total_positions >= 10:
        print("[ERROR] 열린 포지션이 너무 많음")
        return False

    print(f"[OK] 리스크 확인 통과 ({data.total_positions}개 포지션)")
    return True
```

---

## 📚 함께 보기

* [opened_orders](./opened_orders.md) - 모든 열린 주문과 포지션의 전체 상세 정보 가져오기
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID만 가져오기 (opened_orders보다 가벼움)
* [positions_history](./positions_history.md) - 과거 청산 포지션 가져오기
