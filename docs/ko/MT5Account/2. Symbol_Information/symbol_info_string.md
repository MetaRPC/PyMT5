# 심볼 문자열 속성 가져오기

> **Request:** 심볼의 문자열 타입 속성 값을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoString` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼의 단일 문자열 타입 속성 값을 가져옵니다(DESCRIPTION, CURRENCY_BASE, PATH 등).
* **왜 필요한가.** 통화 코드, 설명, 메타데이터 같은 특정 텍스트 심볼 속성을 얻습니다.
* **언제 사용하는가.** 여러 속성은 `symbol_params_many()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 문자열 심볼 속성을 조회할 때 사용합니다:

* 심볼 설명 및 표시 이름 가져오기
* 통화 코드(base, profit, margin) 가져오기
* 심볼 경로 및 분류 확인
* 거래소 및 ISIN 정보 가져오기
* 심볼 수식 및 메타데이터 조회
* 은행 및 국가 정보 확인

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_info_string - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**요청 메시지:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 입력

| 파라미터    | 타입                             | 설명                                           |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | 심볼 이름                                      |
| `property`  | `SymbolInfoStringProperty` (enum) | 가져올 속성(DESCRIPTION, PATH 등)             |
| `deadline`    | `datetime` (optional)             | gRPC 호출의 데드라인(UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트 |

---

## ⬆️ 출력

| 필드    | 타입     | Python 타입 | 설명                               |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | 속성의 문자열 값                   |

**반환 값:** 메서드는 요청한 속성을 담은 `value` 필드를 가진 `SymbolInfoStringData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 market_info 모듈의 전체 enum 경로를 사용하세요.

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | 심볼 기준 |
| `SYMBOL_CATEGORY` | 1 | 심볼 카테고리 |
| `SYMBOL_COUNTRY` | 2 | 심볼 국가 |
| `SYMBOL_SECTOR_NAME` | 3 | 섹터 이름 |
| `SYMBOL_INDUSTRY_NAME` | 4 | 산업 이름 |
| `SYMBOL_CURRENCY_BASE` | 5 | 기준 통화 |
| `SYMBOL_CURRENCY_PROFIT` | 6 | 수익 통화 |
| `SYMBOL_CURRENCY_MARGIN` | 7 | 증거금 통화 |
| `SYMBOL_BANK` | 8 | 피더 은행 |
| `SYMBOL_DESCRIPTION` | 9 | 심볼 설명 |
| `SYMBOL_EXCHANGE` | 10 | 거래소 이름 |
| `SYMBOL_FORMULA` | 11 | 커스텀 심볼용 수식 |
| `SYMBOL_ISIN` | 12 | ISIN 코드 |
| `SYMBOL_PAGE` | 13 | 웹 페이지 URL |
| `SYMBOL_PATH` | 14 | 심볼 트리에서의 심볼 경로 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 심볼 설명 가져오기
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"설명: {desc.value}")

# 통화 쌍 가져오기
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"쌍: {base.value}/{profit.value}")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **값 접근:** 반환된 `SymbolInfoStringData` 객체에는 문자열을 담은 `.value` 필드가 있습니다.
* **통화 속성:** CURRENCY_BASE, CURRENCY_PROFIT, CURRENCY_MARGIN은 증거금 및 수익 계산에 필수적입니다.
* **경로 형식:** SYMBOL_PATH는 백슬래시 구분자를 사용합니다(예: "Forex\\Majors\\EURUSD").
* **빈 값:** 일부 속성은 브로커가 설정하지 않은 경우 빈 문자열을 반환할 수 있습니다.
* **ISIN 코드:** 주식 및 채권 같은 증권에만 사용할 수 있습니다.

---

## 🔗 사용 예제

### 1) 심볼 설명 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 심볼 설명 가져오기
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"설명: {result.value}")  # 출력: 설명: Euro vs US Dollar
```

### 2) 통화 세 쌍(base, profit, margin) 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 세 가지 통화 코드 모두 가져오기
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD 통화:")
print(f"  기준: {base.value}")      # XAU (금)
print(f"  수익: {profit.value}")  # USD
print(f"  증거금: {margin.value}")  # USD
```

### 3) 심볼 경로 가져오기 및 계층 분석

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# 경로 계층 분석
path = result.value
folders = path.split("\\")

print(f"심볼 경로: {path}")
print(f"계층: {' > '.join(folders)}")
# 출력: 계층: Forex > Majors > EURUSD
```

### 4) 주식의 ISIN 코드 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN 사용 불가")
```

### 5) 거래소 이름 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"거래소: {result.value}")
```

### 6) 심볼 메타데이터 표시

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """심볼의 종합적인 문자열 메타데이터를 표시합니다"""

    # 설명 가져오기
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # 경로 가져오기
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # 통화 가져오기
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"심볼 메타데이터: {symbol}")
    print(f"  설명: {desc.value}")
    print(f"  경로: {path.value}")
    print(f"  기준 통화: {base_curr.value}")
    print(f"  수익 통화: {profit_curr.value}")

# 사용
await display_symbol_metadata(account, "EURUSD")
```

### 7) 타임아웃과 함께 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"설명: {result.value}")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

---

## 📚 함께 보기

* [symbol_info_double](./symbol_info_double.md) - double 속성 가져오기
* [symbol_info_integer](./symbol_info_integer.md) - 정수 속성 가져오기
* [symbol_params_many](./symbol_params_many.md) - 모든 심볼 파라미터를 한 번에 가져오기
