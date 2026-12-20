## order_calc_profit — Як це працює

---

## 📌 Огляд

Цей приклад показує, як використовувати низькорівневий метод `order_calc_profit()`, щоб **обчислити потенційний прибуток або збиток перед виконанням угоди**.

Важливо: у цьому прикладі **жодної торгової операції не виконується**. Метод використовується виключно для обчислення — як калькулятор, а не як дія.

Головне завдання прикладу:

> обчислити співвідношення ризик/винагорода, щоб оцінити доцільність угоди перед відкриттям позиції.

---

## Сигнатура методу

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Ключові моменти:

* метод є асинхронним
* не відкриває угод
* не резервує кошти
* не змінює стан рахунку
* повертає лише обчислене значення прибутку/збитку

---

## 🧩 Приклад коду — Обчислення ризик/винагорода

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
        stop_loss = 1.09950  # SL 50 pips
        take_profit = 1.10100  # TP 100 pips

        # Обчислити потенційний збиток (спрацювання SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Обчислити потенційний прибуток (спрацювання TP)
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

        print(f"[АНАЛІЗ РИЗИК/ВИНАГОРОДА]")
        print(f"  Вхід: {entry}")
        print(f"  SL: {stop_loss} (Ризик: ${risk:.2f})")
        print(f"  TP: {take_profit} (Винагорода: ${reward:.2f})")
        print(f"  Співвідношення R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Детальне пояснення

---

### 1️⃣ З'єднання й налаштування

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

На цьому кроці:

* створюється екземпляр MT5Account з обліковими даними для з'єднання
* встановлюється з'єднання з терміналом MetaTrader 5 через gRPC
* вказується базовий символ графіка для ініціалізації

Це стандартна процедура з'єднання, необхідна перед будь-якими операціями.

---

### 2️⃣ Визначення параметрів угоди

```python
entry = 1.10000
stop_loss = 1.09950  # SL 50 pips
take_profit = 1.10100  # TP 100 pips
```

Тут:

* визначається ціна входу (запланована ціна відкриття)
* рівень stop loss встановлюється на 50 pips нижче входу
* рівень take profit встановлюється на 100 pips вище входу

Це **гіпотетичні значення** для цілей планування. Жодна угода ще не відкривається.

---

### 3️⃣ Обчислення потенційного збитку (ризик)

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

Важливо розуміти:

* угода **не відкривається**
* ми обчислюємо, що сталося б у разі спрацювання stop loss
* `open_price=entry` і `close_price=stop_loss` моделюють найгірший сценарій
* `abs()` використовується, бо збиток повертається від'ємним значенням

Запит описує *заплановану*, а не реальну операцію.

---

### 4️⃣ Обчислення потенційного прибутку (винагорода)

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

На цьому кроці:

* сервер обчислює прибуток у разі спрацювання take profit
* ті самі параметри угоди (символ, обсяг, тип ордера)
* відрізняється лише `close_price` — тепер це рівень take profit
* результат є додатним значенням, що представляє потенційний прибуток

Стан рахунку в цьому процесі не змінюється.

---

### 5️⃣ Обчислення співвідношення ризик/винагорода

```python
rr_ratio = reward / risk
```

Тут код користувача:

* ділить потенційну винагороду на потенційний ризик
* отримує співвідношення ризик/винагорода
* приклад: якщо reward=$100, а risk=$50, то R:R = 2.0 (або 1:2)

API не бере участі в цьому кроці — це суто бізнес-логіка.

---

### 6️⃣ Відображення результатів

```python
print(f"[АНАЛІЗ РИЗИК/ВИНАГОРОДА]")
print(f"  Вхід: {entry}")
print(f"  SL: {stop_loss} (Ризик: ${risk:.2f})")
print(f"  TP: {take_profit} (Винагорода: ${reward:.2f})")
print(f"  Співвідношення R:R: 1:{rr_ratio:.2f}")
```

Приклад виведення:

```
[АНАЛІЗ РИЗИК/ВИНАГОРОДА]
  Вхід: 1.1
  SL: 1.0995 (Ризик: $50.00)
  TP: 1.101 (Винагорода: $100.00)
  Співвідношення R:R: 1:2.00
```

Це показує трейдеру, що на кожен $1 ризику він міг би отримати $2 — сприятливе співвідношення ризик/винагорода 1:2.

---

## Роль низькорівневого методу

Чітка межа відповідальності:

**`order_calc_profit()`**:

* виконує обчислення прибутку на боці сервера
* враховує властивості символу, розмір lot і рух ціни
* нічого не відкриває
* не впливає на рахунок

**Код користувача**:

* визначає рівні входу, stop loss і take profit
* виконує два обчислення (ризик і винагорода)
* інтерпретує результат
* ухвалює торгові рішення на основі співвідношення R:R

---

## Підсумок

Цей приклад ілюструє професійний торговий патерн:

> **спланувати угоду → обчислити ризик → обчислити винагороду → оцінити співвідношення → ухвалити рішення**

Метод `order_calc_profit()` призначений саме для етапу планування й має використовуватися **перед відкриттям угоди**, а не після.

Він дозволяє ухвалювати зважені рішення, не ризикуючи станом рахунку.

**Типові сценарії використання:**

* Обчислення співвідношення ризик/винагорода перед входом в угоду
* Визначення, чи відповідає налаштування угоди вашим торговим правилам (наприклад, мінімум 1:2 R:R)
* Обчислення значення pip для різних розмірів lot
* Порівняння прибутковості між різними символами
* Планування стратегій виходу на основі очікуваного прибутку/збитку
