# Obter lucro flutuante (`get_floating_profit`)

> **Método Sugar:** Retorna o P/L total não realizado de todas as posições abertas.

**Informações da API:**

* **Método:** `sugar.get_floating_profit()`
* **Retorna:** Lucro/prejuízo flutuante como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `profit` | `float` | Lucro flutuante total (positivo) ou prejuízo (negativo) |

---

## 🏛️ Fundamentos

* **O que é:** Soma do lucro/prejuízo não realizado de todas as posições abertas.
* **Por que você precisa:** Acompanhar o desempenho em tempo real sem fechar posições.
* **Fórmula:** P/L flutuante = Patrimônio líquido - Saldo

---

## ⚡ Nos bastidores

```
MT5Sugar.get_floating_profit()
    ↓ chama
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ chama
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Chama o service com a constante ACCOUNT_PROFIT
2. **Camada Service:** Solicita a propriedade de lucro da conta
3. **Camada Account:** Chamada gRPC ao terminal
4. **Resultado:** Soma do P/L de todas as posições abertas, atualizada a cada tick

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quando usar

**Acompanhamento de desempenho** - Monitorar lucros sem fechar posições

**Gestão de risco** - Verificar se os prejuízos excedem os limites

**Decisões de take profit** - Decidir quando fechar posições lucrativas

**Monitoramento de stop loss** - Acompanhar se os prejuízos são aceitáveis

**Exibição em painel** - Mostrar o P/L da conta em tempo real

---

## 🔗 Exemplos de uso

### 1) Verificação básica do P/L flutuante

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Lucro: +${profit:.2f}")
else:
    print(f"Prejuízo: ${profit:.2f}")

# Saída: Lucro: +$125.50
```

---

### 2) Acompanhar o desempenho vs saldo

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verifique: o patrimônio líquido deve ser igual ao saldo + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Saldo inicial:    ${balance:.2f}")
print(f"P/L flutuante:    ${floating_pl:+.2f}")
print(f"Patrimônio líq. atual: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Retorno:          {profit_percent:+.2f}%")
```

---

### 3) Gestão de risco - fechar se o limite de prejuízo for excedido

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:         ${balance:.2f}")
print(f"P/L flutuante: ${floating_pl:+.2f}")
print(f"Perda máxima:  -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Limite de prejuízo excedido - fechando todas as posições")
    await sugar.close_all_positions()
```

---

## Métodos relacionados

**Métodos de acompanhamento de P/L:**

* `get_balance()` - Capital inicial + operações fechadas
* `get_equity()` - Saldo + P/L flutuante
* `get_total_profit()` - Alias de get_floating_profit()
* `get_profit_by_symbol()` - P/L de um símbolo específico
* `get_profit()` - Lucro histórico de um período

**Relações de P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Estes são equivalentes:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Armadilhas comuns

### 1) Confundir lucro flutuante com lucro realizado

```python
# ERRADO - o lucro flutuante NÃO é realizado
floating_pl = await sugar.get_floating_profit()
print(f"Ganhei ${floating_pl:.2f}")  # Ainda não!

# CORRETO - somente quando as posições são fechadas
balance_before = await sugar.get_balance()
# ... fechar posições ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Lucro realizado: ${realized_profit:.2f}")
```

### 2) Não tratar valores negativos

```python
# ERRADO - assumir que o lucro é sempre positivo
profit = await sugar.get_floating_profit()
print(f"Lucro: ${profit:.2f}")  # Confuso se for negativo!

# CORRETO - mostre o sinal explicitamente
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Lucro: +${profit:.2f}")
else:
    print(f"Prejuízo: ${profit:.2f}")
```

---

## Dicas profissionais

1. **Atualiza em tempo real** - O P/L flutuante muda a cada tick de preço

2. **Não é realizado até fechar** - O lucro flutuante pode desaparecer antes do fechamento

3. **Use para monitoramento** - Acompanhe, mas não dependa dele para decisões

4. **Fórmula do patrimônio líquido** - Patrimônio líquido = Saldo + P/L flutuante (sempre)

5. **Acompanhamento por símbolo** - Use `get_profit_by_symbol()` para símbolos individuais

---

## 📚 Veja também

- [get_equity](get_equity.md) - Obtém o patrimônio líquido (saldo + P/L flutuante)
- [get_balance](get_balance.md) - Obtém o saldo atual da conta
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Obtém o lucro de um símbolo específico
