# 인덱스로 심볼 이름 가져오기

> **Request:** 인덱스 위치로 심볼 이름을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_name(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolName` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼 목록에서 숫자 인덱스 위치로 심볼 이름을 가져옵니다.
* **왜 필요한가.** 심볼을 순차적으로 열거하고, 사용 가능한 심볼을 프로그래밍 방식으로 순회합니다.
* **언제 사용하는가.** `symbols_total()`와 함께 사용해 전체 심볼 또는 Market Watch 심볼을 순회합니다.

---

## 🎯 목적

심볼을 열거할 때 사용합니다:

* 사용 가능한 모든 심볼 순회
* 위치로 Market Watch 심볼 가져오기
* 프로그래밍 방식으로 심볼 목록 구성
* 심볼 선택 UI 구현
* 사용 가능한 트레이딩 상품 발견
* 인덱스 위치를 심볼 이름에 매핑

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_name - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**요청 메시지:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | 심볼 인덱스(0부터 시작)                                 |
| `selected`    | `bool` (required)       | True = Market Watch만, False = 사용 가능한 모든 심볼    |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                      |

---

## ⬆️ 출력

| 필드   | 타입     | Python 타입 | 설명                               |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | 지정된 인덱스의 심볼 이름          |

**반환 값:** 메서드는 심볼 이름을 담은 `name` 필드를 포함하는 `SymbolNameData` 객체를 반환합니다.

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **값 접근:** 반환된 객체에는 심볼 이름 문자열을 담은 `.name` 필드가 있습니다.
* **인덱스 범위:** 유효한 인덱스는 0부터 `symbols_total() - 1`까지입니다. 범위를 벗어난 인덱스는 오류를 발생시킵니다.
* **Selected vs 전체:** Market Watch 심볼에는 `selected=True`, 모든 브로커 심볼에는 `selected=False`를 사용하세요.
* **순서 의존성:** Market Watch가 수정되면 호출 간에 심볼 순서가 바뀔 수 있습니다.
* **0부터 시작하는 인덱싱:** 첫 번째 심볼은 인덱스 1이 아니라 0에 있습니다.
* **symbols_total과 결합:** 유효한 인덱스 범위를 얻으려면 항상 `symbols_total()`를 먼저 호출하세요.

---

## 🔗 사용 예제

### 1) 모든 Market Watch 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch의 모든 심볼 목록을 가져옵니다"""

    # Market Watch 심볼 전체 개수 가져오기
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch에서 {total}개 심볼 찾음")

    # 순회하며 모든 심볼 이름 수집
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# 사용
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch 심볼: {mw_symbols}")
```

### 2) 브로커에서 사용 가능한 모든 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """브로커에서 사용 가능한 모든 심볼 목록을 가져옵니다"""

    # 전체 심볼 개수 가져오기
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"브로커에서 전체 {total}개 심볼 찾음")

    # 순회하며 모든 심볼 이름 수집
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# 사용
all_symbols = await get_all_broker_symbols(account)
print(f"사용 가능한 전체 심볼: {len(all_symbols)}")
```

### 3) 처음 10개 Market Watch 심볼 출력

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch의 처음 N개 심볼을 표시합니다"""

    print(f"처음 {count}개 Market Watch 심볼:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] 인덱스 {i}: {e}")
            break

# 사용
await print_first_symbols(account, count=10)
```

### 4) 패턴과 일치하는 심볼 찾기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """텍스트 패턴과 일치하는 심볼을 찾습니다"""

    # 전체 개수 가져오기
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # 일치하는 심볼 검색
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# 사용
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"'USD'를 포함하는 심볼 {len(usd_symbols)}개 찾음: {usd_symbols}")
```

### 5) Market Watch와 사용 가능한 전체 심볼 비교

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch 심볼과 사용 가능한 전체 심볼을 비교합니다"""

    # Market Watch 심볼 가져오기
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # 모든 브로커 심볼 가져오기
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"심볼 통계:")
    print(f"  Market Watch: {mw_total}개 심볼")
    print(f"  브로커에서 사용 가능: {all_total}개 심볼")
    print(f"  Market Watch에 없음: {all_total - mw_total}개 심볼")

# 사용
await compare_symbol_lists(account)
```

### 6) 오류 처리와 함께 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """견고한 오류 처리와 함께 심볼을 가져옵니다"""

    symbols = []

    try:
        # 전체 개수 가져오기
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # 오류 처리와 함께 순회
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"인덱스 {i}에서 심볼 가져오기 오류: {e}")
                # 다음 심볼로 계속
                continue

        print(f"{total}개 중 {len(symbols)}개 심볼을 성공적으로 가져옴")

    except Exception as e:
        print(f"심볼 개수 가져오기 오류: {e}")

    return symbols

# 사용
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) 타임아웃과 함께 심볼 이름 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 데드라인 설정
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"첫 번째 심볼: {symbol_data.name}")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 8) 메타데이터와 함께 심볼 딕셔너리 구성

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """인덱스를 심볼 정보에 매핑하는 딕셔너리를 구성합니다"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # 추가 정보 가져오기
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# 사용
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 함께 보기

* [symbols_total](./symbols_total.md) - 전체 심볼 개수 가져오기(symbol_name 호출 전에 사용)
* [symbol_exist](./symbol_exist.md) - 특정 심볼이 존재하는지 확인
* [symbol_select](./symbol_select.md) - Market Watch에서 심볼 추가/제거
