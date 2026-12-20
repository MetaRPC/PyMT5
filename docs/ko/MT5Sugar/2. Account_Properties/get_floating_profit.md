# 미실현 수익 가져오기 (`get_floating_profit`)

> **Sugar 메서드:** 모든 미결제 포지션의 총 미실현 P&L을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_floating_profit()`
* **반환:** 미실현 손익 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `profit` | `float` | 총 미실현 수익(양수) 또는 손실(음수) |

---

## 🏛️ 핵심 사항

* **무엇인가:** 모든 미결제 포지션의 미실현 손익 합계입니다.
* **왜 필요한가:** 포지션을 청산하지 않고 실시간 성과를 추적합니다.
* **공식:** 미실현 P&L = Equity - 잔고

---

## ⚡ 내부 동작

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** ACCOUNT_PROFIT 상수로 service를 호출합니다
2. **Service 계층:** account에서 profit 프로퍼티를 요청합니다
3. **Account 계층:** 터미널에 gRPC 호출
4. **결과:** 모든 미결제 포지션의 P&L 합계이며, 매 tick마다 갱신됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 사용 시점

**성과 추적** - 청산하지 않고 수익 모니터링

**리스크 관리** - 손실이 한도를 초과하는지 확인

**이익 실현 결정** - 수익이 난 포지션을 언제 청산할지 결정

**손절 모니터링** - 손실이 허용 범위인지 추적

**대시보드 표시** - 실시간 계좌 P&L 표시

---

## 🔗 사용 예제

### 1) 기본 미실현 P&L 확인

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"수익: +${profit:.2f}")
else:
    print(f"손실: ${profit:.2f}")

# 출력: 수익: +$125.50
```

---

### 2) 잔고 대비 성과 추적

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# 검증: equity는 balance + floating_pl과 같아야 함
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"시작 잔고: ${balance:.2f}")
print(f"미실현 P&L:     ${floating_pl:+.2f}")
print(f"현재 Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"수익률:           {profit_percent:+.2f}%")
```

---

### 3) 리스크 관리 - 손실 한도 초과 시 청산

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"잔고:      ${balance:.2f}")
print(f"미실현 P&L: ${floating_pl:+.2f}")
print(f"최대 손실:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("손실 한도 초과 - 모든 포지션 청산")
    await sugar.close_all_positions()
```

---

## 관련 메서드

**P&L 추적 메서드:**

* `get_balance()` - 시작 자본 + 청산된 거래
* `get_equity()` - 잔고 + 미실현 P&L
* `get_total_profit()` - get_floating_profit()의 별칭
* `get_profit_by_symbol()` - 특정 심볼의 P&L
* `get_profit()` - 특정 기간의 과거 수익

**P&L 관계:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# 이것들은 동등합니다:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## 흔한 실수

### 1) 미실현 수익과 실현 수익 혼동

```python
# 잘못됨 - 미실현 수익은 실현된 것이 아님
floating_pl = await sugar.get_floating_profit()
print(f"${floating_pl:.2f}를 벌었다")  # 아직 아닙니다!

# 올바름 - 포지션을 청산했을 때만
balance_before = await sugar.get_balance()
# ... 포지션 청산 ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"실현 수익: ${realized_profit:.2f}")
```

### 2) 음수 값을 처리하지 않음

```python
# 잘못됨 - 수익이 항상 양수라고 가정
profit = await sugar.get_floating_profit()
print(f"수익: ${profit:.2f}")  # 음수이면 혼란스러움!

# 올바름 - 부호를 명시적으로 표시
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"수익: +${profit:.2f}")
else:
    print(f"손실: ${profit:.2f}")
```

---

## 유용한 팁

1. **실시간으로 갱신됨** - 미실현 P&L은 매 가격 tick마다 변합니다

2. **청산 전까지 실현되지 않음** - 미실현 수익은 청산 전에 사라질 수 있습니다

3. **모니터링에 사용** - 추적하되 의사 결정을 전적으로 의존하지 마세요

4. **Equity 공식** - Equity = 잔고 + 미실현 P&L (항상)

5. **심볼별 추적** - 개별 심볼에는 `get_profit_by_symbol()`을 사용하세요

---

## 📚 함께 보기

- [get_equity](get_equity.md) - equity 가져오기 (잔고 + 미실현 P&L)
- [get_balance](get_balance.md) - 현재 계좌 잔고 가져오기
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - 특정 심볼의 수익 가져오기
