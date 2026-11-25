# Abrir una posición SELL con SL/TP (`sell_market_with_sltp`)

> **Método de Sugar:** abre una posición SELL a mercado y establece Stop Loss y Take Profit en una sola llamada.

**API:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Símbolo; usa el predeterminado si se omite |
| `volume` | `float` | No | `0.01` | Volumen en lotes |
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de Stop Loss y Take Profit |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips, alternativas a los precios absolutos |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

Devuelve el ticket de la posición. Genera `ValueError` si falta el símbolo y no hay uno predeterminado, o `RuntimeError` si falla la ejecución (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Abre SELL al BID disponible y envía SL/TP con la orden.
- En SELL, normalmente SL está por encima de la entrada y TP por debajo.
- Puedes pasar precios absolutos o distancias en pips. No combines ambas formas para el mismo nivel.
- Si se pasan pips, se obtienen los datos del símbolo para calcular el precio.
- El deslizamiento predeterminado es de 10 puntos.

## ⚡ Qué ocurre internamente

Sugar obtiene el tick, calcula los niveles desde el precio BID cuando se indican pips, crea `OrderSendRequest` con SL/TP y lo envía mediante Service y Account al terminal.

**Archivos relacionados:** `src/pymt5/mt5_sugar.py` (método `sell_market_with_sltp`), `src/pymt5/mt5_service.py:929`, `package/MetaRpcMT5/helpers/mt5_account.py:1713`.

## Cuándo usarlo

Úsalo para abrir una posición SELL con niveles de protección incluidos. Para establecer SL/TP más adelante, abre con `sell_market()` y luego usa `modify_position_sltp()`.

## 🔗 Ejemplos

### Indicar distancias en pips

```python
ticket = await sugar.sell_market_with_sltp(
    volume=0.1,
    sl_pips=50,
    tp_pips=100,
    comment="1:2 risk/reward"
)
print(f"Posición SELL abierta: #{ticket}")
```

### Indicar precios absolutos

```python
ticket = await sugar.sell_market_with_sltp(
    volume=0.1,
    sl=1.0900,  # Por encima de la entrada SELL
    tp=1.0750   # Por debajo de la entrada SELL
)
```

### Calcular el volumen según el riesgo

```python
balance = await sugar.get_balance()
risk_amount = balance * 0.01
sl_pips = 50

# Estimación de Sugar; revisa el riesgo monetario real para el instrumento.
volume = await sugar.calculate_position_size("EURUSD", 1.0, sl_pips)

ticket = await sugar.sell_market_with_sltp(
    volume=volume,
    sl_pips=sl_pips,
    tp_pips=sl_pips * 2
)
```

## Errores frecuentes

- **Mezclar precios y pips para el mismo nivel:** usa una sola forma de especificar SL/TP.
- **Invertir la dirección:** para SELL, el SL suele quedar por encima de la entrada y el TP por debajo.
- **Colocar los niveles demasiado cerca:** el bróker puede rechazar stops que no respeten la distancia mínima del símbolo.
- **Suponer un valor monetario fijo por pip:** depende del símbolo, tamaño del contrato y divisa de la cuenta.

## Consejos

Define la distancia de riesgo y calcula el volumen con los datos reales del instrumento. Comprueba la respuesta del terminal, ya que puede rechazar los niveles solicitados.

## 📚 Véase también

- [buy_market_with_sltp](buy_market_with_sltp.md): abrir BUY a mercado con SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md): SELL LIMIT con SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md): abrir SELL sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP
