## symbol_exist — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo comprobar **si un símbolo de trading existe en el terminal** mediante el método asíncrono de bajo nivel `symbol_exist()`.

El método sirve para validar datos de entrada básicos: antes de suscribirse, antes de operar o antes de cargar los parámetros del símbolo.

Responde a una sola pregunta:

> *¿El terminal reconoce un símbolo con este nombre?*

---

## Firma del método

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y debe llamarse con `await`.
* `symbol`: nombre del símbolo como cadena (por ejemplo, `"EURUSD"`).
* `deadline` y `cancellation_event` controlan el tiempo de ejecución.
* El método devuelve un objeto con información sobre la existencia del símbolo.

---

## 🧩 Ejemplo de código — Comprobar varios símbolos

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existe' if exists else 'no encontrado'}")

    return results
```

En este ejemplo, `symbol_exist()` comprueba secuencialmente una lista de símbolos.

---

## 🟢 Explicación detallada

---

### 1️⃣ Recorrer la lista de símbolos

```python
for symbol in symbols:
```

La función recorre una lista de cadenas, cada una con el nombre de un símbolo de trading.

Las comprobaciones se realizan **una por una**, por separado para cada símbolo.

---

### 2️⃣ Comprobar si existe el símbolo

```python
data = await account.symbol_exist(symbol=symbol)
```

En este paso se realiza una llamada asíncrona.

* Se pasa el nombre del símbolo al método.
* El terminal comprueba si reconoce ese símbolo.
* El resultado se devuelve en un objeto de respuesta.

Si no encuentra el símbolo, el método no genera un error: esa información se devuelve en los datos de respuesta.

---

### 3️⃣ Extraer el resultado de la comprobación

```python
results[symbol] = data.exists
```

El objeto de respuesta contiene el campo `exists`.

* `True`: el símbolo existe.
* `False`: no se encontró el símbolo.

En el diccionario se guarda únicamente este dato, sin información adicional sobre el símbolo.

---

### 4️⃣ Procesar los resultados

```python
for symbol, exists in results.items():
```

Cuando terminan todas las comprobaciones, los resultados se procesan por separado.

Esto permite:

* recopilar primero los datos;
* y después tomar decisiones o mostrar la información.

---

### 5️⃣ Mostrar la información

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'existe' if exists else 'no encontrado'}")
```

Aquí se aplica la lógica habitual de la aplicación:

* se prepara un estado legible para las personas;
* se muestran el nombre del símbolo y el resultado de la comprobación.

Este código no afecta a la comprobación; solo facilita la lectura del resultado.

---

## Resumen

En este ejemplo, `symbol_exist()` permite comprobar de forma sencilla que los nombres de los símbolos sean válidos.

El método se llama por separado para cada símbolo y devuelve información sobre su existencia. El código que lo llama se encarga de procesar los resultados.
