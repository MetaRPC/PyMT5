# Перевірка існування символу

> **Запит:** перевірити, чи існує на торговій платформі символ із вказаним ім'ям.

**Інформація про API:**

* **API низького рівня:** `MT5Account.symbol_exist(...)` (визначено в `package/MetaRpcMT5/mt5_account.py`)
* **Сервіс gRPC:** `mt5_term_api.MarketInfo`
* **Визначення Proto:** `SymbolExist` (визначено в `mt5-term-api-market-info.proto`)

### RPC

* **Сервіс:** `mt5_term_api.MarketInfo`
* **Метод:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Клієнт низького рівня (згенерований):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Лише найважливіше

* **Що це.** Перевірити, чи існує символ і чи є він стандартним або власним.
* **Навіщо це потрібно.** Перевіряти імена символів перед торгівлею або запитом даних.
* **Коли використовувати.** Використовуйте це перед торгівлею або підпискою на дані символу.

---

## 🎯 Призначення

Використовуйте його для перевірки символів:

* Перевірити, чи існує символ на платформі
* Визначити стандартні vs власні символи
* Перевірити введені користувачем дані
* Запобігти помилкам під час запиту неіснуючих символів
* Перевірка перед торгівлею

---

## 📚 Туторіал

Щоб отримати детальне пояснення рядок за рядком з прикладами, перегляньте:
**-> [symbol_exist - Як це працює](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Сигнатура методу

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Повідомлення запиту:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Повідомлення відповіді:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Вхідні дані

| Параметр      | Тип                     | Опис                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Ім'я символу для перевірки                               |
| `deadline`    | `datetime` (optional)   | Крайній термін для виклику gRPC (дата й час UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Подія для скасування операції                    |

---

## ⬆️ Вихідні дані - `SymbolExistData`

| Поле        | Тип    | Тип Python  | Опис                                             |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True, якщо символ існує                           |
| `is_custom` | `bool` | `bool`      | True, якщо символ власний (не стандартний)        |

---

## 🧩 Примітки та поради

* **Автоматичне перепідключення:** вбудований захист від тимчасових помилок gRPC.
* **Чутливість до регістру:** імена символів чутливі до регістру.

---

## 🔗 Приклади використання

### 1) Перевірити, чи існує символ

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD існує ({symbol_type})")
    else:
        print("[ERROR] EURUSD не існує")
```

### 2) Перевірити символ перед торгівлею

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Перевірити, що символ існує перед торгівлею"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Символ {symbol} не існує")
        return False

    print(f"[OK] Символ {symbol} перевірено")
    return True

# Використання:
if await validate_symbol(account, "EURUSD"):
    # Розмістити угоду
    pass
```

### 3) Перевірити кілька символів

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Перевірити, які символи існують"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Вивести результати
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'існує' if exists else 'не знайдено'}")

    return results

# Використання:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Відфільтрувати дійсні символи

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Відфільтрувати неіснуючі символи"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} з {len(symbols)} символів дійсні")
    return valid_symbols

# Використання:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Визначити власні символи

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Отримати тип символу (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Використання:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Тип EURUSD: {symbol_type}")
```

---

## Поширені шаблони

### Швидка перевірка існування

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Швидко перевірити, чи існує символ"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Дивіться також

* [symbols_total](./symbols_total.md) - Отримати загальну кількість символів
* [symbol_name](./symbol_name.md) - Отримати ім'я символу за індексом
* [symbol_select](./symbol_select.md) - Додати/видалити символ з Market Watch
