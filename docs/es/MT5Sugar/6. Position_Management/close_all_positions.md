# Cerrar todas las posiciones (`close_all_positions`)

> **Método de Sugar:** cierra todas las posiciones abiertas, con la opción de filtrar por símbolo.

**Información de la API:**

* **Método:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Devuelve:** número de posiciones cerradas correctamente (`int`)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Si se indica, cierra solo las posiciones de ese símbolo |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `int` | Número de posiciones cerradas correctamente |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene del terminal todas las posiciones abiertas
- Intenta cerrar cada posición por separado
- Si se indica `symbol`, limita el cierre a ese símbolo
- Continúa aunque falle el cierre de alguna posición

**Comportamiento:**

- Devuelve el número de posiciones cerradas correctamente
- Si no hay posiciones abiertas, devuelve `0`
- Los errores individuales se registran y no detienen los demás intentos
- Solo afecta a posiciones abiertas; no cancela órdenes pendientes

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.close_all_positions()
    ↓ obtiene las posiciones
MT5Service.get_opened_orders()
    ↓ recorre y cierra cada una
MT5Sugar.close_position()
    ↓ llama a
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

Sugar obtiene las posiciones con `Service.get_opened_orders()`, filtra por símbolo si corresponde y llama a `close_position()` para cada posición. Cuenta los cierres correctos y devuelve el total.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Cierre interno: `src/pymt5/mt5_sugar.py:1141`

---

## Cuándo usarlo

**Usa `close_all_positions()` cuando:**

- Quieres cerrar posiciones al final del día o de la sesión
- Necesitas salir de todas las posiciones abiertas
- Vas a reiniciar una estrategia
- Gestionas el riesgo de toda la cuenta

**No lo uses cuando:**

- Quieres cerrar una posición concreta (usa `close_position()`)
- Quieres cerrar solo una parte de una posición (usa `close_position_partial()`)
- Quieres mantener algunas posiciones abiertas

---

## 🔗 Ejemplos

### Ejemplo 1: cerrar todas las posiciones sin filtrar

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)
    print(f"Posiciones abiertas: #{ticket1}, #{ticket2}, #{ticket3}")

    closed_count = await sugar.close_all_positions()
    print(f"Posiciones cerradas: {closed_count}")
```

### Ejemplo 2: cerrar posiciones de un símbolo concreto

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")
    print(f"Posiciones EURUSD cerradas: {eurusd_closed}")
    print("La posición GBPUSD no se incluyó en el filtro")
```

### Ejemplo 3: cierre al final del día

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Aquí iría la lógica de trading del día
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)

        if now >= close_time:
            print("Fin del día: se intentarán cerrar todas las posiciones")
            closed_count = await sugar.close_all_positions()
            print(f"Posiciones cerradas: {closed_count}")

            balance = await sugar.get_balance()
            print(f"Saldo final: ${balance}")
            break

        await asyncio.sleep(60)  # Comprueba cada minuto
```

---

## Errores frecuentes

**Error 1: dar por hecho que se cerrarán todas las posiciones**

Algunos cierres pueden fallar por las condiciones del mercado u otros errores.

```python
closed = await sugar.close_all_positions()
# Si había 5 posiciones, el resultado podría ser 4 o 3
```

**Solución:** compara el número inicial con el total cerrado.
```python
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

closed_count = await sugar.close_all_positions()
if closed_count < initial_count:
    print(f"Aviso: se cerraron {closed_count} de {initial_count}")
```

**Error 2: creer que también cancela las órdenes pendientes**
```python
await sugar.buy_limit(price=1.0840)  # Orden pendiente
await sugar.buy_market()             # Posición abierta

closed = await sugar.close_all_positions()  # Cierra solo la posición
# La orden pendiente continúa activa
```

**Solución:** cancela las órdenes pendientes por separado mediante la capa Service/Account.

**Error 3: no revisar los cierres parciales**
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)
closed = await sugar.close_all_positions()

if closed < initial:
    print(f"No se pudieron cerrar {initial - closed} posiciones")
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Sigue abierta la posición #{pos.ticket}")
```

---

## Consejos

**Consejo 1: consulta el beneficio flotante antes del cierre**
```python
total_profit = await sugar.get_floating_profit()
print(f"Pérdidas y ganancias flotantes: ${total_profit:.2f}")

closed = await sugar.close_all_positions()
print(f"Posiciones cerradas: {closed}; beneficio flotante previo: ${total_profit:.2f}")
```

**Consejo 2: cierra por símbolo para controlar el proceso**
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: posiciones cerradas: {count}")
    total_closed += count
print(f"Total cerrado: {total_closed}")
```

**Consejo 3: vuelve a consultar las posiciones tras un cierre parcial**
```python
max_retries = 3
for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)
    if remaining == 0:
        print("Todas las posiciones están cerradas")
        break

    print(f"Intento {attempt + 1}: quedan {remaining} posiciones")
    await sugar.close_all_positions()
    await asyncio.sleep(2)
```

---

## 📚 Véase también

- [close_position](close_position.md): cerrar una posición por ticket
- [close_position_partial](close_position_partial.md): cerrar parcialmente una posición
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md): consultar el beneficio flotante total
