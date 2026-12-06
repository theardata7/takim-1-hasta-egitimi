const EXERCISE_MUSCLES = [
  {
    match: /nefes|gevşetme|gevsetme|yavaşlama|yavaslama/,
    muscles: ["shoulders", "trapezius", "core", "backCore"],
    focus: "Solunum, omuz ve gövde",
  },
  {
    match: /ayak bileği|ayakbileği/,
    muscles: ["shins", "calves"],
    focus: "Ayak bileği çevresi",
  },
  {
    match: /duvar plank/,
    muscles: ["shoulders", "chest", "triceps", "core", "backCore"],
    focus: "Omuz, göğüs, kol ve gövde",
  },
  {
    match: /duvara eğimli itiş|duvar itiş/,
    muscles: ["shoulders", "chest", "triceps"],
    focus: "Göğüs, omuz ve arka kol",
  },
  {
    match: /otur-kalk|sandalyeden kontrollü/,
    muscles: ["quadriceps", "glutes", "hamstrings", "core"],
    focus: "Ön uyluk, kalça ve gövde",
  },
  {
    match: /topuk|baldır esnetme/,
    muscles: ["calves", "shins"],
    focus: "Baldır ve ayak bileği",
  },
  {
    match: /diz açma/,
    muscles: ["quadriceps"],
    focus: "Ön uyluk",
  },
  {
    match: /yana bacak|kalçadan yana|kalça yana/,
    muscles: ["glutes", "hamstrings"],
    focus: "Kalça ve dış uyluk",
  },
  {
    match: /geriye bacak|kalça menteşe|kalçadan geriye/,
    muscles: ["glutes", "hamstrings", "backCore"],
    focus: "Kalça, arka uyluk ve bel",
  },
  {
    match: /boks|kol uzatma/,
    muscles: ["shoulders", "chest", "biceps", "triceps", "core"],
    focus: "Omuz, göğüs, kollar ve gövde",
  },
  {
    match: /yana açma|omuz çevirme|göğüs ve kol/,
    muscles: ["shoulders", "rearShoulders", "trapezius", "chest"],
    focus: "Omuz, üst sırt ve göğüs",
  },
  {
    match: /yürüyüş|yürü|adımlama|yana adım|ağırlık aktarma/,
    muscles: ["glutes", "quadriceps", "hamstrings", "calves", "core"],
    focus: "Kalça, bacaklar ve gövde",
  },
  {
    match: /öne eğilme|denge|esneme/,
    muscles: ["glutes", "hamstrings", "calves", "backCore"],
    focus: "Arka zincir ve denge",
  },
];

function getExerciseMuscles(movementName) {
  const movement = movementName.toLocaleLowerCase("tr-TR");
  const match = EXERCISE_MUSCLES.find(({ match: pattern }) =>
    pattern.test(movement)
  );
  return match
    ? { matched: true, muscles: match.muscles, focus: match.focus }
    : {
        matched: false,
        muscles: ["shoulders", "quadriceps", "calves"],
        focus: "Hafif tüm vücut hareketi",
      };
}

module.exports = { getExerciseMuscles };
