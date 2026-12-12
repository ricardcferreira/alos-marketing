---
title: "A diferença entre fazer o trabalho e conseguir prová-lo"
description: "Um caso prático no Diretório: encontre um grupo de doentes, audite os registos e compare a evolução do IMC ao longo de três meses, sem folhas de Excel."
date: "2026-08-07"
author: "ricardo-ferreira"
category: "Diretório"
image: "/blog/alosbooks/diretorio-provar-o-valor/diretorio_de_dados.webp"
heroImage: "/blog/alosbooks/diretorio-provar-o-valor/diretorio_de_dados.webp"
pcnStages: [Avaliação, Monitorização]
next: "estudo-tempo-de-cuidar"
draft: false
---

Na Alos Health, o que regista em cada etapa do Processo de Cuidado Nutricional alimenta automaticamente o Diretório. 

Neste guia acompanhamos um caso prático que pode repetir com os doentes de teste da sua conta piloto.

## Diretório de dados

O Dr. Ribeiro acompanha adultos em consulta de nutrição. No fim do trimestre, a direção pede-lhe duas respostas:

**1.** Quantos adultos com obesidade acompanha e se todos têm o rastreio nutricional registado.

**2.** Como evoluiu o IMC destes doentes, em comparação com os restantes adultos.

Abra o **Diretório** no menu lateral. O separador **Descoberta** mostra todos os doentes do grupo selecionado, neste caso os *Doentes de Teste*.

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/01_descoberta.webp" alt="Separador Descoberta do Diretório com a lista dos doentes de teste" />
  <figcaption>O Diretório reúne todos os doentes do grupo selecionado.</figcaption>
</figure>

## Crie uma regra

Cada regra combina uma variável, uma condição e um valor, por exemplo: *Idade · Maior que · 18*. As variáveis estão organizadas pelas etapas do Processo de Cuidado Nutricional.

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/02_regras.webp" alt="Painel de regras do Diretório com as categorias organizadas pelas etapas do PCN" />
  <figcaption>As categorias das regras seguem as etapas do Processo de Cuidado Nutricional.</figcaption>
</figure>

Para o caso do Dr. Ribeiro, criamos três regras:

- **Perfil do Doente:** idade superior a 18 anos.
- **Avaliação do Estado Nutricional:** IMC superior a 30 kg/m².
- **Rastreio Nutricional:** MUST, sem valor definido.

## Leia os resultados

Em segundos, o Dr. Ribeiro tem a primeira resposta: **5 adultos com obesidade**, com uma idade média de 58,6 anos. A tabela mostra também o que falta: a Eva Torres não tem MUST registado.

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/03_resultado.webp" alt="Tabela filtrada com idade, MUST e IMC de cinco doentes e linha de resumo" />
  <figcaption>Cada regra acrescenta uma coluna.</figcaption>
</figure>

Se precisar dos dados noutro formato, como PDF ou CSV, o botão de transferência exporta a tabela.

## Guarde o grupo

Com o filtro definido, clique em **Criar braço dinâmico a partir do filtro** e dê-lhe um nome claro, como *Elevado Índice de Massa Corporal*. Um braço é uma pergunta que fica guardada: não precisa de voltar a construir as regras sempre que quiser analisar este grupo. E, por ser dinâmico, novos doentes que cumpram as regras entram automaticamente.

Para ter um termo de comparação, repita o processo com uma segunda regra de IMC, **inferior a 30 kg/m²**, e guarde o braço como *IMC inferior a 30*.

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/04_bracos.webp" alt="Separador Braços com o braço Elevado Índice de Massa Corporal e os seus cinco doentes" />
  <figcaption>Cada braço guarda um grupo de doentes pronto a comparar.</figcaption>
</figure>

No separador **Braços** encontra os grupos guardados, a dimensão de cada coorte e os doentes que a compõem.

## Compare diferentes braços

No separador **Estudos**, clique em **+ Novo** e preencha:

- **Nome do estudo:** Evolução do IMC: obesidade vs. restantes adultos
- **Braço A:** Elevado Índice de Massa Corporal
- **Braço B:** IMC inferior a 30
- **Período:** 6 meses desde o momento basal

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/05_estudo.webp" alt="Formulário de criação de estudo com dois braços e período de seis meses desde o momento basal" />
  <figcaption>Um estudo compara dois braços ao longo do mesmo período de seguimento.</figcaption>
</figure>

O **momento basal** é calculado para cada doente: é a primeira avaliação feita depois de o doente cumprir os critérios do grupo. Assim compara doentes em fases equivalentes do seguimento, mesmo que tenham começado em datas diferentes.

Escolha a variável que quer acompanhar, neste caso o IMC. Nos doentes de teste, o IMC mantém-se estável nos dois braços até ao mês 3.

<figure>
  <img src="/blog/alosbooks/diretorio-provar-o-valor/06_resultados.webp" alt="Gráfico da evolução do IMC nos dois braços com o painel de distribuição de dados ao mês 3" />
  <figcaption>Clique num ponto do gráfico para ver a distribuição dos dados nesse momento.</figcaption>
</figure>

Clique num ponto para abrir a distribuição desse momento: **média, mediana, mínimo, máximo** e o número de doentes. Cada doente aparece com um código anónimo, por isso pode partilhar o resultado sem expor nomes. Em Ver Fonte, abre o registo de origem de cada valor.

O estudo não se limita ao IMC. Com o botão **+**, acrescenta ao mesmo estudo outros resultados, como o peso, o MUST ou qualquer parâmetro registado na consulta, e compara os dois braços em cada um deles.

Na sua prática real, a mesma análise ganha peso à medida que o número de doentes acompanhados cresce.

## Explore na Alos

Abra o Diretório, aplique as mesmas regras aos *Doentes de Teste* e crie o seu primeiro estudo. Se tiver dúvidas, partilhe-as no grupo da comunidade.