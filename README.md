# Portafolio Scrollytelling — Juan David

Portafolio web estático de una sola página con animaciones dirigidas por scroll (scrollytelling), construido con **HTML, CSS y JavaScript vanilla**, sin frameworks ni dependencias externas.

## Estructura

```
index.html    Marcado de las secciones (Home, About, Projects, Footer)
styles.css    Estilos, mobile-first, con variables de tema
script.js     Render dinámico + lógica de scroll/animaciones
```

## Cómo verlo localmente

Abre `index.html` directamente en el navegador, o sirve la carpeta con cualquier servidor estático, por ejemplo:

```
npx serve .
```

## Cómo añadir un nuevo proyecto

Todos los proyectos se renderizan dinámicamente desde un array en `script.js`. No hace falta tocar el HTML.

1. Abre `script.js`.
2. Busca el array `projects` cerca del inicio del archivo.
3. Añade un nuevo objeto con esta forma:

```js
{
  title: 'Nombre del proyecto',
  year: '2026',
  desc: 'Descripción corta de qué hace el proyecto y con qué se construyó.',
  tags: ['Tag1', 'Tag2', 'Tag3'],
}
```

4. Guarda y recarga la página. La tarjeta nueva aparecerá automáticamente al final de la lista, con su propia animación de entrada al hacer scroll (efecto "uno a uno").

No es necesario editar `index.html` ni `styles.css` para añadir, quitar o reordenar proyectos — el orden en la lista de proyectos en pantalla sigue el orden del array.

## Notas de implementación

- **Barra de progreso** (arriba, fija): se actualiza en cada frame según el `% de scroll` total del documento.
- **Numeración de fondo** ("01 / 02 / 03"): cambia según qué sección ocupa la mayor parte del viewport, detectado con `IntersectionObserver`.
- **Parallax / reveal progresivo**: combina `IntersectionObserver` (para apariciones simples) con un listener de `scroll` throttleado vía `requestAnimationFrame` (para animaciones proporcionales al scroll, como el parallax del hero y el reveal de texto palabra por palabra en About).
- **Mobile**: el parallax pesado se desactiva automáticamente por debajo de 768px de ancho (y también si el usuario tiene activado "reducir movimiento") para mantener el scroll fluido.
