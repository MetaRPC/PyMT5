## account_info_string — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como recuperar uma **propriedade de string de uma conta de trading** usando o método assíncrono de baixo nível `account_info_string()`.

O método é usado para solicitar valores que são representados como strings no MetaTrader: nome do servidor, nome da conta, moeda do depósito e outros parâmetros de texto.

O método executa **uma solicitação** e retorna **um valor de string (`str`)**.

---

## Assinatura do método

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `property_id` especifica **qual propriedade de string** solicitar
* `deadline` e `cancellation_event` controlam o tempo de execução
* O resultado é retornado como uma string comum do Python (`str`)

---

## 🧩 Exemplo de código — Verificando a conexão com o servidor

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Conectado a {server}, esperado {expected_server}")
        return False

    print(f"[OK] Confirmado: Conectado a {server}")
    return True
```

Neste exemplo, `account_info_string()` é usado para recuperar o nome do servidor e, em seguida, verificar se a conta está conectada ao ambiente de trading esperado.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Solicitando uma propriedade de string

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Nesta etapa, uma única propriedade de string da conta é solicitada.

* `ACCOUNT_SERVER` especifica **qual valor recuperar**
* O método aguarda assincronamente a resposta
* O resultado é uma string comum do Python

O que NÃO acontece aqui:

* Nenhuma validação do conteúdo da string
* Nenhuma normalização de maiúsculas/minúsculas
* Nenhuma interpretação de valor

O método apenas retorna o valor de texto recebido do terminal.

---

### 2️⃣ Trabalhando com a string recuperada

```python
if server.lower() != expected_server.lower():
```

Depois de receber o valor, começa a lógica da aplicação do usuário.

Neste exemplo:

* `server` — o nome real do servidor recebido do terminal
* `expected_server` — o nome do servidor esperado pelo usuário ou pela estratégia

Ambos os valores são convertidos para minúsculas para que a comparação não diferencie maiúsculas de minúsculas.

---

### 3️⃣ Reagindo ao resultado da verificação

```python
print(f"[WARNING] Conectado a {server}, esperado {expected_server}")
return False
```

Se o servidor não corresponder:

* Um aviso é impresso
* A função retorna `False`

Essa é uma decisão deliberada no código da aplicação. O próprio método `account_info_string()`:

* Não sabe qual servidor é considerado correto
* Não toma decisões sobre a validade da conexão

---

```python
print(f"[OK] Confirmado: Conectado a {server}")
return True
```

Se o servidor corresponder:

* Uma confirmação é impressa
* A função retorna `True`

---

## Resumo

Neste exemplo, `account_info_string()` é usado como uma fonte simples de parâmetros de string da conta.

O método retorna um valor de string, enquanto toda a lógica de verificação e reação ao resultado fica completamente dentro do código chamador.
