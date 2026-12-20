## positions_total — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `positions_total()` para obtener **la cantidad actual de posiciones abiertas** en la cuenta y compararla con un valor objetivo.

Este escenario es habitual en la gestión del riesgo y el control del estado de trading:

* limitar la cantidad máxima de posiciones;
* mantener una cantidad determinada de operaciones;
* controlar la exposición de la cuenta.

El método se utiliza únicamente como fuente del estado actual.

---

## Firma del método

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* No acepta filtros ni parámetros.
* Devuelve **solo la cantidad de posiciones abiertas**.
* No realiza comprobaciones ni comparaciones.

---

## 🧩 Ejemplo de código — Comparar la cantidad de posiciones con el objetivo

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Se alcanzó exactamente el objetivo: {current} posiciones")
    elif difference > 0:
        print(f"[INFO] Hay {abs(difference)} por encima del objetivo ({current}/{target_positions})")
    else:
        print(f"[INFO] Hay {abs(difference)} por debajo del objetivo ({current}/{target_positions})")

    return result
```

Este ejemplo muestra una comprobación del estado de trading frente a un límite establecido.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener la cantidad actual de posiciones

```python
data = await account.positions_total()
current = data.total_positions
```

En este paso:

* se realiza una solicitud asíncrona;
* el servidor devuelve la cantidad de posiciones **abiertas**;
* no se envía información adicional.

El método devuelve el estado actual, no el historial.

---

### 2️⃣ Comparar con el valor objetivo

```python
difference = current - target_positions
```

Aquí comienza la lógica de la aplicación:

* se calcula la diferencia respecto al objetivo;
* un valor positivo indica que se supera el límite;
* un valor negativo indica que hay menos posiciones de las previstas.

---

### 3️⃣ Determinar el estado

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

El estado lo define completamente la aplicación:

* `exact`: la cantidad actual coincide con el objetivo;
* `above`: hay más posiciones de las previstas;
* `below`: hay menos posiciones de las previstas.

La API no interpreta el resultado.

---

### 4️⃣ Reaccionar al resultado

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

En este paso:

* se toma una decisión;
* se registra el resultado;
* si es necesario, se puede añadir lógica de trading, como cerrar o abrir posiciones.

---

### 5️⃣ Devolver el resultado agregado

```python
return result
```

La función devuelve una estructura con el estado ya interpretado.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`positions_total()`:**

* devuelve solo la cantidad de posiciones abiertas;
* no sabe qué significan un objetivo o un límite;
* no toma decisiones.

**Código de la aplicación:**

* establece el objetivo;
* compara el estado actual con él;
* interpreta el resultado;
* decide qué hacer.

---

## Resumen

Este ejemplo muestra un patrón sencillo pero importante para controlar el estado:

> **obtener el valor actual → compararlo con el objetivo → decidir**

`positions_total()` proporciona el estado actual de la cuenta; toda la lógica de control y gestión se implementa en la aplicación.