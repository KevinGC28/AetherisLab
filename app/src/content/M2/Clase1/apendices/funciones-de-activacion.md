# Apéndice C: Funciones de Activación al Detalle

> **Volver a:** [Sesión 1A · Funciones de Activación](../sesion-1a-teoria.md) · [Tarea de Profundización](../tarea.md) · [Referencias](../referencias.md)

En muchos cursos introductorios se dice simplemente que las activaciones *"sirven para el gradiente"*. Aquí vamos a separar con total precisión sus **dos roles distintos** y analizar en detalle las funciones más importantes del Deep Learning.

---

## 1. Rol 1: Capa de salida — El Enlace Canónico (GLMs)

Como vimos en el [Apéndice B](funcion-de-perdida.md), la función de pérdida nace de asumir una distribución probabilística para la variable objetivo $\textcolor{Orchid}{y}$. En los **Modelos Lineales Generalizados (GLMs)** (ver [Stanford CS229](../referencias.md)), la activación de la última capa es la **inversa de la función de enlace canónico** de esa distribución:

| Problema | Distribución de $\textcolor{Orchid}{y}$ | Activación de salida | Pérdida natural (NLL) |
| :--- | :--- | :--- | :--- |
| Regresión continua | Gaussiana $\mathcal{N}(\mu, \sigma^2)$ | **Identidad (Lineal)** | MSE |
| Clasificación binaria | Bernoulli$(p)$ | **Sigmoide** $\sigma(z)$ | Binary Cross-Entropy |
| Clasificación multiclase | Categórica$(\mathbf{p})$ | **Softmax** | Cross-Entropy |

### La cancelación mágica en la capa de salida

Cuando combinamos la activación canónica con su pérdida natural, la derivada de la activación **se cancela exactamente** en la regla de la cadena y el gradiente respecto al *logit* $\textcolor{CornflowerBlue}{z}$ queda limpio:

<div class="math-card" markdown="1">
  <div class="math-card-title">Gradiente canónico en la salida</div>

$$
\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial z}} = \textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y}
$$

</div>

??? note "Ver demostración en 3 líneas (Sigmoide + Binary Cross-Entropy)"
    Con $\textcolor{Orchid}{\mathcal{L}} = -\left[\textcolor{Orchid}{y}\ln\textcolor{CornflowerBlue}{\hat{y}} + (1-\textcolor{Orchid}{y})\ln(1-\textcolor{CornflowerBlue}{\hat{y}})\right]$ y $\textcolor{CornflowerBlue}{\hat{y}} = \sigma(\textcolor{CornflowerBlue}{z})$, usamos $\sigma'(\textcolor{CornflowerBlue}{z}) = \textcolor{CornflowerBlue}{\hat{y}}(1 - \textcolor{CornflowerBlue}{\hat{y}})$:

    $$
    \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial z}}
    = \left(-\frac{\textcolor{Orchid}{y}}{\textcolor{CornflowerBlue}{\hat{y}}} + \frac{1-\textcolor{Orchid}{y}}{1-\textcolor{CornflowerBlue}{\hat{y}}}\right) \cdot \textcolor{CornflowerBlue}{\hat{y}}(1-\textcolor{CornflowerBlue}{\hat{y}})
    = -\textcolor{Orchid}{y}(1-\textcolor{CornflowerBlue}{\hat{y}}) + (1-\textcolor{Orchid}{y})\textcolor{CornflowerBlue}{\hat{y}}
    = \textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y}.
    $$

---

## 2. Rol 2: Capas ocultas — Geometría y No Linealidad

Si quitáramos las activaciones no lineales en las capas ocultas, sufriríamos un **colapso lineal**:

$$
\textcolor{SeaGreen}{W_2}\!\left(\textcolor{SeaGreen}{W_1}\textcolor{CornflowerBlue}{x}\right) = \left(\textcolor{SeaGreen}{W_2}\textcolor{SeaGreen}{W_1}\right)\textcolor{CornflowerBlue}{x} = \textcolor{SeaGreen}{W_{\text{total}}}\textcolor{CornflowerBlue}{x}
$$

Cien capas lineales colapsan en una sola matriz: volveríamos al perceptrón de 1969 incapaz de resolver XOR. Las activaciones ocultas son las que **doblan, recortan y deforman el espacio** para desenredar los datos.

---

## 3. Radiografía de las funciones de activación clave

<div class="figure-card" markdown="1">
  <img src="../../assets/activaciones_derivadas.svg" alt="Comparación de Sigmoide, Tanh y ReLU junto con sus derivadas" />
  <div class="figure-caption" markdown="span">
    <strong>Figura C1:</strong> Izquierda: las funciones $\sigma(z)$, $\tanh(z)$ y $\operatorname{ReLU}(z)$. Derecha: sus derivadas. Miremos la línea roja punteada: $\sigma'(z)$ jamás supera $0.25$.
  </div>
</div>

### A. Sigmoide

$$\sigma(z) = \frac{1}{1 + e^{-z}}$$
- **Rango:** $(0, 1)$. Interpretable como probabilidad en la capa de salida.
- **Conexión con Ecuaciones Diferenciales:** Es la solución exacta de la **Ecuación Diferencial Logística** (ver [Paul's Online Math Notes](../referencias.md)):

$$
\frac{dy}{dt} = y(1 - y) \quad \Longleftrightarrow \quad \sigma'(z) = \sigma(z)\bigl(1 - \sigma(z)\bigr)
$$

- **Debilidad en redes profundas:** Su derivada máxima es $\sigma'(0) = 0.25$, y cuando $|z|$ es grande se satura a $0$. Multiplicar factores $\le 0.25$ a través de varias capas apaga el gradiente (*Vanishing Gradient*).

### B. Tangente Hiperbólica (Tanh)

$$\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}}$$
- **Rango:** $(-1, 1)$ y derivada $\tanh'(z) = 1 - \tanh^2(z) \in (0, 1]$.
- **Ventaja sobre Sigmoide:** Está **centrada en cero** (salidas positivas y negativas balanceadas) y su derivada máxima llega a $1.0$ en $z=0$.
- **Debilidad:** Sigue saturándose a derivada $0$ en los extremos ($|z|$ grande).

### C. ReLU (Rectified Linear Unit)

$$\operatorname{ReLU}(z) = \max(0, z)$$
- **Rango:** $[0, +\infty)$ y derivada $1$ si $z > 0$, $0$ si $z < 0$.
- **Por qué salvó al Deep Learning:** No se satura en la región positiva. Multiplicar por $1$ a través de decenas de capas mantiene vivo el gradiente sin atenuación exponencial.
- **Debilidad (*Dying ReLU*):** Si una actualización brusca empuja una neurona a producir siempre $z < 0$, su gradiente se vuelve $0$ permanentemente y deja de aprender.

### D. Variantes modernas (Leaky ReLU, GELU y Softmax)
- **Leaky ReLU:** $\max(0.01 z, z)$ deja una pequeña pendiente en la parte negativa para evitar neuronas muertas.
- **GELU (*Gaussian Error Linear Unit*):** Versión suave de ReLU muy usada en *Transformers* modernos (la retomaremos en el Módulo 2).
- **Softmax:** Generaliza la sigmoide a $K$ clases en la capa de salida, convirtiendo un vector de *logits* en una distribución de probabilidad que suma $1$:

$$
\operatorname{Softmax}(\textcolor{CornflowerBlue}{z})_k = \frac{e^{\textcolor{CornflowerBlue}{z_k}}}{\sum_{j=1}^{K} e^{\textcolor{CornflowerBlue}{z_j}}}
$$
