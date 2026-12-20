# Guía del sandbox UserCode

## ¿Qué es?

Es el espacio para escribir código personalizado de trading MT5 en Python. La conexión se configura de antemano; aquí puedes añadir tu lógica.

## 🏁 Inicio rápido

1. El caso ya está preparado en `main.py`:
   - Abre `examples/main.py`.
   - El caso **17** corresponde al sandbox de código de usuario y ya está listo.
2. Abre `examples/5_usercode/17_usercode.py`.
   - Escribe tu código o activa los ejemplos quitando `#`.
3. Ejecuta:
   ```bash
   cd examples
   python main.py usercode
   ```

Eso es todo: tu código se ejecutará con la conexión completa a MT5.

## Cómo usarlo

### Opción 1: activar un ejemplo

El archivo incluye 5 ejemplos listos para usar. Para activar uno, elimina `#` al principio de sus líneas:

```python
# Ejemplo 1: consultar el saldo (Sugar, la opción más sencilla)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

### Opción 2: escribir tu propio código

Añade la lógica entre los marcadores del archivo:

```python
# =================================================================
# TU CÓDIGO VA AQUÍ
# =================================================================

# Escribe aquí la estrategia de trading.

# TODO: escribe aquí la lógica de trading.
```

## Comandos disponibles

```bash
# Desde el directorio examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Qué está configurado

- **Conexión:** terminal MT5 conectado mediante gRPC.
- **Configuración:** cargada desde `examples/0_common/settings.json`.
- **`account`:** cliente gRPC de bajo nivel (`MT5Account`).
- **`service`:** wrapper de nivel intermedio (`MT5Service`).
- **`sugar`:** API de alto nivel (`MT5Sugar`).
- **`async/await`:** todos los métodos son asíncronos.

## 🧩 ¿Puedo combinar niveles de API?

Sí. Puedes usar los tres niveles en el mismo archivo:

```python
# Bajo nivel: cliente gRPC
summary = await account.account_summary()
balance_account = summary.account_balance

# Nivel intermedio: MT5Service
account_info = await service.get_account_summary()
balance_service = account_info.balance

# Alto nivel: MT5Sugar
balance_sugar = await sugar.get_balance()
```

Las variables están disponibles al mismo tiempo:

- `account`: control directo mediante gRPC/protobuf.
- `service`: métodos de conveniencia de MT5Service.
- `sugar`: métodos simplificados de MT5Sugar.

## Referencia rápida

### Consultar la información de la cuenta

```python
# API Sugar (la más sencilla)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# API Service (más detalles)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Patrimonio: {account_info.equity:.2f}")

# API Account (control total)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Consultar el precio actual

```python
# API Sugar
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# API Service
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Abrir una orden de mercado

```python
# API Sugar (la más sencilla)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Orden abierta: #{ticket}")
except Exception as e:
    print(f"No se pudo enviar la orden: {e}")

# Con SL/TP en pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calcular el tamaño de la posición según el riesgo (2 % con SL de 50 pips)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Colocar una orden pendiente

```python
# Buy Limit con precio absoluto y SL/TP en pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop con precio absoluto
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit con precio absoluto y SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Consultar las posiciones abiertas

```python
# API Sugar
positions = await sugar.get_open_positions()
print(f"Posiciones abiertas: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lotes, "
          f"P/L: {pos.profit:.2f}")

# API Service con filtros
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Cerrar posiciones

```python
# Cerrar una posición concreta
await sugar.close_position(ticket)

# Cerrar todas las posiciones de un símbolo
await sugar.close_all_positions("EURUSD")

# Cerrar todas las posiciones de todos los símbolos
await sugar.close_all_positions()
```

### Modificar una posición

```python
# Modificar SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modificar solo Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modificar solo Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Calcular el tamaño de la posición

```python
# Calcular el tamaño de la posición según el riesgo
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volumen para un riesgo del 2 % con un SL de 20 pips: {volume:.2f} lotes")

# Usar después el volumen calculado
ticket = await sugar.buy_market("EURUSD", volume)
```

---

## Códigos de retorno (`RetCodes`)

**Comprueba siempre `returned_code` después de las operaciones de trading.**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Crear la solicitud
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Orden de mercado (el bróker asignará el precio)
    # ... otros campos
)

result = await service.place_order(request)

# Comprobar el RetCode
if result.returned_code == 10009:  # Operación de mercado completada correctamente
    print(f"[OK] Orden abierta: #{result.order}")
elif result.returned_code == 10008:  # Orden pendiente colocada correctamente
    print(f"[OK] Orden pendiente colocada: #{result.order}")
else:
    print(f"[X] No se pudo enviar la orden: {result.comment} (código {result.returned_code})")
```

**RetCodes habituales:**

- `10009`: orden de mercado ejecutada correctamente.
- `10008`: orden pendiente colocada correctamente.
- `10019`: fondos insuficientes (margen insuficiente).
- `10016`: stops no válidos (SL/TP demasiado cerca del precio).
- `10018`: mercado cerrado.

Consulta la lista completa en [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md).

## ℹ️ Gestión de errores

PyMT5 utiliza excepciones de Python para gestionar errores:

### 1. Errores de conexión o de red

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Error de conexión o de red: {e}")
    return
```

### 2. Errores de la operación de trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Operación rechazada: {result.comment}")
```

**Comprueba ambas cosas:**

### Patrón recomendado

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Operación completada: orden n.º {result.order}")
    else:
        print(f"[X] Operación fallida: {result.comment} (código: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 Documentación

- [Descripción general principal de MT5Account](../MT5Account/MT5Account.Master.Overview.md): referencia completa de la API (43 métodos).
- [Descripción general de MT5Service](../MT5Service/MT5Service.Overview.md): wrapper de nivel intermedio (37 métodos).
- [Descripción general principal de MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md): API Sugar de alto nivel (62 métodos y 7 propiedades).
- [Referencia de uso de ENUMs](ENUMS_USAGE_REFERENCE.md): todos los ENUMs en un solo lugar.

---

## 🔑 Configuración

Los ejemplos leen `examples/0_common/settings.json` mediante `load_settings()`; no usan una capa `.env` propia.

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

Campos obligatorios: `user`, `password`, `grpc_server`, `mt_cluster` y `test_symbol`. `api_key` es opcional: se toma de la variable de entorno `MRPC_API_KEY` y, si no está definida, usa `TRIAL`.

Consulta [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) para ver cómo se carga la configuración.

## Consejos

1. **Empieza con algo sencillo:** activa un ejemplo cada vez.

2. **Usa la API Sugar:** métodos como `buy_market_with_pips()` y `calculate_position_size()` son más sencillos que las llamadas de bajo nivel.

3. **Comprueba `returned_code`:** valida siempre las operaciones de trading (`10009` significa que se ejecutaron correctamente).

4. **Prueba en una cuenta demo:** asegúrate primero de usar una cuenta demo.

5. **Lee la documentación:** [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) explica todos los códigos de error.

6. **Usa `async/await`:** todos los métodos son asíncronos.

7. **Usa anotaciones de tipo:** el autocompletado del IDE te ayudará durante el desarrollo.

8. **Revisa los ejemplos:** en la carpeta `examples/` encontrarás más de 15 ejemplos funcionales.

## Errores frecuentes

[X] **Olvidar `await`**
```python
balance = sugar.get_balance()  # ¡No olvides await!
```

[+] **Usar siempre `await`**
```python
balance = await sugar.get_balance()
```

[X] **No gestionar las excepciones**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # ¡Sin try/except!
```

[+] **Gestionar siempre las excepciones**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Orden abierta: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **No comprobar `returned_code`**
```python
result = await service.place_order(request)
# ¡Dar por hecho que la operación salió bien!
```

[+] **Comprobar `returned_code` en las operaciones de trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"La operación falló: {result.comment}")
    return
```

## Obtener ayuda

- **Tipos protobuf:** consulta `package/MetaRpcMT5/`.
- **Códigos de error:** [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md).
- **Ejemplos:** directorio `examples/`.
- **Documentación de API:** resto de la carpeta `docs/`.

## Ejemplo: estrategia completa

```python
async def run_user_code():
    """Función del sandbox: escribe aquí tu código."""

    try:
        # Cargar la configuración
        config = load_settings()
    except Exception as e:
        print(f"Error de configuración: {e}")
        return

    try:
        # Conectarse a MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Error de conexión: {e}")
        return

    # Crear los wrappers de service y sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get("test_symbol", "EURUSD"))

    try:
        # Obtener la información de la cuenta
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Error al consultar el balance: {e}")
        return

    try:
        # Calcular el tamaño de la posición según el riesgo (1 % con un SL de 50 pips)
        volume = await sugar.calculate_position_size(
            "EURUSD", risk_percent=1.0, sl_pips=50
        )
    except Exception as e:
        print(f"Error al estimar el volumen: {e}")
        return

    try:
        # Abrir una posición con el volumen calculado
        ticket = await sugar.buy_market_with_pips(
            "EURUSD", volume, sl_pips=50, tp_pips=100
        )
        print(f"[OK] Posición abierta: #{ticket}, volumen {volume:.2f} lotes")
    except Exception as e:
        print(f"Error al enviar la orden: {e}")
        return

    print("Ejecución de la estrategia finalizada")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```
