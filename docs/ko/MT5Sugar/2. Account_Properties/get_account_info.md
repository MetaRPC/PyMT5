# 계좌 정보 가져오기 (`get_account_info`)

> **Sugar 메서드:** 완전한 계좌 정보를 구조화된 dataclass로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_account_info()`
* **반환:** 10개 필드를 가진 `AccountInfo` dataclass
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | 완전한 계좌 정보 |

**AccountInfo 필드:**

- `login` (int) - 계좌 번호
- `balance` (float) - 계좌 잔고
- `equity` (float) - 현재 equity
- `profit` (float) - 미실현 P&L
- `margin` (float) - 사용 증거금
- `free_margin` (float) - 여유 증거금
- `margin_level` (float) - 증거금 유지율 %
- `leverage` (int) - 계좌 레버리지
- `currency` (str) - 계좌 통화
- `company` (str) - 브로커 이름

---

## 🏛️ 핵심 사항

* **무엇인가:** 모든 계좌 데이터를 한 번에 가져오는 단일 메서드입니다.
* **왜 필요한가:** 10개 이상의 개별 메서드를 호출하는 것보다 효율적입니다.
* **장점:** 여러 요청 대신 한 번의 API 호출입니다.

---

## ⚡ 내부 동작

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** service를 호출하고 결과를 AccountInfo dataclass로 감쌉니다
2. **Service 계층:** 5번의 내부 gRPC 호출을 수행하고 AccountSummary를 반환합니다
3. **Account 계층:** account_summary() + 4번의 account_info_double() 호출을 결합합니다
4. **결과:** 하나의 dataclass에 완전한 계좌 스냅샷

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 사용 시점

**계좌 대시보드** - 모든 계좌 지표 표시

**리스크 점검** - 여러 파라미터를 한 번에 확인

**로깅** - 완전한 계좌 상태 기록

**의사 결정** - 거래 로직을 위해 모든 데이터에 접근

**효율성** - 여러 개별 호출을 대체

---

## 🔗 사용 예제

### 1) 모든 계좌 데이터를 한 번에 가져오기

```python
info = await sugar.get_account_info()

print(f"계좌:      {info.login}")
print(f"잔고:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"수익:       ${info.profit:+.2f}")
print(f"여유 증거금:  ${info.free_margin:.2f}")
print(f"증거금 유지율: {info.margin_level:.2f}%")
print(f"레버리지:     1:{info.leverage}")
print(f"통화:     {info.currency}")
```

---

### 2) 효율적 vs 비효율적 접근

```python
# 비효율적 - 6번의 개별 호출
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# 효율적 - 1번의 호출로 모두 가져옴
info = await sugar.get_account_info()
# 접근: info.balance, info.equity, info.margin 등
```

---

### 3) 완전한 계좌 상태 점검

```python
info = await sugar.get_account_info()

print("=" * 50)
print("계좌 상태 리포트")
print("=" * 50)
print(f"브로커:        {info.company}")
print(f"계좌:       {info.login}")
print(f"통화:      {info.currency}")
print(f"레버리지:      1:{info.leverage}")
print("-" * 50)
print(f"잔고:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"손익:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"사용 증거금:   ${info.margin:>12,.2f}")
print(f"여유 증거금:   ${info.free_margin:>12,.2f}")
print(f"증거금 유지율:  {info.margin_level:>11.2f}%")
print("=" * 50)

# 상태 평가
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"상태: {status}")
```

---

## 관련 메서드

**개별 getter (덜 효율적):**

* `get_balance()` - 잔고만
* `get_equity()` - equity만
* `get_margin()` - 증거금만
* `get_free_margin()` - 여유 증거금만
* `get_margin_level()` - 증거금 유지율만
* `get_floating_profit()` - 미실현 P&L만

**모범 사례:**

```python
# 1~2개의 값이 필요한 경우:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 3개 이상의 값이 필요한 경우:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin 등 사용
```

---

## 흔한 실수

### 1) 한 번으로 충분한데 여러 번 호출

```python
# 잘못됨 - 낭비적
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4번의 개별 gRPC 왕복!

# 올바름 - 효율적
info = await sugar.get_account_info()
# 1번 호출, 모든 필드에 접근
```

### 2) dataclass를 제대로 활용하지 않음

```python
# 잘못됨 - 이미 있는 것을 다시 만듦
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# 그냥 info를 직접 사용하세요!

# 올바름 - dataclass를 그대로 사용
info = await sugar.get_account_info()
print(f"잔고: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## 유용한 팁

1. **대시보드에 사용** - 완전한 계좌 상태를 표시하기에 적합합니다

2. **효율성을 위한 캐싱** - 여러 필드가 필요하면 한 번 호출하고 재사용하세요

3. **dataclass의 이점** - 타입 힌트, IDE에서의 자동 완성

4. **증거금 상태 확인** - 리스크 모니터링에 `margin_level`과 `free_margin`을 사용하세요

5. **단일 호출의 장점** - 여러 개별 메서드 호출보다 효율적입니다

---

## 📚 함께 보기

- [get_balance](get_balance.md) - 현재 계좌 잔고 가져오기
- [get_equity](get_equity.md) - equity 가져오기 (잔고 + 미실현 P&L)
- [get_margin](get_margin.md) - 사용 증거금 가져오기
