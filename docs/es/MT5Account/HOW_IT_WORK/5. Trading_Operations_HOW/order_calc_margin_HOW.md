## order_calc_margin — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_calc_margin()` para **estimar un tamaño de posición adecuado según el riesgo indicado**.

Importante: en este ejemplo **no se realiza ninguna operación de trading**. El método se usa únicamente para calcular, como una calculadora y no como una acción.

El objetivo principal es:

> determinar qué volumen de posición se puede abrir sin superar el riesgo indicado para la cuenta.

---

## Firma del método

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Puntos clave:

* el método es asíncrono;
* no abre operaciones;
* no reserva fondos;
* no modifica el estado de la cuenta;
* devuelve únicamente el valor del margen calculado.

---

## 🧩 Ejemplo de código — Calcular el tamaño de posición según el riesgo

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calcular el tamaño de la posición según el porcentaje de riesgo"""

    # Obtener el resumen de la cuenta
    summary = await account.account_summary()

    # Riesgo monetario máximo admisible
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Cálculo del tamaño de posición según el riesgo para {symbol}:")
    print(f"  Balance de la cuenta: ${summary.account_balance:,.2f}")
    print(f"  Riesgo: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Comprobar varios volúmenes posibles
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volumen':<10} {'Margen':<15} {'% del balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # precio de cálculo
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener el balance de la cuenta

```python
summary = await account.account_summary()
```

En este paso:

* se obtiene el balance actual de la cuenta;
* se utiliza como base para calcular el riesgo.

Es un dato de origen y no realiza ninguna operación de trading.

---

### 2️⃣ Convertir el porcentaje de riesgo a una cantidad monetaria

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Por ejemplo:

* balance: 10 000 $;
* riesgo: 2 %;
* riesgo monetario admisible: 200 $.

Esto es **lógica de negocio propia de la aplicación**, no una función de la API.

---

### 3️⃣ Crear una operación hipotética

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Ten en cuenta que:

* **no se abre la operación**;
* los parámetros se utilizan únicamente para el cálculo;
* `open_price` puede ser un valor condicional.

La solicitud describe una operación prevista, no una operación real.

---

### 4️⃣ Calcular el margen necesario

```python
result = await account.order_calc_margin(request)
```

En este paso:

* el servidor calcula el margen;
* se tienen en cuenta la configuración de la cuenta, el símbolo y el tipo de orden;
* se devuelve un único número: `result.margin`.

Durante este proceso no cambia el estado de la cuenta.

---

### 5️⃣ Comparar con el riesgo admisible

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Aquí, el código de la aplicación:

* compara el margen calculado con el riesgo admisible;
* decide si acepta ese volumen.

La API no interviene en esta decisión.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_calc_margin()`**:

* calcula el margen en el servidor;
* no abre operaciones;
* no afecta a la cuenta.

**Código de la aplicación:**

* define el riesgo;
* elige los volúmenes;
* interpreta el resultado;
* toma las decisiones de trading.

---

## Resumen

Este ejemplo muestra un patrón seguro y correcto:

> **planificar la operación → calcular el margen → evaluar el riesgo → decidir**

`order_calc_margin()` está pensado para la etapa de planificación y debe utilizarse **antes de abrir una operación**, no después.

Permite tomar decisiones con información sin poner en riesgo el estado de la cuenta.