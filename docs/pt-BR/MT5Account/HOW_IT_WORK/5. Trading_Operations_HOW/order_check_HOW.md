## order_check — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_check()` para **verificar se uma solicitação de trade é executável** antes de realmente enviá-la ao servidor.

O método é usado na etapa de *validação pré-trade* e responde a uma pergunta fundamental:

> "O servidor aceitaria esse trade agora, nas condições atuais?"

Importante: `order_check()` **não abre um trade** e **não altera o estado da conta**. Ele é usado exclusivamente para verificação.

---

## Assinatura do método

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Pontos-chave:

* o método é assíncrono
* aceita uma solicitação de trade quase completa
* realiza a validação no lado do servidor
* não cria uma ordem e não reserva fundos

---

## 🧩 Exemplo de código — Verificando múltiplos volumes

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Verificando volumes para EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margem: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Livre: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Iterando pelos volumes possíveis

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Aqui o código do usuário:

* define os tamanhos de posição possíveis
* não sabe de antemão quais são aceitáveis
* usa `order_check()` como ferramenta de verificação

---

### 2️⃣ Formando a solicitação de trade

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Importante:

* a estrutura da solicitação corresponde a uma ordem real
* todos os parâmetros de importância crítica são definidos
* este é um trade *planejado*, não um trade efetivo

---

### 3️⃣ Validação da ordem no lado do servidor

```python
result = await account.order_check(request)
```

Nesta etapa o servidor verifica:

* a correção dos parâmetros
* a suficiência de fundos
* as restrições de trading do broker
* as condições atuais do mercado
* a possibilidade de execução (filling, deviation)

Nenhuma alteração no estado da conta ocorre.

---

### 4️⃣ Analisando o resultado da validação

```python
result.mql_trade_check_result.returned_code
```

Interpretação:

* `0` — a ordem pode ser executada
* valor diferente de zero — a ordem será rejeitada

Adicionalmente são retornados:

* a margem calculada
* a margem livre após o trade
* um comentário em texto explicando o motivo da rejeição

---

### 5️⃣ Identificando a faixa de volume aceitável

Ao iterar pelos volumes, o código do usuário:

* encontra o volume máximo aceitável
* vê onde começa a rejeição
* obtém o motivo exato da limitação

Esta é a etapa final antes do trading efetivo.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_check()`**:

* valida a solicitação de trade no servidor
* retorna o resultado técnico da validação
* não toma decisões de trading

**Código do usuário**:

* forma os parâmetros do trade
* itera pelos volumes
* interpreta o resultado
* decide se envia a ordem

---

## Resumo

Este exemplo ilustra a última etapa segura antes do trading:

> **verificar a executabilidade → analisar o resultado → tomar a decisão**

O método `order_check()` foi projetado para uma validação pré-trade rigorosa e deve ser usado **antes de `order_send()`**, especialmente ao selecionar o volume dinamicamente e no trading automatizado.
