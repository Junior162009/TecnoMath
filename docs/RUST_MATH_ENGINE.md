# Integración gradual de Rust en TecnoMath

## Alcance de esta fase

Se añade un crate independiente en `rust/math-engine/` para el cálculo y la validación de respuestas matemáticas. Se conserva intacto el código actual del sitio.

## Hallazgos del repositorio

- El repositorio tiene como rama principal `main`; el trabajo se realiza en `feature/rust-math-engine`.
- `games/mathverse/index.html` carga `mathverse-data.js`, `math-engine.js`, `mathverse.js` y módulos complementarios como scripts clásicos.
- `games/mathverse/math-engine.js` expone actualmente `window.MathverseMathEngine` con normalización numérica, comprobación de respuestas, pistas y selección de dificultad.
- `games/mathverse/mathverse.js` usa ese motor para validar respuestas y conserva estado del juego mediante `localStorage` y `TecnoMathProgress`.
- `games/matemia-web/matemia.js` es otro juego independiente con su propio generador y validación de preguntas.
- El progreso global está centralizado en `js/tecnomath-progress.js`, que sincroniza con Supabase y mantiene caché local.

## Decisión técnica

Rust se incorpora primero como motor de cálculo aislado compilado a WebAssembly. JavaScript conserva DOM, canvas, controles, animaciones, autenticación, guardado y sincronización. No se debe mover la lógica de progreso ni credenciales a Rust.

## Fases siguientes

1. Ejecutar `cargo test`, `cargo fmt --check` y `cargo clippy` en CI.
2. Compilar WASM y crear un adaptador JavaScript opcional que inicialice el módulo una sola vez.
3. Conectar el adaptador únicamente a la validación numérica de Mathverse, manteniendo `window.MathverseMathEngine` como fallback.
4. Comparar respuestas JS/WASM para coma decimal, punto decimal, espacios, `x = n`, entradas vacías, valores inválidos y tolerancias.
5. Verificar en navegador que los cinco retos de la Ciudad de las Variables, las pistas, los intentos, el guardado local y la sincronización de progreso siguen funcionando.
6. Considerar Matemía u otros juegos solo después de superar la regresión de Mathverse.

## Criterio de aceptación

- Ningún cambio en `main` ni despliegue automático.
- Si WASM no carga, Mathverse sigue usando su motor JavaScript.
- No se altera el esquema de Supabase ni las claves de guardado.
- Las pruebas de Rust y las pruebas de navegador pasan antes de abrir un PR listo para integrar.

## Estado de validación

El código fuente y las pruebas unitarias iniciales se han preparado en esta rama. La compilación Rust/WASM y las pruebas en navegador quedan pendientes de ejecutarse en un entorno con Rust, wasm-pack y navegador disponibles.
