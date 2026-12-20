# Посібник із пісочниці UserCode

## Що це таке?

Це **ваша пісочниця** для написання власного торгового коду MT5 на Python. Налаштування підключення вже виконано — вам потрібно лише додати свою торгову логіку!

## 🏁 Швидкий старт

1. **Case вже активний у main.py**
   - Відкрийте `examples/main.py`
   - Case «17» для пісочниці коду користувача готовий до використання

2. **Відкрийте `examples/5_usercode/17_usercode.py`**
   - Напишіть свій код або розкоментуйте приклади

3. **Запустіть:**
   ```bash
   cd examples
   python main.py usercode
   ```

Ось і все! Ваш код виконається з повним підключенням до MT5.

## Як користуватися

### Варіант 1: розкоментувати приклади

Файл містить 5 готових до використання прикладів:

```python
# Приклад 1: отримати баланс рахунку (Sugar — найпростіше)
# balance = await sugar.get_balance()
# print(f"Баланс: {balance:.2f}")
```

Просто видаліть `#`, щоб активувати!

### Варіант 2: написати власний код

Додайте свою логіку між маркерами:

```python
# =================================================================
# ВАШ КОД ТУТ
# =================================================================

# Ваша торгова стратегія тут...

# TODO: напишіть свою торгову логіку тут
```

## Доступні команди

Запустіть свій код за допомогою:

```bash
# З каталогу examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Що вже налаштовано

+ **Підключення** — термінал MT5 підключено через gRPC

+ **Конфігурація** — завантажено з `examples/0_common/settings.json`

+ **account** — низькорівневий gRPC-клієнт (MT5Account)

+ **service** — wrapper середнього рівня (MT5Service)

+ **sugar** — високорівневий API Sugar (MT5Sugar)

+ **async/await** — усі методи асинхронні

## 🧩 Чи можна змішувати рівні API?

**Так!** Ви можете використовувати всі три рівні в одному файлі:

```python
# Низький рівень (прямий gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Середній рівень (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Високий рівень (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Усі три змінні доступні одночасно:

- `account` — для повного контролю (gRPC protobuf)
- `service` — для зручних методів (шар Service)
- `sugar` — для найпростішого використання (Sugar API)

## Швидкий довідник

### Отримати інформацію про рахунок

```python
# Sugar API (найпростіше)
balance = await sugar.get_balance()
print(f"Баланс: {balance:.2f}")

# Service API (більше деталей)
account_info = await service.get_account_summary()
print(f"Баланс: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (повний контроль)
summary = await account.account_summary()
print(f"Баланс: {summary.account_balance:.2f}")
```

### Отримати поточну ціну

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Відкрити ринковий ордер

```python
# Sugar API (найпростіше)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ордер відкрито: #{ticket}")
except Exception as e:
    print(f"Ордер не вдався: {e}")

# Із SL/TP у pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Розрахувати розмір позиції на основі ризику (2% з SL 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Розмістити відкладений ордер

```python
# Buy Limit з абсолютною ціною та SL/TP у pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop з абсолютною ціною
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit з абсолютною ціною та SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Отримати відкриті позиції

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Відкриті позиції: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Прибуток: {pos.profit:.2f}")

# Service API з фільтрами
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Закрити позиції

```python
# Закрити конкретну позицію
await sugar.close_position(ticket)

# Закрити всі позиції за символом
await sugar.close_all_positions("EURUSD")

# Закрити всі позиції (усі символи)
await sugar.close_all_positions()
```

### Змінити позицію

```python
# Змінити SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Змінити лише Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Змінити лише Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Розрахувати розмір позиції

```python
# Розрахувати розмір позиції на основі ризику
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Обсяг для 2% ризику з SL 20 pip: {volume:.2f} lot")

# Потім використайте розрахований обсяг
ticket = await sugar.buy_market("EURUSD", volume)
```

## Коди повернення (RetCodes)

**Завжди перевіряйте returned_code після торгових операцій!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Побудувати запит
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Ринковий ордер (ціну заповнить брокер)
    # ... інші поля
)

result = await service.place_order(request)

# Перевірити RetCode
if result.returned_code == 10009:  # Успіх для ринкових ордерів
    print(f"[OK] Ордер відкрито: #{result.order}")
elif result.returned_code == 10008:  # Успіх для відкладених ордерів
    print(f"[OK] Відкладений ордер розміщено: #{result.order}")
else:
    print(f"[X] Ордер не вдався: {result.comment} (код {result.returned_code})")
```

**Поширені RetCodes:**

- `10009` — ринковий ордер успішно виконано
- `10008` — відкладений ордер успішно розміщено
- `10019` — недостатньо коштів (недостатня маржа)
- `10016` — недійсні stops (SL/TP занадто близько до ціни)
- `10018` — ринок закрито

Повний список: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Обробка помилок

PyMT5 використовує винятки Python для обробки помилок:

### 1. Помилки підключення/мережі

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Помилка підключення або мережі: {e}")
    return
```

### 2. Помилки торгових операцій (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Угоду відхилено: {result.comment}")
```

**Завжди перевіряйте ОБИДВА!**

### Рекомендований патерн:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Успіх: Order #{result.order}")
    else:
        print(f"[X] Не вдалося: {result.comment} (код: {result.returned_code})")

except Exception as e:
    print(f"[X] Помилка: {e}")
```

## 📝 Документація

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) — повний довідник API (43 методи)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) — wrapper середнього рівня (37 методів)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — високорівневий API Sugar (62 методи + 7 властивостей)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) — усі ENUMs в одному місці

## 🔑 Конфігурація

Конфігурація читається з `examples/0_common/settings.json` за допомогою `load_settings()` — це єдина конфігурація, яку використовують приклади (шару `.env` немає).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Обов'язкові: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` необов'язковий — за замовчуванням бере значення зі змінної середовища `MRPC_API_KEY`, потім `"TRIAL"`.

Див. [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) щодо завантажувача.

## Поради

1. **Починайте з простого** — розкоментовуйте по одному прикладу за раз

2. **Використовуйте Sugar API** — методи на кшталт `buy_market_with_pips()` та 
`calculate_position_size()` простіші за низькорівневі

3. **Перевіряйте returned_code** — завжди перевіряйте торгові операції (10009 = успіх)

4. **Тестуйте на demo** — спершу переконайтеся, що використовуєте demo-рахунок!

5. **Читайте документацію** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) пояснює всі коди помилок

6. **Використовуйте async/await** — усі методи асинхронні

7. **Підказки типів** — використовуйте автодоповнення IDE для кращого досвіду розробки

8. **Переглядайте приклади** — дивіться теку `examples/` щодо 15+ робочих прикладів

## Поширені помилки

[X] **Забули використати await**
```python
balance = sugar.get_balance()  # НЕ забувайте await!
```

[+] **Завжди використовуйте await**
```python
balance = await sugar.get_balance()
```

[X] **Не перевіряєте винятки**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Немає try/except!
```

[+] **Завжди обробляйте винятки**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Ордер відкрито: #{ticket}")
except Exception as e:
    print(f"Помилка: {e}")
```

[X] **Не перевіряєте returned_code**
```python
result = await service.place_order(request)
# Припускаєте, що це успіх!
```

[+] **Перевіряйте returned_code для торгових операцій**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Угода не вдалася: {result.comment}")
    return
```

## Отримання допомоги

- **Типи Protobuf**: перегляньте теку `package/MetaRpcMT5/` щодо всіх визначень protobuf
- **Коди помилок**: див. [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Приклади**: перегляньте теку `examples/` щодо робочого коду
- **Документація API**: див. теку docs щодо повного довідника

## Приклад: повна торгова стратегія

Ось повний приклад, що демонструє належну обробку помилок:

```python
async def run_user_code():
    """Ваша функція-пісочниця — пишіть свій код тут!"""

    try:
        # Завантажити конфігурацію
        config = load_settings()
    except Exception as e:
        print(f"Помилка конфігурації: {e}")
        return

    try:
        # Підключитися до MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Помилка підключення: {e}")
        return

    # Створити wrappers service і sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Отримати інформацію про рахунок
    try:
        balance = await sugar.get_balance()
        print(f"Баланс: {balance:.2f}")
    except Exception as e:
        print(f"Помилка балансу: {e}")
        return

    # Розрахувати розмір позиції на основі ризику (1% з SL 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Помилка розміру позиції: {e}")
        return

    # Відкрити позицію з розрахованим обсягом
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Позицію відкрито: #{ticket} з {volume:.2f} lot")
    except Exception as e:
        print(f"Помилка ордера: {e}")
        return

    print("Виконання стратегії завершено!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Вдалої торгівлі!**
