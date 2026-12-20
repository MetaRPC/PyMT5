## order_calc_profit — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_calc_profit()` do **obliczenia potencjalnego zysku lub straty przed wykonaniem transakcji**.

Ważne: w tym przykładzie **nie jest wykonywana żadna operacja handlowa**. Metoda jest używana wyłącznie do obliczeń — jako kalkulator, a nie jako akcja.

Główne zadanie przykładu:

> obliczyć relację ryzyko/zysk, aby ocenić opłacalność transakcji przed otwarciem pozycji.

---

## Sygnatura metody

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* nie otwiera transakcji
* nie rezerwuje środków
* nie zmienia stanu konta
* zwraca tylko obliczoną wartość zysku/straty

---

## 🧩 Przykład kodu — Obliczanie relacji ryzyko/zysk

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # Oblicz potencjalną stratę (trafienie w SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Oblicz potencjalny zysk (trafienie w TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Wejście: {entry}")
        print(f"  SL: {stop_loss} (Ryzyko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Zysk: ${reward:.2f})")
        print(f"  Współczynnik R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Połączenie i konfiguracja

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Na tym kroku:

* tworzona jest instancja MT5Account z danymi uwierzytelniającymi połączenia
* nawiązywane jest połączenie z terminalem MetaTrader 5 przez gRPC
* wskazywany jest bazowy symbol wykresu na potrzeby inicjalizacji

Jest to standardowa procedura połączenia wymagana przed jakimikolwiek operacjami.

---

### 2️⃣ Definiowanie parametrów transakcji

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Tutaj:

* definiowana jest cena wejścia (planowana cena otwarcia)
* poziom stop loss jest ustawiany 50 pips poniżej wejścia
* poziom take profit jest ustawiany 100 pips powyżej wejścia

Są to **wartości hipotetyczne** na potrzeby planowania. Żadna transakcja nie jest jeszcze otwierana.

---

### 3️⃣ Obliczanie potencjalnej straty (ryzyko)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Ważne, by zrozumieć:

* transakcja **nie jest otwierana**
* obliczamy, co by się stało, gdyby został trafiony stop loss
* `open_price=entry` i `close_price=stop_loss` symulują scenariusz najgorszego przypadku
* `abs()` jest używane, ponieważ strata zwraca wartość ujemną

Żądanie opisuje operację *planowaną*, a nie rzeczywistą.

---

### 4️⃣ Obliczanie potencjalnego zysku (nagroda)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Na tym kroku:

* serwer oblicza zysk, jeśli zostanie trafiony take profit
* te same parametry transakcji (symbol, wolumen, typ zlecenia)
* różni się tylko `close_price` — teraz jest to poziom take profit
* wynik jest wartością dodatnią reprezentującą potencjalny zysk

W tym procesie nie jest zmieniany żaden stan konta.

---

### 5️⃣ Obliczanie relacji ryzyko/zysk

```python
rr_ratio = reward / risk
```

Tutaj kod użytkownika:

* dzieli potencjalną nagrodę przez potencjalne ryzyko
* otrzymuje relację ryzyko/zysk
* przykład: jeśli reward=$100, a risk=$50, to R:R = 2.0 (czyli 1:2)

API nie uczestniczy w tym kroku — to czysta logika biznesowa.

---

### 6️⃣ Wyświetlanie wyników

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Wejście: {entry}")
print(f"  SL: {stop_loss} (Ryzyko: ${risk:.2f})")
print(f"  TP: {take_profit} (Zysk: ${reward:.2f})")
print(f"  Współczynnik R:R: 1:{rr_ratio:.2f}")
```

Przykład wyniku:

```
[RISK/REWARD ANALYSIS]
  Wejście: 1.1
  SL: 1.0995 (Ryzyko: $50.00)
  TP: 1.101 (Zysk: $100.00)
  Współczynnik R:R: 1:2.00
```

Pokazuje to traderowi, że za każdego ryzykowanego $1 może zyskać $2 — korzystną relację ryzyko/zysk 1:2.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_calc_profit()`**:

* wykonuje obliczenie zysku po stronie serwera
* uwzględnia właściwości symbolu, rozmiar lota i ruch ceny
* niczego nie otwiera
* nie wpływa na konto

**Kod użytkownika**:

* definiuje poziomy wejścia, stop loss i take profit
* wykonuje dwa obliczenia (ryzyko i nagroda)
* interpretuje wynik
* podejmuje decyzje handlowe na podstawie relacji R:R

---

## Podsumowanie

Ten przykład ilustruje profesjonalny wzorzec handlu:

> **zaplanuj transakcję → oblicz ryzyko → oblicz zysk → oceń relację → podejmij decyzję**

Metoda `order_calc_profit()` jest przeznaczona właśnie dla etapu planowania i powinna być używana **przed otwarciem transakcji**, a nie po.

Pozwala podejmować świadome decyzje bez ryzykowania stanem konta.

**Typowe zastosowania:**

* Obliczanie relacji ryzyko/zysk przed wejściem w transakcję
* Ustalanie, czy konfiguracja transakcji spełnia reguły handlu (np. minimum 1:2 R:R)
* Obliczanie wartości pip dla różnych rozmiarów lotów
* Porównywanie opłacalności różnych symboli
* Planowanie strategii wyjścia na podstawie oczekiwanego zysku/straty
