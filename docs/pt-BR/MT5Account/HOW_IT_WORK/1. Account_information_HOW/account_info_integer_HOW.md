## account_info_integer — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como recuperar **propriedades inteiras da conta** usando o método assíncrono de baixo nível `account_info_integer()`.

O método é usado para solicitar valores que são representados no MetaTrader como inteiros: se o trading é permitido, o tamanho da alavancagem, o login da conta, o modo de trade e outras flags ou parâmetros.

Diferente de `account_info_double()`, este método sempre retorna um **inteiro (`int`)**.

---

## Assinatura do método

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Pontos-chave:**

* O método é assíncrono e chamado com `await`.
* `property_id` especifica **qual propriedade inteira** da conta solicitar.
* `deadline` e `cancellation_event` controlam o tempo de execução da chamada.
* O resultado é retornado como um `int` comum do Python.

---

## 🧩 Exemplo de código — Pré-validação da conta antes de operar

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Verifica: o trading é permitido na conta
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] O trading está desabilitado nesta conta")
        return False

    # Verifica: a alavancagem está configurada corretamente
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Configuração de alavancagem inválida")
        return False

    print(f"[OK] Conta pronta para operar (Alavancagem: 1:{leverage})")
    return True
```

Neste exemplo, `account_info_integer()` é usado como uma fonte de **flags e parâmetros** necessários para a validação básica da prontidão da conta para operar.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Verificando a permissão de trading

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Aqui é feita uma solicitação de uma única propriedade inteira da conta — uma flag que indica se o trading é permitido.

* o método executa uma chamada assíncrona
* o valor de retorno é um inteiro (`int`)

Na prática, esse valor é usado como uma flag booleana:

* `0` — trading desabilitado
* valor diferente de zero — trading permitido

O próprio método **não interpreta** esse valor — ele apenas retorna um número.

---

### 2️⃣ Usando o valor na lógica da aplicação

```python
if not trade_allowed:
    print("[ERROR] O trading está desabilitado nesta conta")
    return False
```

Nesta etapa, começa a lógica comum do usuário:

* o valor recebido de `account_info_integer()` é usado em uma condição
* quando o trading está desabilitado, a execução da função é encerrada

Essa decisão está completamente **fora da responsabilidade da API de baixo nível**.

---

### 3️⃣ Verificando a alavancagem

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Aqui é feita uma segunda chamada ao mesmo método, mas com um `property_id` diferente.

Importante:

* cada chamada solicita **exatamente uma propriedade**
* o método não armazena valores em cache
* cada valor é recuperado de forma independente

---

### 4️⃣ Aplicando a verificação

```python
if leverage < 1:
    print("[ERROR] Configuração de alavancagem inválida")
    return False
```

O valor recebido é usado diretamente:

* comparado com o limite esperado
* quando o valor é incorreto, a execução é interrompida

Como no caso anterior:

* o método não sabe qual alavancagem é considerada aceitável
* a interpretação do valor é responsabilidade do código chamador

---

## Resumo

Neste exemplo, `account_info_integer()` é usado como uma fonte simples de parâmetros inteiros da conta.

O método é chamado várias vezes com diferentes `property_id`, e toda a lógica de tomada de decisão é construída sobre os valores retornados.

Essa abordagem permite:

* separar a recuperação de dados da interpretação
* reutilizar a API de baixo nível em diferentes estratégias
* controlar explicitamente o comportamento da lógica de trading
