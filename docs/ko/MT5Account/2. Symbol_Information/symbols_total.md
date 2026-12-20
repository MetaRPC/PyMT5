# 전체 심볼 개수 가져오기

> **Request:** 트레이딩 플랫폼에서 사용 가능한 심볼의 전체 개수.

**API 정보:**

* **저수준 API:** `MT5Account.symbols_total(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolsTotal` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 플랫폼에서 사용 가능한 심볼의 전체 개수를 가져옵니다.
* **왜 필요한가.** 전체 심볼 또는 Market Watch 심볼만, 사용 가능한 심볼이 몇 개인지 확인합니다.
* **언제 사용하는가.** 빠른 심볼 개수 확인에 사용합니다. 심볼 순회에는 여러 번의 `symbol_name()` 호출보다 `symbol_params_many()`(단일 호출)를 선호하세요.

---

## 🎯 목적

심볼 개수를 얻을 때 사용합니다:

* 플랫폼의 전체 심볼 개수 확인
* Market Watch의 심볼 개수 세기
* 심볼 가용성 검증
* 심볼 순회 전 빠른 확인
* 심볼 목록 변화 모니터링

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbols_total - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## 메서드 시그니처

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**요청 메시지:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**응답 메시지:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**파라미터 매핑:**
- Python 파라미터 `selected_only`는 protobuf 필드 `mode`에 매핑됩니다

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = Market Watch 심볼만 세기, False = 전체 세기      |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                      |

**사용:**

```python
from datetime import datetime, timedelta

# 전체 심볼 세기
data = await account.symbols_total(selected_only=False)

# Market Watch 심볼만 세기
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ 출력 - `SymbolsTotalData`

| 필드    | 타입    | Python 타입 | 설명                                             |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | 심볼의 전체 개수                                 |

**반환 값:** 메서드는 `total` 필드를 포함하는 `SymbolsTotalData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

이 메서드는 enum을 사용하지 않습니다.

---

## 🧩 참고 및 팁

* **자동 재연결:** 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **Market Watch vs 전체:** `selected_only=True`는 Market Watch에 표시된 심볼만 세고, `False`는 사용 가능한 모든 심볼을 셉니다.
* **연결 필요:** 먼저 `connect_by_host_port()` 또는 `connect_by_server_name()`를 호출하세요.
* **스레드 안전성:** 여러 asyncio 작업에서 동시에 안전하게 호출할 수 있습니다.
* **성능:** 이것은 가벼운 호출입니다 - 작업 전 검증에 자유롭게 사용하세요.
* **반환 타입:** 메서드는 `SymbolsTotalData` protobuf 객체를 반환합니다(Python 타입은 필드 타입과 일치).

---

## 🔗 사용 예제

### 1) 전체 심볼 개수 가져오기

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 전체 심볼 세기
        data_all = await account.symbols_total(selected_only=False)
        print(f"사용 가능한 전체 심볼: {data_all.total}")

        # Market Watch 심볼 세기
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch 심볼: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch와 전체 심볼 비교

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch와 사용 가능한 전체 심볼을 비교합니다"""
    # 개수 가져오기
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\n심볼 통계:")
    print(f"  전체 사용 가능: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Market Watch에 없음: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# 사용:
stats = await compare_symbol_counts(account)
```

### 3) 심볼 사용 가능 여부 확인

```python
async def has_symbols(account: MT5Account) -> bool:
    """사용 가능한 심볼이 있는지 확인합니다"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total}개 심볼 사용 가능")
        return True
    else:
        print("[WARNING] 사용 가능한 심볼 없음")
        return False

# 사용:
if await has_symbols(account):
    print("거래 준비 완료")
```

### 4) 심볼 개수 변화 모니터링

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """심볼 개수의 변화를 모니터링합니다"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Market Watch에 심볼 추가됨: 총 {count}")
                else:
                    print(f"[-] Market Watch에서 심볼 제거됨: 총 {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count}개 심볼")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 사용:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) 순회 전 검증

```python
async def iterate_symbols_safe(account: MT5Account):
    """검증과 함께 심볼을 안전하게 순회합니다"""
    # 먼저 개수 확인
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch에 심볼 없음")
        return []

    print(f"[OK] {data.total}개 심볼 찾음")

    # 이제 순회해도 안전
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# 사용:
symbols = await iterate_symbols_safe(account)
print(f"심볼: {symbols}")
```

### 6) Market Watch 사용량 계산

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch 사용량 통계를 계산합니다"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch 사용량:")
    print(f"  {total}개 중 {used}개 심볼 사용 중({usage_pct:.1f}%)")

    return result

# 사용:
usage = await calculate_mw_usage(account)
```

### 7) 심볼 로드 대기

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """최소 개수의 심볼이 사용 가능해질 때까지 대기합니다"""
    import time
    start_time = time.time()

    print(f"최소 {min_symbols}개 심볼 대기 중...")

    while True:
        # 타임아웃 확인
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"타임아웃: {timeout_seconds}초 후에도 심볼이 로드되지 않음")

        # 심볼 개수 확인
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count}개 심볼 로드됨")
            return count

        print(f"[INFO] 대기 중... ({count}개 심볼)")
        await asyncio.sleep(check_interval)

# 사용:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) 심볼 통계 로깅

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """종합적인 심볼 통계를 기록합니다"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("심볼 통계")
    logging.info("=" * 60)
    logging.info(f"사용 가능한 전체 심볼: {all_data.total}")
    logging.info(f"Market Watch 심볼: {mw_data.total}")
    logging.info(f"숨겨진 심볼: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# 사용:
await log_symbol_statistics(account)
```

---

## 일반 패턴

### 빠른 개수 확인

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch 심볼 개수 가져오기"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### 심볼 로드 검증

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """심볼이 로드되었는지 확인합니다"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 함께 보기

* [symbol_params_many](./symbol_params_many.md) - 모든 심볼의 종합 파라미터 가져오기(순회에 권장)
* [symbol_name](./symbol_name.md) - 인덱스로 심볼 이름 가져오기
* [symbol_exist](./symbol_exist.md) - 특정 심볼이 존재하는지 확인
* [symbol_select](./symbol_select.md) - Market Watch에서 심볼 추가/제거
