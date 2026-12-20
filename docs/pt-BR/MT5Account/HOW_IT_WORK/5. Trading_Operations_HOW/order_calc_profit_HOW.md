## order_calc_profit — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_calc_profit()` para **calcular o lucro ou prejuízo potencial antes de executar um trade**.

Importante: neste exemplo **nenhuma operação de trading é realizada**. O método é usado exclusivamente para cálculo — como uma calculadora, não como uma ação.

A tarefa principal do exemplo:

> calcular a relação risco/retorno para avaliar a viabilidade do trade antes de abrir uma posição.

---

## Assinatura do método

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Pontos-chave:

* o método é assíncrono
* não abre trades
* não reserva fundos
* não altera o estado da conta
* retorna apenas o valor de lucro/prejuízo calculado

---

## 🧩 Exemplo de código — Cálculo de risco/retorno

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
        stop_loss = 1.09950  # SL de 50 pips
        take_profit = 1.10100  # TP de 100 pips

        # Calcular prejuízo potencial (ao atingir o SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calcular lucro potencial (ao atingir o TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[ANÁLISE RISCO/RETORNO]")
        print(f"  Entrada: {entry}")
        print(f"  SL: {stop_loss} (Risco: ${risk:.2f})")
        print(f"  TP: {take_profit} (Retorno: ${reward:.2f})")
        print(f"  Relação R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Conexão e configuração

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Nesta etapa:

* a instância de MT5Account é criada com as credenciais de conexão
* a conexão com o terminal MetaTrader 5 é estabelecida via gRPC
* o símbolo base do gráfico é especificado para inicialização

Este é o procedimento de conexão padrão exigido antes de qualquer operação.

---

### 2️⃣ Definindo os parâmetros do trade

```python
entry = 1.10000
stop_loss = 1.09950  # SL de 50 pips
take_profit = 1.10100  # TP de 100 pips
```

Aqui:

* o preço de entrada é definido (preço de abertura planejado)
* o nível de stop loss é definido 50 pips abaixo da entrada
* o nível de take profit é definido 100 pips acima da entrada

Estes são **valores hipotéticos** para fins de planejamento. Nenhum trade é aberto ainda.

---

### 3️⃣ Calculando o prejuízo potencial (risco)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Importante entender:

* o trade **não é aberto**
* calculamos o que aconteceria se o stop loss fosse atingido
* `open_price=entry` e `close_price=stop_loss` simulam o cenário de pior caso
* `abs()` é usado porque o prejuízo retorna um valor negativo

A solicitação descreve uma operação *planejada*, não uma operação real.

---

### 4️⃣ Calculando o lucro potencial (retorno)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Nesta etapa:

* o servidor calcula o lucro se o take profit for atingido
* os mesmos parâmetros do trade (símbolo, volume, tipo de ordem)
* apenas `close_price` difere — agora é o nível de take profit
* o resultado é um valor positivo representando o ganho potencial

Nenhum estado da conta é alterado no processo.

---

### 5️⃣ Calculando a relação risco/retorno

```python
rr_ratio = reward / risk
```

Aqui o código do usuário:

* divide o retorno potencial pelo risco potencial
* produz a relação risco/retorno
* exemplo: se reward=$100 e risk=$50, R:R = 2.0 (ou 1:2)

A API não participa desta etapa — é lógica de negócio pura.

---

### 6️⃣ Exibindo os resultados

```python
print(f"[ANÁLISE RISCO/RETORNO]")
print(f"  Entrada: {entry}")
print(f"  SL: {stop_loss} (Risco: ${risk:.2f})")
print(f"  TP: {take_profit} (Retorno: ${reward:.2f})")
print(f"  Relação R:R: 1:{rr_ratio:.2f}")
```

Exemplo de saída:

```
[ANÁLISE RISCO/RETORNO]
  Entrada: 1.1
  SL: 1.0995 (Risco: $50.00)
  TP: 1.101 (Retorno: $100.00)
  Relação R:R: 1:2.00
```

Isso mostra ao trader que, para cada $1 arriscado, ele poderia ganhar $2 — uma relação risco/retorno favorável de 1:2.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_calc_profit()`**:

* realiza o cálculo de lucro no lado do servidor
* leva em conta as propriedades do símbolo, o tamanho do lote e o movimento do preço
* não abre nada
* não afeta a conta

**Código do usuário**:

* define os níveis de entrada, stop loss e take profit
* faz dois cálculos (risco e retorno)
* interpreta o resultado
* toma decisões de trading com base na relação R:R

---

## Resumo

Este exemplo ilustra um padrão profissional de trading:

> **planejar o trade → calcular o risco → calcular o retorno → avaliar a relação → tomar a decisão**

O método `order_calc_profit()` é destinado exatamente à etapa de planejamento e deve ser usado **antes de abrir um trade**, não depois.

Ele permite tomar decisões informadas sem arriscar o estado da conta.

**Casos de uso típicos:**

* Calcular a relação risco/retorno antes de entrar em um trade
* Determinar se a configuração do trade atende às suas regras de trading (por exemplo, R:R mínimo de 1:2)
* Calcular o valor do pip para diferentes tamanhos de lote
* Comparar a lucratividade entre diferentes símbolos
* Planejar estratégias de saída com base no lucro/prejuízo esperado
