# Comprobar si existe un símbolo

> **Solicitud:** comprobar si la plataforma de trading tiene un símbolo con el nombre indicado.

**Información de la API:**

* **API de bajo nivel:** `MT5Account.symbol_exist(...)` (definido en `package/MetaRpcMT5/mt5_account.py`)
* **Servicio gRPC:** `mt5_term_api.MarketInfo`
* **Definición del mensaje Proto:** `SymbolExist` (definido en `mt5-term-api-market-info.proto`)

### RPC

* **Servicio:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Cliente de bajo nivel (generado):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Lo esencial

* **Qué es.** Comprueba si existe un símbolo y si es estándar o personalizado.
* **Para qué sirve.** Permite validar los nombres de los símbolos antes de operar o consultar datos.
* **Cuándo utilizarlo.** Antes de operar o suscribirse a los datos de un símbolo.

---

## 🎯 Propósito

Utiliza este método para validar símbolos:

* Comprobar si el símbolo existe en la plataforma
* Distinguir los símbolos estándar de los personalizados
* Validar los datos introducidos por el usuario
* Evitar errores al consultar símbolos inexistentes
* Comprobar el símbolo antes de operar

---

## 📚 Tutorial

For a detailed line-by-line explanation with examples, see:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Firma del método

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mensaje de solicitud:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Mensaje de respuesta:**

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

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Descripción |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (obligatorio) | Nombre del símbolo que se va a comprobar |
| `deadline` | `datetime` (opcional) | Fecha límite para la llamada gRPC (fecha y hora UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Evento para cancelar la operación |

---

## ⬆️ Salida - `SymbolExistData`

| Campo | Tipo | Tipo en Python | Descripción |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists` | `bool` | `bool` | `True` si el símbolo existe |
| `is_custom` | `bool` | `bool` | `True` si el símbolo es personalizado y no estándar |

---

## 🧩 Notas y consejos

* **Reconexión automática:** Protección integrada contra errores transitorios de gRPC.
* **Distingue mayúsculas y minúsculas:** Los nombres de los símbolos distinguen entre mayúsculas y minúsculas.

---

## 🔗 Ejemplos de uso

### 1) Comprobar si existe un símbolo

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD existe ({symbol_type})")
    else:
        print("[ERROR] EURUSD no existe")
```

### 2) Validar el símbolo antes de operar

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Comprueba si el símbolo existe antes de operar."""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] El símbolo {symbol} no existe")
        return False

    print(f"[OK] Símbolo {symbol} validado")
    return True

# Uso:
if await validate_symbol(account, "EURUSD"):
    # Ejecutar una operación
    pass
```

### 3) Comprobar varios símbolos

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Comprueba qué símbolos existen."""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Mostrar los resultados
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existe' if exists else 'no encontrado'}")

    return results

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrar los símbolos válidos

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtra los símbolos inexistentes."""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} de {len(symbols)} símbolos son válidos")
    return valid_symbols

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identificar los símbolos personalizados

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Obtiene el tipo de símbolo (estándar, personalizado o inexistente)."""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Uso:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Tipo de EURUSD: {symbol_type}")
```

---

## Patrones habituales

### Comprobación rápida de existencia

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Comprueba rápidamente si existe el símbolo."""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Véase también

* [symbols_total](./symbols_total.md) - Obtener el número total de símbolos
* [symbol_name](./symbol_name.md) - Obtener el nombre del símbolo por índice
* [symbol_select](./symbol_select.md) - Añadir o eliminar un símbolo de Market Watch
