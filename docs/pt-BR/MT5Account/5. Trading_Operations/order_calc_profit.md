# Calcular o lucro/prejuízo potencial

> **Solicitação:** Calcular o lucro ou prejuízo potencial para uma operação de trade planejada.

**Informações da API:**

* **API Python:** `MT5Account.order_calc_profit(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.TradeFunctions`
* **Definição proto:** `OrderCalcProfit` (definido em `mt5-term-api-trade-functions.proto`)
* **Enums neste método:** 1 enum com 9 constantes (1 de entrada)

### RPC

* **Serviço:** `mt5_term_api.TradeFunctions`
* **Método:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Cliente de baixo nível (gerado):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Calcula o lucro/prejuízo potencial de um trade sem executá-lo.
* **Por que você precisa.** Planejar trades, calcular razões risco/retorno, dimensionar posições.
* **Moeda da conta.** Retorna o lucro/prejuízo na moeda da sua conta (USD, EUR, etc.).

---

## 🎯 Finalidade

Use-o para:

* Calcular o lucro/prejuízo antes de abrir um trade
* Determinar a razão risco/retorno
* Planejar estratégias de saída
* Comparar a lucratividade entre símbolos
* Calcular o valor do pip para diferentes tamanhos de lote
* Projeções de lucro/prejuízo de portfólio

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OrderCalcProfit - Como funciona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Calcula o lucro/prejuízo potencial para uma operação de trade planejada.

        Returns:
            OrderCalcProfitData: O lucro/prejuízo potencial na moeda da conta.
        """
```

**Mensagem de solicitação:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Solicitação de cálculo de lucro               |
| `deadline`           | `Optional[datetime]`           | Prazo (deadline) para a operação (opcional)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

**Campos de OrderCalcProfitRequest:**

| Campo         | Tipo                 | Descrição                            |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Tipo da ordem (enum)                 |
| `symbol`      | `string`             | Nome do símbolo (por exemplo, "EURUSD") |
| `volume`      | `double`             | Volume do trade em lots              |
| `open_price`  | `double`             | Preço de entrada                     |
| `close_price` | `double`             | Preço de saída                       |

---

## ⬆️ Saída

Retorna o objeto `OrderCalcProfitData`.

**Campos de OrderCalcProfitData:**

| Campo    | Tipo     | Descrição                                     |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Lucro/prejuízo na moeda da conta (negativo = prejuízo) |

---

## 🧱 Enums relacionados (do proto)

### `ENUM_ORDER_TYPE_TF`

Usado em `OrderCalcProfitRequest` para especificar o tipo da ordem.

| Constant Name            | Value | Descrição                            |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Ordem buy a mercado                  |
| `ORDER_TYPE_TF_SELL`        | 1     | Ordem sell a mercado                 |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Ordem pendente buy limit             |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Ordem pendente sell limit            |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Ordem pendente buy stop              |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Ordem pendente sell stop             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Ordem pendente buy stop limit        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordem pendente sell stop limit       |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Fechamento por posição oposta        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Acessar os valores do enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Código de retorno:** Verifique `returned_code == 0` para sucesso (os métodos de validação usam 0, não 10009).
* **Positivo/Negativo:** Lucro positivo = ganho, lucro negativo = prejuízo.
* **Moeda da conta:** O resultado é sempre na moeda da conta (USD, EUR, etc.).
* **Spread não incluído:** Isto calcula o lucro teórico - o lucro real pode diferir devido ao spread e às comissões.
* **Use para planejar:** Ótimo para calcular risco/retorno antes de entrar em trades.
* **Valor do pip:** Use para calcular quanto vale 1 pip para o seu tamanho de lote.

---

## 🔗 Exemplos de uso

### 1) Calcular o lucro de um trade BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Calcular o lucro para BUY de 0.10 lots de EURUSD
        # Entrada: 1.10000, Saída: 1.10100 (10 pips de lucro)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[CÁLCULO DE LUCRO]")
        print(f"  Entrada: 1.10000")
        print(f"  Saída: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Lucro: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Calcular o prejuízo de um trade SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Calcular o prejuízo para SELL de 0.01 lots de EURUSD
        # Entrada: 1.10000, Saída: 1.10050 (5 pips de prejuízo)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # O preço foi contra nós
        )

        result = await account.order_calc_profit(request)

        print(f"[CÁLCULO DE PREJUÍZO]")
        print(f"  Entrada: 1.10000")
        print(f"  Saída: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Prejuízo: ${result.profit:.2f}")  # Será negativo

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Calcular a razão risco/retorno

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL de 5 pips
        take_profit = 1.10100  # TP de 10 pips

        # Calcular a perda potencial (ao atingir o SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calcular o lucro potencial (ao atingir o TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[AVISO] O risco calculado é 0; não é possível computar a razão R:R.")
            return

        rr_ratio = reward / risk

        print(f"[ANÁLISE DE RISCO/RETORNO]")
        print(f"  Entrada: {entry}")
        print(f"  SL: {stop_loss} (Risco: ${risk:.2f})")
        print(f"  TP: {take_profit} (Retorno: ${reward:.2f})")
        print(f"  Razão R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Calcular o valor do pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Calcular o valor de 1 pip para 0.10 lots de EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Movimento de 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[CÁLCULO DO VALOR DO PIP]")
        print(f"  Símbolo: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Comparar a lucratividade entre símbolos

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[COMPARAÇÃO DE LUCRATIVIDADE]")
        print("Mesmo movimento em pips (10 pips), mesmo tamanho de lote (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Dimensionamento de posição com base no risco

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        max_risk = 100.00  # Risco máximo de $100
        entry = 1.10000
        stop_loss = 1.09950  # SL de 5 pips

        # Testar diferentes tamanhos de lote para encontrar o tamanho adequado
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volume: {volume} lots -> Risco: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[AVISO] Até o volume mínimo excede o risco máximo de ${max_risk}")
        else:
            print(f"\n[RECOMENDAÇÃO] Use {recommended_size} lots para um risco máximo de ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Veja também

* [OrderCalcMargin](./order_calc_margin.md) - Calcular a margem necessária
* [OrderCheck](./order_check.md) - Validar a ordem antes de enviar
* [OrderSend](./order_send.md) - Enviar ordens a mercado ou pendentes
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obter preços atuais
