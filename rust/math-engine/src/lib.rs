use wasm_bindgen::prelude::*;

/// Convierte una respuesta numérica a f64.
/// Acepta coma decimal, punto decimal y expresiones sencillas como "x = 2,5".
/// Devuelve NaN si la entrada está vacía, no es numérica o no es finita.
fn parse_numeric_answer(input: &str) -> f64 {
    let normalized = input.trim().replace(',', ".");
    let candidate = normalized
        .strip_prefix("x=")
        .or_else(|| normalized.strip_prefix("x ="))
        .unwrap_or(&normalized)
        .trim();

    if candidate.is_empty() {
        return f64::NAN;
    }

    match candidate.parse::<f64>() {
        Ok(value) if value.is_finite() => value,
        _ => f64::NAN,
    }
}

/// API pública para JavaScript/WebAssembly.
#[wasm_bindgen]
pub fn parse_answer(input: &str) -> f64 {
    parse_numeric_answer(input)
}

/// Comprueba una respuesta con tolerancia absoluta.
/// Si el valor esperado o la tolerancia no son válidos, devuelve false.
#[wasm_bindgen]
pub fn answer_matches(input: &str, expected: f64, tolerance: f64) -> bool {
    if !expected.is_finite() || !tolerance.is_finite() || tolerance < 0.0 {
        return false;
    }

    let actual = parse_numeric_answer(input);
    actual.is_finite() && (actual - expected).abs() <= tolerance
}

/// Versión sencilla con tolerancia predeterminada para ejercicios escolares.
#[wasm_bindgen]
pub fn check_answer(input: &str, expected: f64) -> bool {
    answer_matches(input, expected, 0.00001)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_integer_and_decimal_formats() {
        assert_eq!(parse_numeric_answer("42"), 42.0);
        assert_eq!(parse_numeric_answer("3.5"), 3.5);
        assert_eq!(parse_numeric_answer("3,5"), 3.5);
        assert_eq!(parse_numeric_answer("x = 2,5"), 2.5);
    }

    #[test]
    fn rejects_empty_invalid_and_non_finite_values() {
        assert!(parse_numeric_answer("").is_nan());
        assert!(parse_numeric_answer("hola").is_nan());
        assert!(parse_numeric_answer("NaN").is_nan());
        assert!(parse_numeric_answer("inf").is_nan());
    }

    #[test]
    fn checks_answers_with_tolerance() {
        assert!(check_answer("5", 5.0));
        assert!(check_answer("5,000001", 5.0));
        assert!(!check_answer("5.1", 5.0));
        assert!(!check_answer("incorrecto", 5.0));
    }

    #[test]
    fn rejects_invalid_expected_values_and_tolerances() {
        assert!(!answer_matches("5", f64::NAN, 0.00001));
        assert!(!answer_matches("5", 5.0, -1.0));
    }
}
