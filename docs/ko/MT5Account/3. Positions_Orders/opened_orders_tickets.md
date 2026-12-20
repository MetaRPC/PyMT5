# 열린 주문 및 포지션의 ticket ID 가져오기

> **요청:** 현재 열려 있는 모든 주문과 포지션의 ticket ID (전체 상세 정보에 대한 가벼운 대안).

**API 정보:**

* **저수준 API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `OpenedOrdersTickets` (`mt5-term-api-account-helper.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **저수준 클라이언트 (생성됨):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 전체 상세 정보 없이 열린 주문과 포지션의 ticket ID만 가져옵니다.
* **왜 필요한가.** 어떤 주문/포지션이 존재하는지 가볍게 확인합니다. `opened_orders()`보다 효율적입니다.
* **언제 사용하는가.** ticket ID만 필요할 때 사용하세요. 전체 상세 정보는 `opened_orders()`를 사용하세요.

---

## 🎯 목적

ticket ID만 가져오는 데 사용합니다:

* 현재 어떤 주문/포지션이 열려 있는지 확인
* 이후 조회를 위해 ticket ID 추적
* 새/청산된 주문을 효율적으로 모니터링
* 전체 `opened_orders()`보다 가벼운 페이로드
* 전체 상세 정보를 가져오기 전에 빠른 존재 여부 확인

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [opened_orders_tickets - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## 메서드 시그니처

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**요청 메시지:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**응답 메시지:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 입력

| 파라미터      | 유형                    | 설명                                                     |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (선택)       | gRPC 호출의 기한 (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하기 위한 이벤트                       |

**추가 파라미터 없음** - 이 메서드는 ticket ID만 반환합니다.

**Deadline 옵션:**

```python
from datetime import datetime, timedelta, timezone

# deadline 지정
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline 미지정
data = await account.opened_orders_tickets()
```

---

## ⬆️ 출력 - `OpenedOrdersTicketsData`

| 필드                        | 유형                | Python 유형    | 설명                                             |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | 대기 주문 ticket ID 목록                         |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | 열린 포지션 ticket ID 목록                       |

**반환 값:** 이 메서드는 두 목록을 속성으로 접근할 수 있는 `OpenedOrdersTicketsData` 객체를 반환합니다.

---

## 🧱 관련 enum (proto)

이 메서드는 enum을 사용하지 않습니다.

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **가벼움:** ticket ID만 반환됩니다 - `opened_orders()`보다 훨씬 작은 페이로드입니다.
* **두 개의 별도 목록:** 주문 tickets와 포지션 tickets는 별도의 목록에 있습니다.
* **연결 필요:** 먼저 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출해야 합니다.
* **스레드 안전성:** 여러 asyncio 작업에서 동시에 호출해도 안전합니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다. 명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 모든 ticket ID 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"주문 tickets: {data.opened_orders_tickets}")
        print(f"포지션 tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ticket이 존재하는지 확인

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """열린 주문/포지션에 ticket ID가 존재하는지 확인"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} 발견")
    else:
        print(f"[INFO] Ticket #{ticket} 미발견")

    return exists

# 사용법:
if await ticket_exists(account, 123456):
    print("주문/포지션이 여전히 열려 있음")
```

### 3) ticket 변경 모니터링

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ticket ID의 변경 모니터링"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 새 ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] 청산된 ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 사용법:
# await monitor_tickets(account, interval=5.0)
```

### 4) 모든 ticket 합쳐서 가져오기

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """모든 주문 및 포지션 tickets를 합쳐서 가져오기"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] 전체 tickets: {len(all_tickets)}")
    return all_tickets

# 사용법:
tickets = await get_all_tickets(account)
print(f"모든 tickets: {tickets}")
```

### 5) 이전 스냅샷과 비교

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """현재 tickets를 이전 스냅샷과 비교"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] 새 주문: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] 청산된 주문: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] 새 포지션: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] 청산된 포지션: {result['closed_positions']}")

    return result

# 사용법:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## 공통 패턴

### 빠른 개수 확인

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """주문과 포지션의 개수 가져오기"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ticket 집합 연산

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """비교를 쉽게 하기 위해 ticket ID를 set으로 가져오기"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 함께 보기

* [opened_orders](./opened_orders.md) - 주문과 포지션의 전체 상세 정보 가져오기
* [positions_total](./positions_total.md) - 개수만 가져오기 (더욱 가벼움)
* [positions_history](./positions_history.md) - 과거 청산 포지션 가져오기
