"""Creates the reference answers for the math tests.

The answers come from other programs, so a mistake in js/math cannot hide.
SymPy works with exact fractions. NumPy checks the same numbers once more.

Run it with: python3 tests/reference/create-reference.py
It needs the packages sympy and numpy.
"""

import json
import random
from pathlib import Path

import numpy
import sympy

FOLDER = Path(__file__).parent
SEED = 2026
DIGITS = 30


def to_text(number):
    """Returns a fraction as the text of a decimal, such as 0.0002."""
    return format(float(number), ".10g")


def create_matrices(rng):
    """Returns 2x2 matrices as lists of decimals in text form."""
    matrices = [
        # The cases that failed in the audit of December 2026.
        ["1", "1", "1", "1.001"],
        ["0.0002", "0.0001", "0.0001", "0.0002"],
        ["1000", "2000", "2000", "4000"],
        ["10000", "9999", "9999", "9998"],
        ["0", "0", "0", "0"],
        ["1", "0", "0", "1"],
        ["0", "-1", "1", "0"],
        ["1", "1", "0", "1"],
        ["3", "0", "0", "3"],
        ["0", "1", "0", "0"],
        ["0.1", "0.2", "0.3", "0.6"],
        ["0.1", "0.3", "0.7", "2.1"],
        ["1.1", "3.3", "2.2", "6.6"],
        ["1", "0.000001", "0", "1"],
        ["10000", "0", "0", "0.000001"],
    ]
    scales = ["1", "0.1", "0.001", "0.0001", "100", "1000"]
    for _ in range(140):
        scale = sympy.Rational(rng.choice(scales))
        entries = [rng.randint(-9, 9) for _ in range(4)]
        if rng.random() < 0.3:
            # Make the second row a multiple of the first one.
            factor = rng.randint(-3, 3)
            entries[2:] = [factor * entries[0], factor * entries[1]]
        if rng.random() < 0.2:
            entries[2] = entries[1]
        matrices.append([to_text(entry * scale) for entry in entries])
    for _ in range(60):
        matrices.append([to_text(round(rng.uniform(-10, 10), 3)) for _ in range(4)])
    return matrices


def describe_matrix(texts, rng):
    """Returns the exact facts about one matrix, rounded only at the end."""
    a, b, c, d = [sympy.Rational(text) for text in texts]
    matrix = sympy.Matrix([[a, b], [c, d]])
    determinant = matrix.det()
    trace = a + d
    discriminant = trace**2 - 4 * determinant

    if discriminant < 0:
        kind = "complex"
        values = [float(trace / 2), float(sympy.sqrt(-discriminant).evalf(DIGITS) / 2)]
    else:
        root = sympy.sqrt(discriminant).evalf(DIGITS)
        values = [float((trace + root) / 2), float((trace - root) / 2)]
        if discriminant > 0:
            kind = "distinct"
        elif b == 0 and c == 0:
            kind = "scalar"
        else:
            kind = "defective"

    # The singular values are the roots of the eigenvalues of A^T A.
    gram_trace = a**2 + b**2 + c**2 + d**2
    gram_root = sympy.sqrt(gram_trace**2 - 4 * determinant**2).evalf(60)
    largest = sympy.sqrt((gram_trace + gram_root) / 2).evalf(60)
    smallest = sympy.Integer(0)
    if largest != 0:
        smallest = abs(determinant) / largest

    result = {
        "entries": texts,
        "determinant": float(determinant),
        "rank": matrix.rank(),
        "kind": kind,
        "eigenvalues": values,
        "singularValues": [float(largest), float(smallest)],
    }

    # Half of the targets are in the column space.
    target = sympy.Matrix([rng.randint(-5, 5), rng.randint(-5, 5)])
    if rng.random() < 0.5:
        target = matrix * target
    augmented = matrix.row_join(target)
    if augmented.rank() > matrix.rank():
        solution_type = "none"
    else:
        solution_type = {2: "unique", 1: "line", 0: "plane"}[matrix.rank()]
    result["target"] = [to_text(entry) for entry in target]
    result["solutionType"] = solution_type
    if solution_type == "unique":
        result["solution"] = [float(entry) for entry in matrix.LUsolve(target)]

    check_with_numpy(texts, result)
    return result


def check_with_numpy(texts, result):
    """Stops when NumPy does not agree with the exact answers."""
    matrix = numpy.array([float(text) for text in texts]).reshape(2, 2)
    size = max(1e-300, numpy.abs(matrix).max())
    assert abs(numpy.linalg.det(matrix) - result["determinant"]) <= 1e-9 * size**2
    singular_values = numpy.linalg.svd(matrix, compute_uv=False)
    assert numpy.allclose(singular_values, result["singularValues"], rtol=0, atol=1e-9 * size)


def create_reductions(rng):
    """Returns augmented matrices with their reduced form and pivots."""
    reductions = []
    for _ in range(120):
        row_count = rng.randint(1, 4)
        column_count = rng.randint(2, 6)
        rows = [[sympy.Rational(rng.randint(-6, 6), rng.choice([1, 1, 1, 2, 3])) for _ in range(column_count)] for _ in range(row_count)]
        if row_count > 1 and rng.random() < 0.4:
            rows[-1] = [2 * entry for entry in rows[0]]

        # Only the columns before the bar can hold pivots.
        left = sympy.Matrix(rows)[:, :-1]
        reduced_left, pivots = left.rref()
        reductions.append(
            {
                "rows": [[str(entry) for entry in row] for row in rows],
                "reducedLeft": [[str(entry) for entry in reduced_left.row(index)] for index in range(row_count)],
                "pivots": [int(pivot) for pivot in pivots],
                "isConsistent": sympy.Matrix(rows).rank() == left.rank(),
            }
        )
    return reductions


def main():
    rng = random.Random(SEED)
    matrices = [describe_matrix(texts, rng) for texts in create_matrices(rng)]
    (FOLDER / "matrices.json").write_text(json.dumps(matrices, indent=1) + "\n")
    (FOLDER / "reductions.json").write_text(json.dumps(create_reductions(rng), indent=1) + "\n")


if __name__ == "__main__":
    main()
