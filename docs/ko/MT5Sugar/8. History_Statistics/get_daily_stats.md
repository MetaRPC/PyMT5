# 일일 통계 조회 (`get_daily_stats`)

> **Sugar 메서드:** 특정 날짜의 종합적인 트레이딩 통계를 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_daily_stats(target_date)`
* **반환값:** 완전한 통계를 담은 `DailyStats` dataclass
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | 아니오 | `None` | 통계를 조회할 날짜 (None = 오늘) |

---

## 반환값

다음 필드를 가진 `DailyStats` dataclass:

| 필드 | 유형 | 설명 |
|-------|------|-------------|
| `date` | `date` | 이 통계의 날짜 |
| `deals_count` | `int` | 종료된 포지션 수 |
| `profit` | `float` | 총 gross 손익 |
| `commission` | `float` | 지불한 총 수수료 |
| `swap` | `float` | 총 swap (롤오버) |
| `volume` | `float` | 거래한 총 볼륨(lots) |

**계산 필드:**

- `net_profit = profit + commission + swap` (수동으로 계산)

---

## 🏛️ 핵심 사항

**기능:**

- 지정한 날짜의 종료된 모든 포지션을 가져옵니다
- 종합적인 통계를 계산합니다
- 구조화된 DailyStats 객체를 반환합니다
- 수수료와 swap 내역을 포함합니다

**주요 동작:**

- 날짜를 지정하지 않으면 기본적으로 오늘입니다
- 최대 10,000개의 포지션을 가져옵니다
- 수수료는 보통 음수입니다
- swap은 양수 또는 음수일 수 있습니다
- 체결이 없어도 통계를 반환합니다 (모두 0)

---

## ⚡ 내부 동작

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**호출 체인:**

1. Sugar가 날짜를 datetime 범위(00:00:00 ~ 23:59:59)로 변환합니다
2. Sugar가 해당 날짜에 대해 Service.get_positions_history()를 호출합니다
3. Sugar가 history_positions를 순회합니다
4. Sugar가 profit, commission, swap, volume을 합산합니다
5. 결과를 담은 DailyStats dataclass를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## 사용 시점

**다음과 같은 경우에 `get_daily_stats()`를 사용하세요:**

- 완전한 일일 내역이 필요할 때
- 수수료 비용을 추적할 때
- 수수료 차감 후 순수익을 분석할 때
- 일일 성과 보고서를 작성할 때
- 볼륨 분석을 할 때

**사용하지 말아야 할 경우:**

- gross 수익만 필요할 때 (`get_profit()` 사용)
- 체결 상세 정보가 필요할 때 (`get_deals()` 사용)
- 여러 날의 통계가 필요할 때 (여러 번 호출)

---

## 🔗 예제

### 예제 1: 오늘의 전체 통계

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 오늘의 통계 가져오기
    stats = await sugar.get_daily_stats()

    # 순수익 계산
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} 일일 보고서:")
    print(f"  거래: {stats.deals_count}")
    print(f"  볼륨: {stats.volume} lots")
    print(f"  Gross 수익: ${stats.profit:.2f}")
    print(f"  수수료: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  순수익: ${net_profit:.2f}")

# 출력:
# 2026-02-03 일일 보고서:
#   거래: 12
#   볼륨: 1.5 lots
#   Gross 수익: $180.50
#   수수료: $-15.30
#   Swap: $-2.10
#   순수익: $163.10
```

### 예제 2: 여러 날 비교

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 최근 5일 가져오기
    print("최근 5일 성과:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count}건 거래, "
              f"${net:+.2f} 순 P&L")

# 출력:
# 최근 5일 성과:
# 2026-02-03: 12건 거래, $+163.10 순 P&L
# 2026-02-02: 8건 거래, $-45.20 순 P&L
# 2026-02-01: 15건 거래, $+220.50 순 P&L
```

### 예제 3: 비용 분석

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # 거래당 비용 계산
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"비용 분석:")
        print(f"  거래당 평균 수수료: ${avg_commission:.2f}")
        print(f"  총 거래 비용: ${total_costs:.2f}")
        print(f"  gross 수익 대비 비용 비율: {costs_pct:.1f}%")
```

---

## 흔한 실수

**실수 1: 수수료가 음수라는 점을 잊음**
```python
stats = await sugar.get_daily_stats()

# 오류: 수수료는 이미 음수이므로 다시 빼지 마세요
net_profit = stats.profit - stats.commission  # 틀림!

# 올바름: 수수료가 음수이므로 더합니다
net_profit = stats.profit + stats.commission  # 맞음
```

**실수 2: deals_count를 확인하지 않음**
```python
stats = await sugar.get_daily_stats()

# 0 확인 없이 평균 계산
avg_profit = stats.profit / stats.deals_count  # 체결이 없으면 ZeroDivisionError
```

**해결책:** 항상 deals_count를 먼저 확인하세요
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**실수 3: 과거 데이터가 존재할 것이라고 기대함**
```python
# 계좌가 존재하기 전 날짜를 요청
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# 오류가 아닌 모두 0을 반환
```

**해결책:** 데이터가 존재하는지 확인하세요
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("이 날짜에 거래 없음")
```

---

## 프로 팁

**팁 1: 순수익 계산 헬퍼**
```python
def calculate_net(stats):
    """DailyStats로부터 순수익을 계산합니다."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"순수익: ${net:.2f}")
```

**팁 2: 주간 요약**
```python
from datetime import date, timedelta

async def weekly_summary():
    """주간 통계를 집계합니다."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # 최근 7일 가져오기
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"주간 요약:")
    print(f"  총 거래: {total_deals}")
    print(f"  총 볼륨: {total_volume} lots")
    print(f"  순수익: ${net_profit:.2f}")
```

**팁 3: 손익비(profit factor) 계산**
```python
async def profit_factor():
    """손익비(gross profit / gross loss)를 계산합니다."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # 이번 달 가져오기
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"손익비: {pf:.2f}")
    else:
        print("손실 거래 없음")
```

---

## 📚 참고

- [get_deals](get_deals.md) - 과거 체결 조회
- [get_profit](get_profit.md) - 기간별 gross 수익 조회
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Floating 수익
