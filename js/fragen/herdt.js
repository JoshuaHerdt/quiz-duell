// Familien Herdt Abend: ein fertiges Spiel aus zwölf Kategorien plus zwei zum Tauschen.
// Zwei Kategorien sind neu, der Rest kommt aus dem Pool. Nichts davon ist in der Familien-Weihnacht.
import { f } from './kurz.js';

// 1 bis 6 auf Board 1, 7 bis 12 auf Board 2
export const HERDT_SPIEL = ['gedanke', 'sprichwort', 'kuchen', 'moin', 'emojiwort', 'reaktion', 'gewicht', 'beruf', 'maerchen', 'ohrwurm', 'amt', 'bluff'];
export const HERDT_TAUSCH = ['mass', 'filmschlecht'];

const wiegt = (big, q, t, unit, show, note) => ({ kind: 'zahl', big, q, t, p: { unit }, show, note });
// Kuchen mit eigenem 3D-Bild (assets/kuchen1 bis 4) und Rezept als Hinweis
const kuchen = (n, a, zutaten, so, note, x = {}) => f('Wie heißt dieser Kuchen?', a, note, { img: `assets/kuchen${n}.webp`, fx: { backen: { zutaten, so } }, ...x });

export default [
  // Mehr als vier Fragen: Pro Spiel werden vier ausgelost.
  { id: 'gewicht', name: 'Tier auf der Waage', icon: '⚖️', thema: 'herdt', auch: 'alle', all: true, items: [
    wiegt('🐋', 'Wie viele Tonnen wog der größte Blauwal, der je vermessen wurde?', 190, 'Tonnen', '190 Tonnen', 'So viel wie rund 130 Autos. Sag trotzdem nie „Dicker“ zu ihm.'),
    wiegt('🐦', 'Wie viel Gramm wiegt eine Bienenelfe, der kleinste Vogel der Welt?', 1.8, 'Gramm', 'etwa 1,8 Gramm', 'Leichter als eine Straußenfeder. Ein Nieser, und sie wohnt woanders.'),
    wiegt('🐟', 'Wie viel Kilo kann ein Mondfisch höchstens auf die Waage bringen?', 2300, 'kg', '2.300 Kilo', 'Sieht aus wie ein Fisch, bei dem mittendrin jemand aufgehört hat.'),
    wiegt('🐘', 'Wie viel Kilo wiegt ein asiatischer Elefantenbulle im Schnitt?', 3600, 'kg', 'rund 3.600 Kilo', 'Er frisst 150 Kilo am Tag und behauptet, es liegt an den Knochen.'),
    wiegt('🦒', 'Wie viel Kilo wiegt ein Giraffenbulle im Schnitt?', 1600, 'kg', 'rund 1.600 Kilo', 'Davon gefühlt 1.500 Kilo Hals.'),
    wiegt('🥚', 'Wie viel Gramm wiegt das Ei eines Kaiserpinguins?', 450, 'Gramm', 'rund 450 Gramm', 'Papa balanciert es wochenlang auf den Füßen, bei minus 40 Grad. Und du jammerst beim Müllrausbringen.'),
    wiegt('🦛', 'Wie viel Kilo wiegt ein Flusspferd-Bulle im Kruger-Nationalpark im Schnitt?', 1546, 'kg', 'rund 1.550 Kilo', 'Alle denken, es ist gemütlich. Es ist nicht gemütlich.'),
    wiegt('🐭', 'Wie viel Gramm wiegt eine ausgewachsene Etruskerspitzmaus?', 2.5, 'Gramm', 'etwa 2,5 Gramm', 'Kaum mehr als eine 1-Cent-Münze, aber mit viel mehr Meinung.'),
    wiegt('🦫', 'Wie viel Kilo wog das schwerste bekannte Capybara?', 91, 'kg', '91 Kilo', 'Das größte Nagetier der Welt. Im Prinzip ein Meerschweinchen mit Bausparvertrag.'),
    wiegt('🍼', 'Wie viel Kilo wiegt ein Giraffenbaby bei der Geburt?', 50, 'kg', 'rund 50 Kilo', 'Es ist 1,80 Meter groß und bekommt sofort einen Platz im Basketballteam.'),
  ] },
  { id: 'kuchen', name: 'Wie heißt dieser Kuchen?', icon: '🍰', thema: 'herdt', auch: 'alltag', items: [
    kuchen(1, 'Bienenstich|Bienenstichkuchen|Bienenstich Kuchen', ['375 g Mehl', '½ Würfel Hefe', '150 ml Milch', '200 g Mandelblättchen', '2 EL Honig', 'Vanillecreme'], 'Hefeteig mit Honig-Mandel-Masse bestreichen, 20 Min. bei 200 °C backen, durchschneiden, füllen.', 'Tut nur weh, wenn jemand anderes das letzte Stück nimmt.', { no: ['Mandelkuchen', 'Butterkuchen'] }),
    kuchen(2, 'Donauwelle|Donauwellen|Donauwellenkuchen|Schneewittchenkuchen|Donau Welle', ['250 g Butter', '5 Eier', '375 g Mehl', '2 EL Kakao', '1 Glas Sauerkirschen', 'Buttercreme', 'Schokolade'], 'Hellen Teig aufs Blech, dunklen darauf, Kirschen eindrücken. 35 Min. bei 180 °C, dann Creme und Guss.', 'Heißt in manchen Gegenden Schneewittchenkuchen: weiß, rot und schwarz.', { no: ['Schwarzwälder Kirschtorte', 'Kirschkuchen', 'Marmorkuchen'] }),
    kuchen(3, 'Prinzregententorte|Prinzregenten Torte|Prinzregentenkuchen|Prinzregent', ['250 g Butter', '250 g Zucker', '4 Eier', '250 g Mehl', 'Schoko-Buttercreme', 'Schokoguss'], '8 hauchdünne Böden einzeln backen, je 8 Min. bei 200 °C. Mit Creme stapeln, komplett mit Guss überziehen.', 'Benannt nach Luitpold von Bayern. Andere bekommen ein Denkmal, er bekam Buttercreme.', { no: ['Dobostorte', 'Sachertorte', 'Baumkuchen'] }),
    kuchen(4, 'Dobostorte|Dobos Torte|Dobosch Torte|Doboschtorte|Dobos|Dobosz Torte', ['6 Eier', '150 g Zucker', '120 g Mehl', '200 g Zartbitter', '250 g Butter', '200 g Zucker für Karamell'], '6 dünne Biskuitböden mit Schokocreme stapeln. Obersten Boden mit Karamell übergießen und sofort schneiden.', 'Aus Budapest. Der Karamelldeckel hält die Torte frisch und den Zahnarzt reich.', { no: ['Prinzregententorte', 'Sachertorte', 'Esterhazy-Torte'] }),
  ] },
];
