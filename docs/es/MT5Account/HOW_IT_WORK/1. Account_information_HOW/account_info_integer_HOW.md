## account_info_integer — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **propiedades enteras de la cuenta** mediante el método asíncrono de bajo nivel `account_info_integer()`.

El método solicita valores que MetaTrader representa como enteros: si se permite operar, el apalancamiento, el número de cuenta, el modo de trading y otros indicadores o parámetros.

A diferencia de `account_info_double()`, este método siempre devuelve un **entero (`int`)**.

---

## Firma del método

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Puntos clave:**

* El método es asíncrono y se llama con `await`.
* `property_id` indica **qué propiedad entera** de la cuenta se solicita.
* `deadline` y `cancellation_event` controlan el tiempo de ejecución de la llamada.
* El resultado se devuelve como un `int` normal de Python.

---

## 🧩 Ejemplo de código — Validar la cuenta antes de operar

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Comprobar si se permite operar en la cuenta
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] La operativa está desactivada en esta cuenta")
        return False

    # Comprobar si el apalancamiento está configurado correctamente
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] El apalancamiento no es válido")
        return False

    print(f"[OK] La cuenta está lista para operar (apalancamiento: 1:{leverage})")
    return True
```

En este ejemplo, `account_info_integer()` proporciona **indicadores y parámetros** necesarios para una validación básica de la cuenta antes de operar.

---

## 🟢 Explicación detallada

---

### 1️⃣ Comprobar si se permite operar

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Aquí se solicita una única propiedad entera de la cuenta: un indicador que señala si se permite operar.

* El método realiza una llamada asíncrona.
* El valor devuelto es un entero (`int`).

En la práctica, este valor se utiliza como indicador booleano:

* `0`: la operativa está desactivada;
* cualquier valor distinto de cero: se permite operar.

El método no interpreta el valor; solo devuelve un número.

---

### 2️⃣ Usar el valor en la lógica de la aplicación

```python
if not trade_allowed:
    print("[ERROR] La operativa está desactivada en esta cuenta")
    return False
```

En este punto comienza la lógica propia de la aplicación:

* el valor recibido de `account_info_integer()` se utiliza en una condición;
* si no se permite operar, la función termina.

Esta decisión queda completamente **fuera de las responsabilidades de la API de bajo nivel**.

---

### 3️⃣ Comprobar el apalancamiento

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Aquí se realiza una segunda llamada al mismo método, pero con un `property_id` diferente.

Ten en cuenta que:

* cada llamada solicita **exactamente una propiedad**;
* el método no almacena valores en caché;
* cada valor se obtiene de forma independiente.

---

### 4️⃣ Aplicar la comprobación

```python
if leverage < 1:
    print("[ERROR] El apalancamiento no es válido")
    return False
```

El valor recibido se utiliza directamente:

* se compara con el umbral esperado;
* si el valor no es válido, se interrumpe la ejecución.

Como en el caso anterior:

* el método no sabe qué nivel de apalancamiento es aceptable;
* la interpretación del valor es responsabilidad del código que llama al método.

---

## Resumen

En este ejemplo, `account_info_integer()` se utiliza como fuente de parámetros enteros de la cuenta.

El método se llama varias veces con distintos valores de `property_id`, y la lógica de decisión se construye a partir de los valores devueltos.

Este enfoque permite:

* separar la obtención de datos de su interpretación;
* reutilizar la API de bajo nivel en distintas estrategias;
* controlar explícitamente el comportamiento de la lógica de trading.
