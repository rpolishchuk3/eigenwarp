// Connects the lab names used in the chapters to the functions that build them.

import { createChangeOfBasisLab } from "./change-of-basis-lab.js";
import { createCompositionLab } from "./composition-lab.js";
import { createDeterminantLab } from "./determinant-lab.js";
import { createEigenvectorLab, createJordanLab } from "./eigenvector-lab.js";
import { createFunctionLab } from "./function-lab.js";
import { createGramSchmidtLab } from "./gram-schmidt-lab.js";
import { createLeastSquaresLab } from "./least-squares-lab.js";
import { createPowersLab } from "./powers-lab.js";
import { createQuadraticFormLab } from "./quadratic-form-lab.js";
import { createRowColumnLab } from "./row-column-lab.js";
import { createRowReductionLab } from "./row-reduction-lab.js";
import { createSpectralLab } from "./spectral-lab.js";
import { createSubspacesLab } from "./subspaces-lab.js";
import { createSvdLab } from "./svd-lab.js";

export const LABS = {
  "row-column": createRowColumnLab,
  "row-reduction": createRowReductionLab,
  composition: createCompositionLab,
  determinant: createDeterminantLab,
  subspaces: createSubspacesLab,
  "gram-schmidt": createGramSchmidtLab,
  "least-squares": createLeastSquaresLab,
  functions: createFunctionLab,
  "change-of-basis": createChangeOfBasisLab,
  eigenvectors: createEigenvectorLab,
  jordan: createJordanLab,
  powers: createPowersLab,
  spectral: createSpectralLab,
  "quadratic-form": createQuadraticFormLab,
  svd: createSvdLab,
};
