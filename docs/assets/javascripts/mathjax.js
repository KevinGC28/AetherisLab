window.MathJax = {
  loader: {
    load: ['[tex]/color', '[tex]/ams', '[tex]/boldsymbol']
  },
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true,
    packages: { '[+]': ['color', 'ams', 'boldsymbol'] },
    macros: {
      // Paleta pedagógica consistente en toda la documentación:
      // Azul: flujo forward | Verde: parámetros entrenables | Rojo/Rosa: gradientes backward | Morado: énfasis Aetheris
      fwd: ["{\\color{#0ea5e9}#1}", 1],
      prm: ["{\\color{#10b981}#1}", 1],
      bwd: ["{\\color{#f43f5e}#1}", 1],
      acc: ["{\\color{#a855f7}#1}", 1],
      loss: "\\mathcal{L}",
      ReLU: "\\operatorname{ReLU}"
    }
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  }
};

document$.subscribe(() => {
  if (typeof MathJax !== "undefined" && MathJax.typesetPromise) {
    MathJax.startup.output.clearCache();
    MathJax.typesetClear();
    MathJax.texReset();
    MathJax.typesetPromise();
  }
});
