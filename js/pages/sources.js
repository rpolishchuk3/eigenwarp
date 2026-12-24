// The books and course pages behind the chapters.

export const BOOKS = {
  strang: {
    shortName: "Strang",
    citation: "Gilbert Strang, Linear Algebra and Its Applications, 4th edition.",
    note: "Best for the geometric picture and the four subspaces. Numbers such as 2.4 are section numbers.",
    link: null,
  },
  hefferon: {
    shortName: "Hefferon",
    citation: "Jim Hefferon, Linear Algebra, version of 1 January 2011.",
    note: "Best for learning to write proofs. The author gives the book away for free. Two.III.1 means chapter Two, section III, part 1. Newer versions may use other numbers.",
    link: "https://hefferon.net/linearalgebra/",
  },
  boyd: {
    shortName: "Boyd & Vandenberghe",
    citation: "Stephen Boyd and Lieven Vandenberghe, Introduction to Applied Linear Algebra: Vectors, Matrices, and Least Squares, lecture slides.",
    note: "Best for data and applications. The numbers are the chapters of the slides.",
    link: "https://web.stanford.edu/~boyd/vmls/",
  },
};

export const COURSE_PAGES = [
  { code: "102", title: "Applied Linear Algebra" },
  { code: "125", title: "Linear Algebra I" },
  { code: "126", title: "Linear Algebra for the Physical Sciences" },
  { code: "127", title: "Honors Linear Algebra I" },
  { code: "225", title: "Linear Algebra II" },
  { code: "227", title: "Honors Linear Algebra II" },
];

export function createCatalogueLink(code) {
  return "https://apps.ualberta.ca/catalogue/course/math/" + code;
}
