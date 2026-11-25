# Cerrar una posición por completo (`close_position`)

> **Método de Sugar:** cierra una posición abierta indicando su número de ticket, mediante una sola llamada.

**Información de la API:**

* **Método:** `sugar.close_position(ticket: int)`
* **Devuelve:** `True` si se cerró correctamente y `False` en caso contrario
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `ticket` | `int` | Sí | — | Número de ticket de la posición que se va a cerrar |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `bool` | `True` si se cerró la posición (`return_code == 10009`); `False` si no |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Cierra toda la posición identificada por el ticket
- Envía automáticamente una orden de mercado en sentido contrario (BUY→SELL, SELL→BUY)
- Devuelve un valor booleano con el resultado
- Comprueba el código devuelto por el terminal

**Comportamiento:**

- Las posiciones BUY se cierran con una orden SELL al BID
- Las posiciones SELL se cierran con una orden BUY al ASK
- Si el cierre falla, devuelve `False` en vez de generar una excepción
- Si el cierre se ejecuta correctamente, la posición deja de estar abierta

---

## ⚡ Qué ocurre internamente

```
MT5Sugar.close_position()
    ↓ crea OrderCloseRequest
MT5Service.close_order()
    ↓ llama a
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ terminal MT5
```

**Secuencia de llamadas:** Sugar crea `OrderCloseRequest` con el ticket, la envía a través de Service y Account al terminal, y comprueba si `return_code == 10009` (`TRADE_RETCODE_DONE`). Devuelve `True` si se cerró correctamente y `False` si no.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Cuándo usarlo

**Usa `close_position()` cuando:**

- Quieres cerrar por completo una posición
- Vas a recoger beneficios o limitar pérdidas manualmente
- Necesitas cerrar una posición de forma urgente
- Vas a cerrar posiciones al final de una sesión de trading

**No lo uses cuando:**

- Quieres cerrar solo una parte de la posición (usa `close_position_partial()`)
- Quieres cerrar todas las posiciones (usa `close_all_positions()`)
- La posición ya está cerrada

---

## 🔗 Ejemplos

### Ejemplo 1: cierre básico de una posición

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posición abierta: #{ticket}")

    success = await sugar.close_position(ticket)
    if success:
        print(f"La posición #{ticket} se cerró correctamente")
    else:
        print(f"No se pudo cerrar la posición #{ticket}")
```

### Ejemplo 2: cerrar al alcanzar un umbral de beneficio o pérdida

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")
    ticket = await sugar.buy_market(volume=0.1)

    while True:
        # Nota: este método devuelve el beneficio flotante de la cuenta;
        # si hay varias posiciones, no representa necesariamente solo este ticket.
        profit = await sugar.get_floating_profit()
        print(f"Beneficio flotante de la cuenta: ${profit:.2f}")

        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)
            if success:
                print(f"Posición cerrada; beneficio flotante consultado: ${profit:.2f}")
                break
            print("No se pudo cerrar; se volverá a intentar")

        await asyncio.sleep(5)
```

### Ejemplo 3: cerrar varias posiciones

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Posición {i+1}: #{ticket}")

    for ticket in tickets:
        success = await sugar.close_position(ticket)
        print(f"Posición #{ticket}: {'cerrada' if success else 'no se pudo cerrar'}")
```

---

## Errores frecuentes

**Error 1: no comprobar el valor devuelto**
```python
# No des por hecho que el cierre siempre se ejecuta
await sugar.close_position(ticket)
```

**Solución:** comprueba el resultado.
```python
success = await sugar.close_position(ticket)
if not success:
    print(f"No se pudo cerrar la posición {ticket}")
    # Gestiona el fallo: vuelve a intentarlo, genera una alerta, etc.
```

**Error 2: intentar cerrar una posición que ya está cerrada**
```python
await sugar.close_position(ticket)
success = await sugar.close_position(ticket)  # El segundo intento puede devolver False
```

**Solución:** lleva un registro de los tickets cerrados y comprueba el estado antes de volver a intentarlo.

**Error 3: no tener en cuenta las condiciones del mercado**

El mercado cerrado, un problema de conexión u otros rechazos pueden impedir el cierre.

```python
success = await sugar.close_position(ticket)
if not success:
    print("No se pudo cerrar; comprueba el mercado y la conexión")
```

---

## Consejos

**Consejo 1: gestiona excepciones además del valor `False`**
```python
try:
    success = await sugar.close_position(ticket)
    print("Posición cerrada" if success else "El método devolvió False")
except Exception as e:
    print(f"Se produjo una excepción al cerrar: {e}")
```

**Consejo 2: consulta el beneficio antes de cerrar**
```python
profit = await sugar.get_floating_profit()
success = await sugar.close_position(ticket)
if success:
    print(f"Posición cerrada; beneficio flotante consultado: ${profit:.2f}")
```

**Consejo 3: filtra por número mágico**
```python
positions_data = await sugar._service.get_opened_orders()
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Cierre de la posición #{pos.ticket}: {'correcto' if success else 'fallido'}")
```

---

## 📚 Véase también

- [close_all_positions](close_all_positions.md): cerrar todas las posiciones abiertas
- [close_position_partial](close_position_partial.md): cerrar una parte de una posición
- [buy_market](../4.%20Simple_Trading/buy_market.md): abrir una posición BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md): abrir una posición SELL
