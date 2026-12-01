# TecnoMath Math Engine (Rust + WebAssembly)

Motor matemático aislado para validar respuestas numéricas. No sustituye el frontend JavaScript ni modifica Supabase, autenticación, progreso, juegos o almacenamiento.

## Funciones iniciales

- `parse_answer(input)`: interpreta enteros, decimales con punto o coma y entradas sencillas como `x = 2,5`.
- `answer_matches(input, expected, tolerance)`: valida una respuesta con tolerancia configurable.
- `check_answer(input, expected)`: validación con tolerancia predeterminada de `0.00001`.

Las entradas inválidas, vacías, infinitas o NaN se rechazan de forma segura.

## Requisitos

- Rust estable mediante rustup.
- Objetivo WebAssembly: `wasm32-unknown-unknown`.
- wasm-pack.

Instalación inicial:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
```

## Pruebas nativas

Desde esta carpeta:

```bash
cargo test
cargo fmt --check
cargo clippy --all-targets -- -D warnings
```

## Compilar para el navegador

Desde la raíz del repositorio:

```bash
wasm-pack build rust/math-engine --target web --release --out-dir ../../games/mathverse/rust-pkg
```

La carpeta generada `games/mathverse/rust-pkg/` es un artefacto de compilación y no se versiona en esta primera fase. El navegador necesita los archivos generados para cargar WebAssembly; no necesita que el visitante tenga Rust instalado.

## Integración prevista

La integración se hará desde un adaptador JavaScript opcional y asíncrono. El motor JavaScript actual seguirá siendo el fallback. Solo se activará Rust cuando el módulo WASM cargue correctamente y supere las pruebas de equivalencia; si falla la descarga o inicialización, el juego seguirá funcionando con el motor JavaScript actual.

No se cambia todavía `games/mathverse/math-engine.js` ni ningún archivo de producción. Primero se valida el crate en esta rama y después se incorpora el adaptador con pruebas de regresión del juego y de guardado de progreso.
