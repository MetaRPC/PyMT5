## symbols_total — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbols_total()` para obtener **la cantidad de símbolos de trading** y calcular el uso de Observación del mercado a partir de ese dato.

`symbols_total()` devuelve únicamente un valor numérico: la cantidad total de símbolos. El análisis y la interpretación se realizan en el código de la aplicación.

---

## Firma del método

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `selected_only=True`: cuenta solo los símbolos de Observación del mercado.
* `selected_only=False`: cuenta todos los símbolos disponibles en el servidor.
* El método devuelve un objeto cuyo valor numérico está en `total`.

---

## 🧩 Ejemplo de código — Calcular el uso de Observación del mercado

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print("Uso de Observación del mercado:")
    print(f"  Se utilizan {used} de {total} símbolos ({usage_pct:.1f}%)")

    return result
```

En este ejemplo, el método se llama dos veces con distintos parámetros para comparar la cantidad total de símbolos con la cantidad añadida a Observación del mercado.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener la cantidad total de símbolos

```python
all_data = await account.symbols_total(selected_only=False)
```

En este paso:

* se realiza una llamada asíncrona;
* el servidor devuelve la cantidad total de símbolos disponibles en la plataforma;
* el valor está en el campo `all_data.total`.

---

### 2️⃣ Obtener la cantidad de símbolos en Observación del mercado

```python
mw_data = await account.symbols_total(selected_only=True)
```

Aquí se vuelve a utilizar el método para obtener otro subconjunto:

* solo se cuentan los símbolos añadidos a Observación del mercado;
* el resultado también está en el campo `mw_data.total`.

---

### 3️⃣ Extraer los valores numéricos

```python
total = all_data.total
used = mw_data.total
```

En este punto:

* ya no se utiliza la API;
* se trabaja localmente con números de Python.

---

### 4️⃣ Calcular el porcentaje de uso

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

El código de la aplicación:

* evita dividir entre cero;
* calcula el porcentaje de símbolos añadidos a Observación del mercado.

---

### 5️⃣ Construir el resultado

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` devuelve solo la cantidad; la estructura del resultado se construye en el código de la aplicación.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`symbols_total()`:**

* devuelve la cantidad de símbolos;
* no compara valores;
* no calcula porcentajes;
* no extrae conclusiones.

**`calculate_mw_usage()`:**

* llama al método con distintos parámetros;
* compara los resultados;
* realiza los cálculos;
* construye las estadísticas.

---

## Resumen

Este ejemplo muestra un patrón sencillo pero importante para trabajar con una API de bajo nivel:

> **obtener valores numéricos → realizar cálculos → interpretar el resultado**

`symbols_total()` proporciona los datos básicos; el análisis y las conclusiones corresponden al código de la aplicación.
