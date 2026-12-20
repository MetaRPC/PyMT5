## account_info_double — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **una propiedad numérica concreta de la cuenta** mediante el método asíncrono de bajo nivel `account_info_double()`.

El método solicita **un único valor de la cuenta** almacenado como número de coma flotante (por ejemplo, el balance, el capital o el nivel de margen).

Realiza **una solicitud** y devuelve **un valor de tipo `float`**.

El método no agrega ni valida datos, ni ejecuta lógica de trading.

En pocas palabras:

> El método solicita *«dame esta propiedad numérica de la cuenta»*
> y devuelve el resultado como un `float` normal de Python.

---

## Firma del método

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Puntos clave:**

* El método es **asíncrono** y debe llamarse con `await`.
* `property_id` indica **qué propiedad de la cuenta** se solicita.
* `deadline` y `cancellation_event` controlan **el tiempo de ejecución de la llamada**.
* El valor devuelto es un **`float` normal de Python**.

---

## 🧩 Ejemplo de código — Comprobar el nivel de margen antes de operar

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Nivel de margen: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"El nivel de margen {margin_level:.2f}% está por debajo del mínimo de {min_level:.2f}%"
        )

    return True
```

En este ejemplo, `account_info_double()` se utiliza como **componente básico** de una comprobación de seguridad sencilla antes de abrir operaciones.

---

## 🟢 Explicación detallada

---

### 1️⃣ Llamada al método

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Esta línea realiza **una solicitud** para obtener una única propiedad numérica de la cuenta.

* `ACCOUNT_MARGIN_LEVEL` especifica **qué valor se quiere obtener**.
* El método espera de forma asíncrona la respuesta del terminal.
* Si la llamada se completa correctamente, devuelve un `float`.

En este punto:

* no se valida el valor;
* no se interpreta el valor;
* el número se devuelve tal como lo proporciona el terminal.

---

### 2️⃣ Uso del valor devuelto

```python
print(f"Nivel de margen: {margin_level:.2f}%")
```

El valor devuelto es un **número normal de Python**.

* No es un objeto protobuf.
* No contiene estructuras anidadas.
* No requiere procesamiento adicional para extraer los datos.

Puedes utilizarlo directamente en cálculos, registros o condiciones.

---

### 3️⃣ Aplicación de la lógica de negocio

```python
if margin_level < min_level:
    raise ValueError(...)
```

Después de recibir el valor numérico, comienza la **lógica propia de la aplicación**.

En este ejemplo:

* `margin_level` es el valor devuelto por `account_info_double()`.
* `min_level` es un umbral definido por la estrategia o la gestión del riesgo.

El código compara dos números y toma una decisión:

* si el nivel de margen está por debajo del mínimo aceptable, se interrumpe la ejecución;
* si se cumple la condición, la función termina correctamente.

Es importante delimitar las responsabilidades:

* `account_info_double()` **solo devuelve un número**;
* comparar, interpretar y reaccionar al valor **no forma parte de la API**.

Así se utilizan los métodos de bajo nivel: como fuente de datos sobre la que se construye la lógica propia de la estrategia.

---

## Qué hace este método

* Solicita **una propiedad numérica de la cuenta**.
* Realiza **una llamada asíncrona**.
* Devuelve **un valor de tipo `float`**.

Usos habituales:

* comprobar el balance;
* supervisar el capital;
* controlar el margen y el margen libre;
* aplicar condiciones de gestión del riesgo.


---

## Resumen

* `account_info_double()` es un **método de bajo nivel para obtener propiedades numéricas de la cuenta**.
* Recupera **exactamente una propiedad por llamada**.
* Devuelve un **`float` de Python**, listo para usar.
* La lógica de decisión queda a cargo del código que llama al método.
