# Apéndice D: Explicación Visual del Teorema de Cybenko (1989)

> **Volver a:** [Sesión 1A · Arco Narrativo (1989)](../sesion-1a-teoria.md) · [Referencias (Cybenko 1989 y Michael Nielsen)](../referencias.md)

En 1989, **George Cybenko** demostró usando análisis funcional (Teorema de Hahn-Banach) que una red neuronal con **una sola capa oculta** y activación sigmoidal puede aproximar cualquier función continua sobre un dominio acotado con la precisión que usted desee.

Aquí vamos a ver la **construcción visual intuitiva** (inspirada en el [Capítulo 4 de Michael Nielsen](../referencias.md)) sin necesidad de análisis funcional avanzado.

---

## 1. Paso a paso: cómo fabricar una "torre" con dos sigmoides

Miremos una neurona sigmoidal simple $\sigma(\textcolor{SeaGreen}{w}\textcolor{CornflowerBlue}{x} + \textcolor{SeaGreen}{b})$:

1. **Si aumentamos mucho el peso $\textcolor{SeaGreen}{w}$** (por ejemplo $\textcolor{SeaGreen}{w} = 80$), la curva suave de la sigmoide se vuelve tan empinada que se comporta prácticamente como un **escalón** que salta de $0$ a $1$ justo en el punto $s = -\textcolor{SeaGreen}{b}/\textcolor{SeaGreen}{w}$.
2. **Ahora tomemos dos neuronas ocultas** con escalones en dos posiciones distintas $a$ y $b$ ($a < b$) y **restémoslas** en la capa de salida con una altura $h$:

<div class="math-card" markdown="1">
  <div class="math-card-title">Bloque elemental ("Torre" de Cybenko)</div>

$$
T_{[a,b]}(\textcolor{CornflowerBlue}{x}) = h \cdot \Big( \sigma\bigl(\textcolor{SeaGreen}{w}(\textcolor{CornflowerBlue}{x} - a)\bigr) - \sigma\bigl(\textcolor{SeaGreen}{w}(\textcolor{CornflowerBlue}{x} - b)\bigr) \Big)
$$

</div>

- Antes de $a$: ambas valen $\approx 0 \implies 0 - 0 = 0$.
- Entre $a$ y $b$: la primera vale $\approx 1$ y la segunda $\approx 0 \implies h(1 - 0) = h$.
- Después de $b$: ambas valen $\approx 1 \implies 1 - 1 = 0$.

¡Acabamos de construir una **torre rectangular** de altura $h$ exactamente sobre el intervalo $[a, b]$!

---

## 2. Sumemos muchas torres para reconstruir cualquier curva

Si usted divide el intervalo $[0, 1]$ en $K$ franjas y coloca una torre en cada franja con la altura de la función objetivo $f(x)$ (usando $2K$ neuronas ocultas), la suma de todas esas torres aproxima $f(x)$ con error tan pequeño como queramos al aumentar $K$.

Probémoslo moviendo el número de torres $K$ y la pendiente $\textcolor{SeaGreen}{w}$:

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO · Constructor de "Torres" de Cybenko (1989)</span>
    <span>Aumente K y la pendiente w para ver caer el error MSE</span>
  </div>
  <iframe class="interactive-frame" src="../../interactivos/cybenko_torres.html" height="420" loading="lazy" title="Constructor interactivo de torres de Cybenko"></iframe>
</div>

---

## 3. Tres lecciones críticas que todo investigador debe recordar

1. **1 capa oculta = 2 matrices de pesos:** Necesitamos $\textcolor{SeaGreen}{W_1}$ para posicionar los escalones (las neuronas ocultas) y $\textcolor{SeaGreen}{W_2}$ para restarlos y darles la altura $h$ correcta en la salida. Por eso esta red **sí necesita Backpropagation**.
2. **Existencia $\neq$ Facilidad de entrenamiento:** El teorema garantiza que los pesos *existen*, pero no garantiza que SGD los encuentre rápido ni que generalicen bien fuera de los datos de entrenamiento.
3. **¿Por qué Deep Learning usa redes profundas en lugar de una sola capa gigante?**
   Construir funciones complejas con una sola capa oculta puede exigir un número **exponencial** de torres/neuronas en dimensiones altas (ver [Montúfar et al., 2014](../referencias.md)). Apilar varias capas permite componer características jerárquicas y **doblar el espacio** sucesivamente (como doblar una hoja de papel varias veces antes de hacer un solo corte) logrando el mismo poder expresivo con exponencialmente menos parámetros.
