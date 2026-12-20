# Comprobar si hay posiciones abiertas (`has_open_position`)

> **Método de Sugar:** comprueba rápidamente si hay posiciones abiertas y, si se indica, limita la comprobación a un símbolo.

**Información de la API:**

* **Método:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Devuelve:** `True` si hay posiciones y `False` en caso contrario
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```


---

## 🔽 Parámetros de entrada

| Parámetro | Tipo | Obligatorio | Valor predeterminado | Descripción |
|-----------|------|-------------|----------------------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Filtra por símbolo; `None` comprueba cualquier símbolo |

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `bool` | `True` si hay posiciones que coinciden con el filtro; `False` en caso contrario |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Comprueba si hay posiciones abiertas.
- Permite limitar la comprobación a un símbolo.
- Devuelve un valor booleano (`True` o `False`).
- Permite comprobar si hay posiciones sin obtener todos sus datos.

**Comportamiento:**

- Si no se indica un símbolo, comprueba si hay alguna posición abierta.
- Si se indica un símbolo, comprueba solo las posiciones de ese símbolo.
- La comparación de símbolos distingue entre mayúsculas y minúsculas.
- Si no hay posiciones coincidentes, devuelve `False`.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.has_open_position()
    ↓ llama a
MT5Service.get_opened_orders(sort_mode=0)
    ↓ comprueba len(position_infos) > 0
    ↓ o comprueba any(pos.symbol == symbol)
    ↓ devuelve un booleano
```


**Secuencia de llamadas:**

1. Sugar llama a `Service.get_opened_orders()`.
2. Si no se indica un símbolo, comprueba si `position_infos` contiene alguna posición.
3. Si se indica un símbolo, comprueba si alguna posición coincide con él.
4. Devuelve `True` si encuentra una coincidencia y `False` en caso contrario.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Cuándo usarlo

**Usa `has_open_position()` cuando:**

- Necesites comprobar rápidamente si hay posiciones antes de realizar una operación.
- Quieras verificar que no haya posiciones antes de ejecutar una acción.
- Necesites tomar una decisión según haya posiciones abiertas o no.
- Quieras realizar una comprobación previa a una operación.

**No lo uses cuando:**

- Necesites saber cuántas posiciones hay; usa `count_open_positions()`.
- Necesites consultar los datos de las posiciones; usa `get_open_positions()`.
- Necesites buscar una posición concreta; usa `get_position_by_ticket()`.

---

## 🔗 Ejemplos

### Ejemplo 1: comprobar antes de abrir una posición

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Abre una posición solo si no hay ninguna abierta
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Posición abierta: #{ticket}")
    else:
        print("Ya hay posiciones abiertas; se omite la apertura")
```


### Ejemplo 2: comprobar un símbolo concreto

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Comprueba un símbolo concreto
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Posiciones de EURUSD: {'Sí' if has_eurusd else 'No'}")
    print(f"Posiciones de GBPUSD: {'Sí' if has_gbpusd else 'No'}")

    # Abre una posición solo si no hay ninguna de EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```


### Ejemplo 3: esperar hasta que se cierren todas las posiciones

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Cierra todas las posiciones
    await sugar.close_all_positions()

    print("Esperando a que se cierren todas las posiciones...")

    # Espera hasta que no quede ninguna posición abierta
    while await sugar.has_open_position():
        print("Todavía hay posiciones abiertas...")
        await asyncio.sleep(2)

    print("Todas las posiciones están cerradas")
```


---

## Errores frecuentes

**Error 1: no tener en cuenta las mayúsculas y minúsculas del símbolo**
```python
# ERROR: las mayúsculas y minúsculas del símbolo importan
has_pos = await sugar.has_open_position("eurusd")
# Devuelve False si las posiciones tienen el símbolo "EURUSD"
```


**Solución:** usa los símbolos en mayúsculas
```python
has_pos = await sugar.has_open_position("EURUSD")
```


**Error 2: confundir la comprobación con el recuento**
```python
# has_open_position devuelve un booleano, no un número
if await sugar.has_open_position():
    # No indica CUÁNTAS posiciones hay
    pass
```


**Solución:** usa el método de recuento si necesitas saber cuántas hay
```python
count = await sugar.count_open_positions()
print(f"Posiciones abiertas: {count}")
```


**Error 3: no usar `await` en un método asíncrono**
```python
# ERROR: falta await
if sugar.has_open_position():
    pass
```


**Solución:** usa siempre `await` con los métodos asíncronos
```python
if await sugar.has_open_position():
    pass
```


---

## Consejos avanzados

**Consejo 1: comprobación rápida antes de actuar**
```python
# Patrón habitual: comprobar antes de ejecutar una acción
if await sugar.has_open_position("EURUSD"):
    print("Ya hay operaciones abiertas en EURUSD")
else:
    # Es seguro abrir una posición nueva
    await sugar.buy_market("EURUSD", volume=0.1)
```


**Consejo 2: comprobar varios símbolos**
```python
# Comprueba varios símbolos
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: hay posiciones abiertas")
    else:
        print(f"{symbol}: sin posiciones abiertas")
```


**Consejo 3: usarlo como aserción**
```python
# Asegúrate de que no haya posiciones antes de la prueba
assert not await sugar.has_open_position(), "La cuenta debe empezar sin posiciones"

# Ejecuta la lógica de prueba
ticket = await sugar.buy_market(volume=0.01)

# Comprueba que se haya abierto una posición
assert await sugar.has_open_position(), "Debería haber una posición abierta"
```


---

## 📚 Véase también

- [count_open_positions](count_open_positions.md) - Consultar el número de posiciones
- [get_open_positions](get_open_positions.md) - Obtener todas las posiciones
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtener posiciones de un símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Cerrar todas las posiciones
