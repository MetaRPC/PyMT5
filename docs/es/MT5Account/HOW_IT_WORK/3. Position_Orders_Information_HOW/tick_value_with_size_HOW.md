## tick_value_with_size — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `tick_value_with_size()` para obtener **el valor y el tamaño del tick de un instrumento** y usar esos datos para **calcular una distancia de Stop Loss adecuada para una pérdida máxima determinada**.

El método proporciona parámetros de mercado del instrumento; el código de la aplicación realiza los cálculos de riesgo.

---

## Firma del método

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* Acepta una lista de símbolos, aunque solo se necesite uno.
* Devuelve los parámetros del valor y el tamaño del tick.
* No calcula el riesgo ni el Stop Loss.

---

## 🧩 Ejemplo de código — Calcular la distancia del Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calcular la distancia máxima del SL para una pérdida máxima determinada"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"No se encontró el símbolo {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Calcular la cantidad de pips permitida
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCálculo del Stop Loss para {symbol}:")
    print(f"  Volumen: {lots} lotes")
    print(f"  Pérdida máxima: ${max_loss:.2f}")
    print(f"  Beneficio por pip: ${profit_per_pip:.2f}")
    print(f"  Distancia máxima del SL: {max_pips:.1f} pips")

    return max_pips
```

Este ejemplo muestra un cálculo completo del parámetro Stop Loss en la aplicación, basado en datos de mercado.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener los parámetros del tick del instrumento

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

En este paso:

* se realiza una solicitud asíncrona;
* el servidor devuelve los parámetros del instrumento;
* los datos llegan en una lista `symbol_tick_size_infos`.

El método no sabe para qué se utilizarán esos valores.

---

### 2️⃣ Comprobar que haya datos del símbolo

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"No se encontró el símbolo {symbol}")
```

Esta comprobación corresponde al código de la aplicación:

* verifica si el servidor devolvió datos;
* detiene el cálculo si faltan.

---

### 3️⃣ Extraer los datos del símbolo

```python
info = data.symbol_tick_size_infos[0]
```

Cada elemento contiene:

* `TradeTickValue`: valor de un tick;
* el tamaño del tick y los parámetros del contrato.

El código de la aplicación decide qué campos utilizar.

---

### 4️⃣ Calcular el valor del pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Aquí comienza la lógica de negocio:

* se escala el valor del tick;
* se tiene en cuenta el volumen en lotes;
* se aplica una suposición sobre el tamaño del pip.

La API no realiza este cálculo.

---

### 5️⃣ Calcular la distancia admisible del Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

En este paso:

* se convierte la pérdida máxima admisible a pips;
* se evita dividir entre cero.

Esta decisión pertenece íntegramente al código de la aplicación.

---

### 6️⃣ Mostrar y devolver el resultado

```python
return max_pips
```

La función devuelve un valor ya interpretado, listo para utilizarse al tomar decisiones de trading.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`tick_value_with_size()`:**

* devuelve los parámetros del valor y el tamaño del tick;
* no conoce el volumen de la posición;
* no conoce el riesgo admisible;
* no calcula el Stop Loss.

**Código de la aplicación:**

* establece el volumen y el riesgo;
* realiza los cálculos;
* toma las decisiones de trading.

---

## Resumen

Este ejemplo muestra un patrón básico de gestión del riesgo:

> **obtener parámetros de mercado → calcular el riesgo → determinar los niveles de trading**

`tick_value_with_size()` proporciona los datos de origen; la aplicación implementa la lógica de gestión del riesgo.