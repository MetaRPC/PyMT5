## symbol_select — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbol_select()` para **gestionar el contenido de Observación del mercado (Market Watch)**: añadir y quitar símbolos.

El ejemplo resuelve una tarea práctica: quitar de Observación del mercado todos los símbolos excepto los de una lista predefinida.

---

## Firma del método

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `symbol`: nombre del símbolo de trading.
* `select=True` añade el símbolo a Observación del mercado.
* `select=False` lo quita de Observación del mercado.
* El método devuelve el resultado de la operación.

---

## 🧩 Ejemplo de código — Limpiar Observación del mercado

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Quitado: {symbol}")

    print(f"Se quitaron {len(removed)} símbolos de Observación del mercado")
    return removed
```

Este ejemplo muestra cómo utilizar `symbol_select()` para gestionar la lista de símbolos que se muestran.

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener la cantidad de símbolos seleccionados

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

En este paso:

* se solicita la cantidad de símbolos que hay en Observación del mercado;
* se utiliza como límite del recorrido.

---

### 2️⃣ Recorrer los símbolos por índice

```python
for i in range(total):
```

El código recorre secuencialmente todos los símbolos que están actualmente en Observación del mercado.

---

### 3️⃣ Obtener el nombre del símbolo

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

En este paso:

* se obtiene el nombre del símbolo por índice;
* se utiliza para decidir si se debe quitar.

---

### 4️⃣ Quitar el símbolo de Observación del mercado

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Si el símbolo no está en la lista `keep_symbols`:

* se llama a `symbol_select()` con `select=False`;
* se envía al terminal la instrucción de quitarlo de Observación del mercado.

---

### 5️⃣ Comprobar el resultado de la operación

```python
if data.success:
```

El método devuelve un objeto con el indicador `success`:

* `True`: la operación se completó correctamente;
* `False`: la operación no se completó.

El código de la aplicación decide cómo interpretar el resultado.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`symbol_select()`:**

* añade o quita un símbolo de Observación del mercado;
* realiza una operación concreta;
* devuelve el resultado de la operación.

**`cleanup_market_watch()`:**

* determina qué símbolos conservar;
* recorre la lista;
* decide cuáles quitar;
* recopila el resultado.

---

## Resumen

Este ejemplo muestra un patrón para gestionar el estado mediante una API de bajo nivel:

> **obtener el estado actual → decidir → cambiar el estado → comprobar el resultado**

`symbol_select()` realiza una operación concreta para añadir o quitar un símbolo. El código de la aplicación gestiona el resto de la lista de Observación del mercado.
