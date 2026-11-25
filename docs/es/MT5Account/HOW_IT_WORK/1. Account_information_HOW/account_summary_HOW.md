## account_summary — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **un resumen de la cuenta de trading** mediante el método asíncrono de bajo nivel `account_summary()`.

A diferencia de los métodos `account_info_*`, que devuelven un valor concreto, `account_summary()` se utiliza cuando se necesitan **varios parámetros relacionados de la cuenta a la vez**.

El método realiza **una solicitud** y devuelve un objeto con los datos recopilados del estado de la cuenta.

---

## Firma del método

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Puntos clave:**

* El método es asíncrono y debe llamarse con `await`.
* Los parámetros `deadline` y `cancellation_event` controlan el tiempo de ejecución de la llamada.
* El método no acepta `property_id`, porque devuelve **un conjunto de valores**, no un solo campo.

---

## 🧩 Ejemplo de código — Evaluar el riesgo de trading

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calcular los factores de riesgo
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Calcular el nivel de riesgo
    if leverage > 200:
        risk = "ALTO"
    elif leverage > 100:
        risk = "MEDIO"
    else:
        risk = "BAJO"

    # Comprobar las pérdidas actuales
    if equity < balance * 0.9:
        risk = "ALTO"

    print(f"Evaluación del riesgo: {risk}")
    print(f"  Apalancamiento: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Capital: ${equity:.2f}")

    return risk
```

En este ejemplo, `account_summary()` obtiene el estado actual de la cuenta, que luego se utiliza para evaluar el nivel de riesgo de trading.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener el resumen de la cuenta

```python
summary = await account.account_summary()
```

En este paso se realiza una llamada asíncrona.

* El método solicita el estado completo de la cuenta.
* El resultado es un objeto `summary`.
* No hacen falta llamadas adicionales a la API para leer los distintos campos.

Después de esta línea, todos los datos necesarios están disponibles localmente.

---

### 2️⃣ Extraer valores del resumen

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

En este punto no hay comunicación con el servidor.

* `summary` es un objeto de Python.
* Se accede a los valores mediante sus atributos.
* La lectura de los campos se realiza localmente.

Cada línea extrae el parámetro necesario de la instantánea del estado de la cuenta ya obtenida.

---

### 3️⃣ Evaluación inicial del riesgo según el apalancamiento

```python
if leverage > 200:
    risk = "ALTO"
elif leverage > 100:
    risk = "MEDIO"
else:
    risk = "BAJO"
```

Aquí comienza la lógica de la aplicación para evaluar el riesgo.

* Solo se utiliza el valor del apalancamiento.
* Se definen los umbrales.
* Se asigna un nivel de riesgo inicial.

Estos umbrales pertenecen a la lógica de la aplicación y no están relacionados con el funcionamiento de la API.

---

### 4️⃣ Comprobación adicional de las pérdidas actuales

```python
if equity < balance * 0.9:
    risk = "ALTO"
```

Una segunda comprobación complementa la evaluación inicial.

* Se compara el capital actual con el balance.
* Si las pérdidas superan el umbral indicado, se eleva el nivel de riesgo.

Aquí se utiliza una comparación aritmética normal, sin reglas especiales.

---

### 5️⃣ Mostrar y devolver el resultado

```python
print(f"Evaluación del riesgo: {risk}")
...
return risk
```

Al final de la función:

* se muestra la evaluación de riesgo final;
* se devuelve una cadena con el nivel de riesgo.

El código que llama a esta función decide qué hacer después con el resultado.

---

## Resumen

En este ejemplo, `account_summary()` se utiliza para obtener **una instantánea del estado de la cuenta**.

Una llamada a la API devuelve un conjunto de parámetros relacionados. Después, el análisis y la toma de decisiones se realizan localmente, sin solicitudes adicionales al servidor.

