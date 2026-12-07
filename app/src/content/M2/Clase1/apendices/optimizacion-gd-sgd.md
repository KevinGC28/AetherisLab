# Apéndice A: Gradient Descent, SGD y Mini-Batch

> **Volver a:** [Sesión 1A · Paso 5: Actualización de Pesos](../sesion-1a-teoria.md) · [Referencias](../referencias.md)

Una vez que *Backpropagation* nos entrega el gradiente $\textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}}$, todavía debemos responder una pregunta práctica fundamental: **¿sobre cuántos datos calculamos ese gradiente antes de dar un paso?** De esa decisión nacen las tres variantes clásicas del Descenso de Gradiente.

---

## 1. La función de pérdida real del problema

Supongamos que tenemos un conjunto de entrenamiento con $N$ ejemplos (en problemas modernos, $N$ puede ser millones). La función de pérdida **verdadera** es el promedio del error sobre todo el dataset:

<div class="math-card" markdown="1">
  <div class="math-card-title">Objetivo global de optimización</div>

$$
\textcolor{Orchid}{\mathcal{L}_{\text{real}}}(\textcolor{SeaGreen}{\theta}) = \frac{1}{N} \sum_{i=1}^{N} \textcolor{Orchid}{\mathcal{L}_i}(\textcolor{SeaGreen}{\theta})
$$

</div>

Nuestro objetivo es encontrar el vector de parámetros $\textcolor{SeaGreen}{\theta^*}$ que minimice $\textcolor{Orchid}{\mathcal{L}_{\text{real}}}$. Miremos las tres formas de bajar esta montaña.

---

## 2. Batch Gradient Descent (GD clásico)

En **Batch GD**, calculamos el gradiente exacto recorriendo **los $N$ ejemplos completos** antes de actualizar los pesos una sola vez:

$$
\textcolor{SeaGreen}{\theta}^{(t+1)} = \textcolor{SeaGreen}{\theta}^{(t)} - \eta \left( \frac{1}{N} \sum_{i=1}^{N} \textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_i(\textcolor{SeaGreen}{\theta}^{(t)})} \right)
$$

- **Lo bueno:** Cada paso apunta en la dirección exacta de máximo descenso; la curva de pérdida baja de forma limpia y sin ruido.
- **El problema:** Si tenemos $N = 1\,000\,000$ de imágenes, hacemos un millón de *forwards* y un millón de *backwards* **solo para dar un paso**. Además, requiere muchísima memoria y puede quedarse atrapado fácilmente en puntos de silla (*saddle points*).

---

## 3. Stochastic Gradient Descent (SGD puro)

En el extremo opuesto, **SGD** toma **un solo ejemplo aleatorio** $i \in \{1, \dots, N\}$ en cada iteración y actualiza los pesos inmediatamente:

$$
\textcolor{SeaGreen}{\theta}^{(t+1)} = \textcolor{SeaGreen}{\theta}^{(t)} - \eta \, \textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_i(\textcolor{SeaGreen}{\theta}^{(t)})}
$$

**¿Por qué se llama "estocástico"?** Porque un solo dato **no nos da la función de pérdida real**, sino una **muestra aleatoria que la aproxima**. Sin embargo, matemáticamente es un **estimador insesgado**:

<div class="math-card" markdown="1">
  <div class="math-card-title">Propiedad de estimador insesgado</div>

$$
\mathbb{E}_{i}\!\left[\textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_i(\textcolor{SeaGreen}{\theta})}\right] = \frac{1}{N} \sum_{i=1}^{N} \textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_i(\textcolor{SeaGreen}{\theta})} = \textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_{\text{real}}(\textcolor{SeaGreen}{\theta})}
$$

</div>

- **Lo bueno:** Es rapidísimo por paso y el ruido natural de la muestra actúa como una vibración útil que ayuda a escapar de puntos de silla y mínimos locales estrechos.
- **El problema:** La trayectoria oscila con mucha varianza y desperdicia el paralelismo masivo de las GPUs (multiplicar un solo vector a la vez es subóptimo en hardware moderno).

---

## 4. Mini-Batch Gradient Descent (El estándar en Deep Learning)

Aquí juntamos lo mejor de ambos mundos. En cada paso tomamos un subconjunto aleatorio (*mini-batch*) $B$ de tamaño $|B| \ll N$ (típicamente $32, 64, 128$ o $256$ ejemplos):

<div class="math-card" markdown="1">
  <div class="math-card-title">Regla de actualización Mini-Batch SGD</div>

$$
\textcolor{WildStrawberry}{\widehat{g}_B} = \frac{1}{|B|} \sum_{i \in B} \textcolor{WildStrawberry}{\nabla_\theta \mathcal{L}_i(\textcolor{SeaGreen}{\theta}^{(t)})},
\qquad
\textcolor{SeaGreen}{\theta}^{(t+1)} = \textcolor{SeaGreen}{\theta}^{(t)} - \eta \, \textcolor{WildStrawberry}{\widehat{g}_B}
$$

</div>

| Variante | Tamaño de muestra | Costo por paso | Ruido / Varianza | Uso en GPU |
| :--- | :---: | :---: | :---: | :---: |
| **Batch GD** | Todo el dataset ($N$) | Muy alto | Cero (exacto) | Inviable en datasets grandes |
| **SGD puro** | $1$ ejemplo | Mínimo | Muy alto | Bajo (no paraleliza bien) |
| **Mini-Batch SGD** | $|B| \in [16, 512]$ | Bajo | Moderado (saludable) | **Óptimo (multiplicación matricial)** |

*(En la práctica diaria de Deep Learning, cuando decimos "SGD", casi siempre nos referimos a **Mini-Batch SGD**.)*

---

## 5. Probémoslo en el paisaje de pérdida

Movamos la tasa de aprendizaje $\eta$ y el nivel de ruido (inversamente proporcional al tamaño del *mini-batch*) para ver cómo baja **Batch GD** (azul) frente a **SGD** (rojo):

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO · Batch GD vs. SGD en el Paisaje de Pérdida</span>
    <span>Mueva η y el ruido estocástico para comparar</span>
  </div>
  <iframe class="interactive-frame" src="../../interactivos/sgd_paisaje.html" height="430" loading="lazy" title="Comparación visual entre Batch GD y SGD"></iframe>
</div>

!!! tip "Miremos dos comportamientos clave en el simulador"
    1. Si usted sube demasiado la tasa de aprendizaje $\eta$, ambos métodos empiezan a **rebotar de pared a pared** en el valle estrecho (divergencia).
    2. Si usted sube el ruido (simulando un *mini-batch* pequeño), SGD zigzaguea alrededor del mínimo, pero en promedio llega muy cerca de la estrella verde en pocos pasos.
