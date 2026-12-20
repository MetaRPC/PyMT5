# 과거 체결 조회 (`get_deals`)

> **Sugar 메서드:** 지정한 기간의 종료된 포지션(체결)을 가져옵니다.

**API 정보:**

* **메서드:** `sugar.get_deals(period, from_date, to_date)`
* **반환값:** 종료된 포지션 객체 목록
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | 아니오 | `Period.TODAY` | 기간 enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | 아니오 | `None` | 시작 날짜 (period=CUSTOM이면 필수) |
| `to_date` | `Optional[date]` | 아니오 | `None` | 종료 날짜 (period=CUSTOM이면 필수) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `List` | 종료된 포지션 객체 목록 (체결이 없으면 빈 목록) |

---

## 🏛️ 핵심 사항

**기능:**

- 히스토리에서 종료된 포지션을 가져옵니다
- Period enum을 통해 사전 정의된 기간을 지원합니다
- 전체 포지션 상세 정보(ticket, symbol, profit, commission, swap 등)를 반환합니다
- 요청당 최대 10,000개의 포지션을 가져옵니다

**주요 동작:**

- positions_history를 사용합니다 (profit/commission/swap 포함)
- 오픈 시간 오름차순으로 정렬됩니다
- 체결이 없으면 빈 목록을 반환합니다
- CUSTOM 기간은 from_date와 to_date가 필요합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 Period enum을 datetime 범위로 변환합니다
2. Sugar가 날짜 범위로 Service.get_positions_history()를 호출합니다
3. Service가 Account.positions_history()로 전달합니다
4. Account가 터미널로 gRPC 요청을 보냅니다
5. history_positions 목록을 반환합니다 (최대 10,000개)

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## 편의 메서드

다음 메서드들은 모두 내부적으로 서로 다른 기간으로 `get_deals()`를 호출합니다:

```python
# 오늘의 체결
deals = await sugar.get_deals_today()
# 다음과 동일: await sugar.get_deals(Period.TODAY)

# 어제의 체결
deals = await sugar.get_deals_yesterday()
# 다음과 동일: await sugar.get_deals(Period.YESTERDAY)

# 이번 주의 체결 (월요일부터 오늘까지)
deals = await sugar.get_deals_this_week()
# 다음과 동일: await sugar.get_deals(Period.THIS_WEEK)

# 이번 달의 체결
deals = await sugar.get_deals_this_month()
# 다음과 동일: await sugar.get_deals(Period.THIS_MONTH)

# 사용자 지정 날짜 범위
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# 다음과 동일: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 사용 시점

**다음과 같은 경우에 `get_deals()`를 사용하세요:**

- 트레이딩 히스토리를 분석할 때
- 통계(승률, 평균 수익 등)를 계산할 때
- 과거 거래를 검토할 때
- 트레이딩 저널을 작성할 때

**사용하지 말아야 할 경우:**

- 수익 총액만 필요할 때 (`get_profit()` 사용)
- 현재 열린 포지션이 필요할 때 (`get_open_positions()` 사용)
- 실시간 데이터가 필요할 때 (이것은 과거 데이터입니다)

---

## 🔗 예제

### 예제 1: 오늘의 체결

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 오늘의 체결 가져오기
    deals = await sugar.get_deals(Period.TODAY)
    # 또는: deals = await sugar.get_deals_today()

    print(f"오늘의 체결: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"수익: ${deal.profit:.2f}")

# 출력:
# 오늘의 체결: 5
# #123456: EURUSD 0.1 lots, 수익: $12.50
# #123457: GBPUSD 0.05 lots, 수익: -$3.20
```

### 예제 2: 이번 주 성과

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 이번 주의 체결 가져오기
    deals = await sugar.get_deals_this_week()

    if deals:
        # 통계 계산
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"이번 주 성과:")
        print(f"  총 거래: {total_trades}")
        print(f"  승률: {win_rate:.1f}%")
        print(f"  총 P&L: ${total_profit:.2f}")
```

### 예제 3: 사용자 지정 날짜 범위 분석

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2024년 1월 체결 가져오기
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # 또는: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # 심볼별 분석
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("2024년 1월 심볼별:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)}건 거래, ${profit:.2f}")
```

---

## 흔한 실수

**실수 1: CUSTOM 기간에 from_date/to_date 누락**
```python
# 오류: CUSTOM은 날짜가 필요함
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**해결책:** CUSTOM에는 항상 날짜를 제공하세요
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**실수 2: 목록이 절대 비어 있지 않다고 가정함**
```python
# 오류: 체결이 없으면 크래시
deals = await sugar.get_deals_today()
first_deal = deals[0]  # 비어 있으면 IndexError
```

**해결책:** 목록이 비어 있는지 확인하세요
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("오늘 체결 없음")
```

**실수 3: 10,000개 포지션 한도 초과**
```python
# 1년 전체의 체결 가져오기
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# 최대 10,000개 포지션을 반환
```

**해결책:** 큰 날짜 범위는 분할하세요
```python
# 큰 범위는 월별로 체결 가져오기
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## 프로 팁

**팁 1: 승률 계산**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"승률: {win_rate:.1f}%")
```

**팁 2: 최고/최악의 거래 찾기**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"최고 거래: #{best.ticket} ${best.profit:.2f}")
    print(f"최악 거래: #{worst.ticket} ${worst.profit:.2f}")
```

**팁 3: 거래당 평균 수익**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"거래당 평균: ${avg_profit:.2f}")
```

---

## 📚 참고

- [get_profit](get_profit.md) - 기간별 총 수익 조회
- [get_daily_stats](get_daily_stats.md) - 종합 일일 통계
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - 현재 포지션
