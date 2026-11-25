# Guía del sandbox UserCode

## ¿Qué es?

Es el espacio para escribir código personalizado de trading MT5 en Python. La conexión se configura de antemano; aquí puedes añadir tu lógica.

## 🏁 Inicio rápido

1. Abre `examples/main.py`; el caso **17** corresponde al sandbox de código de usuario.
2. Edita `examples/5_usercode/17_usercode.py` y escribe tu código o activa ejemplos quitando el carácter `#`.
3. Ejecuta:

```bash
cd examples
python main.py usercode
```

## Cómo usarlo

### Opción 1: activar un ejemplo

El archivo incluye ejemplos. Para activar uno, elimina `#` al principio de sus líneas:

```python
# Saldo de la cuenta con Sugar
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

### Opción 2: escribir tu propio código

Añade la lógica entre los marcadores del archivo:

```python
# =================================================================
# TU CÓDIGO VA AQUÍ
# =================================================================

# Escribe aquí la estrategia de trading.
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
- **`service`:** envoltura de nivel intermedio (`MT5Service`).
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

### Consultar datos de la cuenta

```python
# Sugar
balance = await sugar.get_balance()

# Service
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity: {account_info.equity:.2f}")

# Account
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### Consultar el precio actual

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: BID={bid:.5f}, ASK={ask:.5f}")

tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD BID: {tick.bid:.5f}, ASK: {tick.ask:.5f}")
```

### Abrir una orden de mercado

```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Orden abierta: #{ticket}")
except Exception as e:
    print(f"Falló la orden: {e}")

# BUY con SL/TP en pips
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", 0.01, sl_pips=20, tp_pips=30
)
```

### Estimar volumen según riesgo

```python
volume = await sugar.calculate_position_size(
    "EURUSD", risk_percent=1.0, sl_pips=50
)
print(f"Volumen estimado: {volume:.2f} lotes")
```

El método de cálculo es una estimación; valida el riesgo monetario para el símbolo y la divisa de la cuenta antes de operar.

### Colocar órdenes pendientes

```python
ticket = await sugar.buy_limit_with_sltp(
    "EURUSD", 0.01, price=1.0850, sl_pips=20, tp_pips=30
)

ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

ticket = await sugar.sell_limit_with_sltp(
    "EURUSD", 0.01, price=1.1050, sl=1.1070, tp=1.1030
)
```

### Consultar posiciones abiertas

```python
positions = await sugar.get_open_positions()
print(f"Posiciones abiertas: {len(positions)}")
for pos in positions:
    print(f"#{pos.ticket} {pos.symbol} {pos.volume:.2f} lotes, P/L: {pos.profit:.2f}")

opened_data = await service.get_opened_orders()
positions_from_service = opened_data.position_infos
```

### Cerrar posiciones

```python
await sugar.close_position(ticket)                  # Cierra por ticket
await sugar.close_all_positions("EURUSD")          # Cierra por símbolo
await sugar.close_all_positions()                   # Cierra todas
```

### Modificar una posición

```python
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
await sugar.modify_position_sl(ticket, sl=1.0850)
await sugar.modify_position_tp(ticket, tp=1.0950)
```

---

## Códigos de retorno (`RetCodes`)

Comprueba siempre el resultado de las operaciones de trading. En MT5Service puedes revisar `returned_code`; los métodos Sugar pueden devolver un ticket, `False` o una excepción, según el método.

```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest

request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ENUM_ORDER_TYPE.TMT5_ORDER_TYPE_BUY,
)
result = await service.place_order(request)

if result.returned_code == 10009:
    print(f"Orden completada: #{result.order}")
else:
    print(f"La orden no se completó: {result.comment} ({result.returned_code})")
```

Comprueba la firma de `OrderSendRequest` y los nombres de campos en la versión instalada. Consulta [la referencia de códigos de retorno](RETURN_CODES_REFERENCE.md).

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

1. Activa un ejemplo cada vez para entender qué hace.
2. Empieza con métodos Sugar; verifica que existan en la versión instalada.
3. Comprueba el resultado de trading (`returned_code`, booleano o excepción, según la capa).
4. Prueba con una cuenta demo.
5. Consulta [la referencia de RetCodes](RETURN_CODES_REFERENCE.md).
6. Usa `await`: la API es asíncrona.
7. Aprovecha las anotaciones de tipo y el autocompletado del IDE.
8. Explora `examples/` para ver demos funcionales.

## Errores frecuentes

### Olvidar `await`

```python
balance = await sugar.get_balance()
```

### No gestionar errores

```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Orden abierta: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

### No comprobar `returned_code`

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
        config = load_settings()
    except Exception as e:
        print(f"Error de configuración: {e}")
        return

    try:
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Error de conexión: {e}")
        return

    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get("test_symbol", "EURUSD"))

    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Error al consultar el balance: {e}")
        return

    try:
        volume = await sugar.calculate_position_size(
            "EURUSD", risk_percent=1.0, sl_pips=50
        )
    except Exception as e:
        print(f"Error al estimar el volumen: {e}")
        return

    try:
        ticket = await sugar.buy_market_with_sltp(
            "EURUSD", volume, sl_pips=50, tp_pips=100
        )
        print(f"Posición abierta: #{ticket}, volumen {volume:.2f} lotes")
    except Exception as e:
        print(f"Error al enviar la orden: {e}")
        return

    print("Ejecución de la estrategia finalizada")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```
