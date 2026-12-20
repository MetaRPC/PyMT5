# 모든 심볼 조회 (`get_all_symbols`)

> **Sugar 메서드:** 사용 가능한 모든 거래 심볼의 전체 목록을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_all_symbols()`
* **반환값:** 심볼 이름(문자열) 목록
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 입력 파라미터

파라미터가 필요하지 않습니다.

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `List[str]` | 사용 가능한 모든 심볼 이름의 목록 (예: ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ 핵심 사항

**기능:**

- 브로커에서 사용 가능한 모든 심볼의 전체 목록을 가져옵니다
- 페이지네이션을 사용한 최적화된 일괄 가져오기를 사용합니다
- 페이지당 100개의 심볼을 반환합니다
- 개별 심볼 쿼리보다 효율적입니다

**주요 동작:**

- 페이지네이션을 자동으로 처리합니다
- 표시되는 것만이 아닌 모든 심볼을 반환합니다
- 요청당 100개의 심볼을 가져옵니다
- 수백 개의 심볼을 반환할 수 있습니다
- 전체 정보가 아닌 심볼 이름만 반환합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**호출 체인:**

1. Sugar가 페이지네이션 루프를 시작합니다 (page=1, size=100)
2. Sugar가 필터 없이 Service.get_symbol_params_many()를 호출합니다
3. Service가 Account.symbol_params_many()로 전달합니다
4. Account가 터미널로 gRPC 요청을 보냅니다
5. Sugar가 각 SymbolParams에서 name을 추출합니다
6. 모든 심볼을 가져올 때까지 페이지네이션을 계속합니다
7. 심볼 이름의 전체 목록을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 사용 시점

**다음과 같은 경우에 `get_all_symbols()`를 사용하세요:**

- 심볼 선택 UI를 만들 때
- 기회를 찾기 위해 모든 심볼을 스캔할 때
- 심볼 목록을 검증할 때
- 사용 가능한 상품을 탐색할 때
- 심볼 자동 완성 기능을 만들 때

**사용하지 말아야 할 경우:**

- 특정 심볼만 필요할 때 (하드코딩하세요)
- forex 쌍만 필요할 때 (필터링 방식 사용)
- 전체 심볼 정보가 필요할 때 (`get_symbol_info()` 사용)
- 한 심볼의 존재 여부를 확인할 때 (`is_symbol_available()` 사용)

---

## 🔗 예제

### 예제 1: 사용 가능한 모든 심볼 나열

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 심볼 가져오기
    symbols = await sugar.get_all_symbols()

    print(f"사용 가능한 총 심볼 수: {len(symbols)}")
    print(f"처음 10개 심볼: {symbols[:10]}")

# 출력:
# 사용 가능한 총 심볼 수: 358
# 처음 10개 심볼: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### 예제 2: forex 쌍만 찾기

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 심볼 가져오기
    all_symbols = await sugar.get_all_symbols()

    # 일반적인 forex 통화 코드
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # forex 쌍 필터링 (두 통화 모두 공통 목록에 있음)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"forex 쌍: {len(forex_pairs)}")
    print(forex_pairs)

# 출력:
# forex 쌍: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### 예제 3: 특정 심볼 검색

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 심볼 가져오기
    all_symbols = await sugar.get_all_symbols()

    # gold 심볼 찾기
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"gold 심볼: {gold_symbols}")

    # EUR 쌍 찾기
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR 쌍 ({len(eur_pairs)}): {eur_pairs}")

    # crypto 찾기
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"암호화폐: {crypto}")
```

---

## 흔한 실수

**실수 1: 정렬된 결과를 기대함**
```python
# 심볼이 알파벳 순서가 아닐 수 있습니다
symbols = await sugar.get_all_symbols()
# 순서는 브로커의 응답에 따라 다릅니다
```

**해결책:** 필요하면 직접 정렬하세요
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**실수 2: 결과를 캐싱하지 않음**
```python
# 모든 심볼을 반복적으로 가져오면 느립니다
for i in range(10):
    symbols = await sugar.get_all_symbols()  # 느림!
    # symbols로 작업 수행
```

**해결책:** 목록을 캐싱하세요
```python
# 한 번만 가져오기
symbols_cache = await sugar.get_all_symbols()

# 캐싱된 목록 사용
for i in range(10):
    # symbols_cache 사용
    pass
```

**실수 3: 모든 심볼이 거래 가능하다고 가정함**
```python
# 모든 심볼이 현재 거래 가능한 것은 아닙니다
symbols = await sugar.get_all_symbols()

# 일부는 비활성화되거나 제한될 수 있습니다
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # 실패할 수 있음!
```

**해결책:** 먼저 심볼이 거래 가능한지 확인하세요
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # 사용 가능 여부 확인
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # 이제 거래해도 안전함
        pass
```

---

## 프로 팁

**팁 1: TTL과 함께 심볼 캐싱**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """1시간 캐시로 심볼을 가져옵니다."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# 사용 예
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**팁 2: 유형별 심볼 그룹화**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """심볼을 카테고리별로 그룹화합니다."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # forex일 가능성이 높음
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)}개 심볼")
```

**팁 3: 심볼 자동 완성 만들기**
```python
async def autocomplete_symbol(prefix: str):
    """심볼 이름을 자동 완성합니다."""
    all_symbols = await sugar.get_all_symbols()

    # 일치 항목 찾기
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # 상위 10개 일치 항목 반환

# 사용 예
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 참고

- [get_symbol_info](get_symbol_info.md) - 전체 심볼 파라미터 조회
- [is_symbol_available](is_symbol_available.md) - 심볼 존재 여부 확인
- [get_symbol_digits](get_symbol_digits.md) - 심볼의 소수 자릿수 조회
