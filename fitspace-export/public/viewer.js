const anatomy = {
  front: {
    pec: "M58 57Q68 48 78 56L78 75Q66 80 56 70Z",
    delt: "M55 53Q46 53 43 66L49 76L57 69Z",
    bi: "M48 77L55 74L53 96L44 102L42 93Z",
    forearm: "M39 102L47 106L36 128L30 130L32 119Z",
    "hip-flexor": "M64 112L75 117L73 130L62 125Z",
    abs: "M68 79L78 80L78 113L71 109L65 96Z",
    adductors: "M74 134L78 139L77 178L73 170L70 151Z",
    quad: "M65 125L78 135L75 163L64 188L57 180L56 155Z",
    calf: "M61 193L68 190L69 204L61 227L55 226Z",
  },
  rear: {
    trap: "M67 52L78 43L78 84L70 93L59 63Z",
    delt: "M55 53Q46 53 43 66L49 76L57 69Z",
    tri: "M48 77L55 74L53 96L44 102L42 93Z",
    lats: "M55 71L68 82L78 95L72 111L62 103Z",
    erectors: "M74 87L78 91L78 116L73 114L71 105Z",
    glutes: "M64 116L78 118L78 144L68 145L57 135Z",
    ham: "M59 142L76 149L72 173L64 187L56 179Z",
    calf: "M58 192L68 190L69 206L61 228L54 224Z",
  },
};
export function muscleMap(view, exercise, translate, interactive = true) {
  const outline =
    "M79 43L71 45L61 49L51 49Q41 53 38 68L36 94L30 115L23 134L23 145L29 150L35 145L42 124L51 109L57 92L62 106L57 121L52 151L54 178L54 188L50 214L49 232L40 241Q39 248 49 247L62 246L66 237L68 219L75 192L79 150Z";
  const shape = Object.entries(anatomy[view])
    .map(([key, path]) => {
      const status = exercise.primary.includes(key)
        ? "primary"
        : exercise.secondary.includes(key)
          ? "secondary"
          : "";
      return `<g class="muscle ${status}" ${interactive ? `role="button" tabindex="0" data-muscle="${key}" aria-label="${translate(key)}"` : ""}><title>${translate(key)}</title><path d="${path}"/><path d="${path}" transform="translate(158 0) scale(-1 1)"/></g>`;
    })
    .join("");
  return `<svg viewBox="15 2 128 248" ${interactive ? `aria-label="${translate(view)}"` : 'aria-hidden="true"'}><ellipse cx="79" cy="24" rx="14" ry="18" class="body"/><path d="${outline}" class="body"/><path d="${outline}" class="body" transform="translate(158 0) scale(-1 1)"/>${shape}</svg>`;
}
