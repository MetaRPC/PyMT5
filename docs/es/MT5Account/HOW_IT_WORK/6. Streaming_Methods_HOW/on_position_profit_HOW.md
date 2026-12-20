## on_position_profit — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de streaming de bajo nivel `on_position_profit()` para **reaccionar en tiempo real a los cambios en el beneficio de las posiciones abiertas** y ejecutar acciones de trading automáticas cuando se cumple una condición determinada.

En este caso, se implementa un Take Profit lógico:

> si el beneficio de una posición alcanza un valor indicado, la posición se cierra automáticamente.

Importante: **no se trata de un TP configurado en el servidor**, sino de lógica de la aplicación basada en el flujo de actualizaciones.

---

## Firma del método

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Puntos clave:

* el método es asíncrono y transmite datos mediante `async for`;
* funciona a lo largo del tiempo, no como una llamada puntual;
* devuelve **actualizaciones**, no una instantánea completa del estado;
* no toma decisiones de trading.

---

## 🧩 Ejemplo de código — Take Profit automático al alcanzar el objetivo

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="TP automático"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Posición #{pos.ticket} cerrada")
            else:
                print(f"[FAILED] Código: {result.returned_code}")
                print(f"Descripción: {result.returned_code_description}")
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Suscribirse al flujo de actualizaciones de beneficios

```python
async for update in account.on_position_profit(...):
```

En esta etapa:

* se crea una suscripción a las actualizaciones de beneficios;
* el servidor envía datos periódicamente;
* el bucle continúa hasta que se detiene explícitamente.

Se trata de un **flujo de datos**, no de una solicitud normal.

---

### 2️⃣ Intervalo de actualización

```python
interval_ms=500
```

Este parámetro establece:

* la frecuencia de consulta del servidor;
* el equilibrio entre la actualidad de los datos y la carga.

El método no se activa con cada evento de mercado, sino en el intervalo indicado.

---

### 3️⃣ Omitir actualizaciones vacías

```python
ignore_empty=True
```

Si se habilita esta opción:

* se omiten las actualizaciones sin cambios;
* el código de la aplicación recibe solo datos relevantes.

Esto simplifica el procesamiento y reduce el ruido.

---

### 4️⃣ Trabajar solo con posiciones modificadas

```python
for pos in update.updated_positions:
```

Ten en cuenta que:

* no se envían todas las posiciones en cada actualización;
* solo se incluyen las posiciones cuyo beneficio ha cambiado;
* es un patrón habitual de procesamiento basado en eventos.

---

### 5️⃣ Comprobar una condición de la aplicación

```python
if pos.profit >= target_profit:
```

Aquí se ejecuta **la lógica de negocio de la aplicación**:

* la API no conoce el objetivo de beneficio;
* la API no compara los valores;
* la API solo informa de los datos.

---

### 6️⃣ Iniciar una acción de trading

```python
result = await account.order_close(close_req)
```

Cuando se cumple la condición:

* se envía la instrucción de cierre de la posición;
* el estado de la cuenta puede cambiar;
* se ejecuta una operación de trading real.

---

### 7️⃣ Comprobar el resultado del cierre

```python
if result.returned_code == 10009:
```

Incluso un cierre automático:

* no se considera correcto por defecto;
* requiere comprobar el resultado (`10009` indica que la ejecución tuvo éxito);
* puede ser rechazado por el servidor.

---

## Responsabilidad de cada método

La responsabilidad está claramente delimitada:

**`on_position_profit()`**:

* proporciona un flujo de actualizaciones del beneficio;
* no toma decisiones;
* no cierra posiciones.

**`order_close()`**:

* ejecuta la acción de trading;
* intenta cerrar la posición;
* devuelve el resultado.

**Código de la aplicación:**

* establece el objetivo de beneficio;
* decide cuándo cerrar;
* conecta el evento con la acción.

---

## Patrón arquitectónico

Este ejemplo muestra un patrón fundamental:

> **flujo → condición → acción**

En términos de una estrategia de trading:

> **observación → activador → ejecución**

---

## Resumen

`on_position_profit()` está pensado para **gestionar de forma reactiva el estado de las posiciones**.

Permite crear estrategias personalizadas de gestión:

* Take Profit;
* seguimiento dinámico;
* salidas según el riesgo.

El método sigue siendo una fuente de datos de bajo nivel y no toma decisiones.