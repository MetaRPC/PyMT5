## order_close — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_close()` para **cerrar realmente una posición de trading que ya está abierta**.

A diferencia de los métodos de cálculo y validación, `order_close()` inicia una **operación de trading real** que modifica el estado de la cuenta, cierra la posición y fija el resultado financiero.

El método se utiliza cuando ya existe una posición y se conoce su `ticket`.

---

## Firma del método

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Puntos clave:

* el método es asíncrono;
* ejecuta una operación de trading;
* trabaja con un ticket concreto;
* devuelve el resultado de la ejecución.

---

## 🧩 Ejemplo de código — Cerrar una posición completa

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = cerrar la posición por completo
    slippage=20      # desviación máxima aceptable
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[ÉXITO] Posición cerrada")
else:
    print(f"[ERROR] Código: {result.returned_code}")
    print(f"Descripción: {result.returned_code_description}")
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Indicar el ticket de la posición

```python
ticket=123456
```

El ticket identifica la posición de forma única. El método no la busca automáticamente ni comprueba de antemano que exista; el usuario debe asegurarse de que el ticket sea correcto.

Si el ticket no es válido, el servidor devolverá un error.

---

### 2️⃣ Cerrar la posición completa con `volume = 0`

```python
volume=0
```

Este parámetro significa que se debe cerrar **toda la posición**. El servidor determina el volumen actual por sí mismo, por lo que no es necesario conocer su tamaño.

Si se especifica `volume > 0`, se realiza un cierre parcial.

---

### 3️⃣ Controlar el deslizamiento

```python
slippage=20
```

Este parámetro establece la desviación máxima de precio aceptable, protege frente a una ejecución desfavorable y actúa como restricción de trading, no como lógica de la API.

Si el precio se mueve más allá del límite aceptable, el cierre puede ser rechazado.

---

### 4️⃣ Ejecutar la operación de trading

```python
result = await account.order_close(request)
```

En esta etapa se envía una instrucción de trading al servidor y se intenta cerrar la posición al precio de mercado. El estado de la cuenta puede cambiar.

Es una operación que afecta al resultado de trading.

---

### 5️⃣ Comprobar el resultado de la ejecución

```python
result.returned_code
```

El código de retorno indica el resultado:

* `10009`: ejecución correcta;
* cualquier otro valor: rechazo.

También se devuelve una descripción textual del motivo del rechazo. Comprobar el resultado es obligatorio para utilizar correctamente el método.

---

## Responsabilidad del método de bajo nivel

**`order_close()`** envía al servidor la instrucción de cierre de la posición, intenta ejecutarla y devuelve el resultado técnico.

El código de la aplicación elige la posición que se va a cerrar, determina el volumen y el deslizamiento aceptable, analiza el resultado y toma las decisiones posteriores.

---

## Resumen

`order_close()` se utiliza para **cerrar posiciones de forma explícita y controlada**.

Patrón de uso:

> **crear la solicitud → enviarla → comprobar el resultado → actuar**

Es un componente básico de los sistemas de trading automatizado, la gestión del riesgo y las estrategias de salida del mercado.
