// Sport und Freizeit
import { f, z, k } from './kurz.js';

const sport = 'Welche Sportart ist gemeint?';

export default [
  k('fussball', 'Das Runde muss ins Eckige', '⚽', 'sport',
    z('Wie viele Minuten dauert ein Fußballspiel ohne Verlängerung?', 90, '90 Minuten', 'Plus Nachspielzeit, plus Videobeweis, plus Diskussion in der Kneipe.'),
    f('Welcher Verein ist deutscher Rekordmeister?', 'FC Bayern München|Bayern München|Bayern|FC Bayern', 'Die einen jubeln, die anderen schalten um.', { no: ['Borussia Dortmund'] }),
    f('Wer schoss Deutschland 2014 im Finale zum Weltmeister?', 'Mario Götze|Götze|Goetze', 'Mach ihn! Er macht ihn!', { no: ['Müller', 'Klose', 'Schürrle'] }),
    f('Wie viele Punkte bekommt man in der Bundesliga für einen Sieg?', '3|drei|3 Punkte', 'Hier gibt es ein bisschen mehr. Guter Wechselkurs.')),
  k('olympia', 'Dabei sein ist alles', '🥇', 'sport',
    f('Welche Medaille bekommt man für den zweiten Platz?', 'Silber|Silbermedaille|silberne', 'Und ein Lächeln, das wehtut.', { no: ['Bronze', 'Gold'] }),
    z('Aus wie vielen Ringen besteht das Olympia-Logo?', 5, '5 Ringe', 'Audi hat nur vier. Sparmaßnahme.'),
    f('Wie heißt der schnellste Sprinter aller Zeiten?', 'Usain Bolt|Bolt', '9,58 Sekunden auf 100 Meter. Du suchst so lange deinen Schlüssel.'),
    f('In welcher Stadt fanden die Olympischen Sommerspiele 2024 statt?', 'Paris|in Paris', 'Schwimmen in der Seine. Freiwillig.', { no: ['Tokio', 'London'] })),
  k('komisch', 'Komische Sportarten', '🥌', 'sport',
    f(`${sport} Zwei sehr schwere Männer in sehr wenig Stoff schubsen sich aus einem Kreis.`, 'Sumo|Sumoringen|Sumo Ringen', 'Frühstück fällt aus, Mittagessen dafür dreimal.', { no: ['Boxen', 'Judo'] }),
    f(`${sport} Einer schiebt einen Stein, die anderen putzen hektisch das Eis davor.`, 'Curling|Eisstockschießen', 'Die einzige Sportart, für die man zu Hause üben kann. Macht aber keiner.'),
    f(`${sport} Man schlägt mit Schlägern auf einen Ball mit Federn.`, 'Badminton|Federball', 'Im Garten heißt es Federball, mit Schweißband heißt es Badminton.', { no: ['Tennis'] }),
    f(`${sport} Es gibt die Disziplinen Reißen und Stoßen.`, 'Gewichtheben|Gewicht heben|Gewichteheben', 'Einkäufe in einem Gang hochtragen ist die dritte Disziplin.', { no: ['Kugelstoßen'] })),
  k('tanz', 'Tanzkenner', '💃', 'sport',
    f('In welchem Takt wird Walzer getanzt?', 'Dreivierteltakt|Drei Viertel Takt|Dreiviertel Takt|3/4 Takt|3/4|Dreiviertel|Drei Viertel', 'Eins, zwei, drei. Und beim „drei“ steht jemand auf deinem Fuß.'),
    f('Welchen Tanz lernt man zu Schlager und Pop, mit „eins, zwei, Tap“?', 'Discofox|Disco Fox|Diskofox|Disco', 'Der Tanz, der jede Hochzeit rettet. Und jeden Onkel.', { no: ['Foxtrott', 'Walzer'] }),
    f('Bei welchem lateinamerikanischen Tanz spielt der Mann einen Torero?', 'Paso Doble|Pasodoble|Paso', 'Die Dame ist dabei übrigens das rote Tuch. Nicht der Stier.', { no: ['Tango', 'Flamenco'] }),
    f('Fünf Standardtänze: Langsamer Walzer, Tango, Wiener Walzer, Slowfox und …?', 'Quickstep|Quick Step|Quickstepp', 'Wie Slowfox, nur dass der Bus gleich abfährt.', { no: ['Rumba', 'Discofox', 'Samba', 'Jive'] })),
  k('winter', 'Kalt, aber schnell', '⛷️', 'sport',
    f('Bei welcher Sportart jagt man einen Puck?', 'Eishockey|Ice Hockey|Hockey', 'Zwischendurch spielt man auch mal ohne Handschuhe. Und ohne Puck.'),
    f('Wie heißt die Kombination aus Skilanglauf und Schießen?', 'Biathlon', 'Nach 10 Kilometern bergauf noch ruhig zielen. Du zitterst schon beim Einparken.', { no: ['Triathlon'] }),
    f('Um welche Sportart geht es bei der Vierschanzentournee?', 'Skispringen|Ski springen|Schispringen', 'Jemand fand mal, Skifahren sei zu ungefährlich.', { no: ['Skifahren'] }),
    f('Welche Sportart treiben die Jamaikaner in „Cool Runnings“?', 'Bob|Bobfahren|Bobsport|Bobrennen|Viererbob', 'Das jamaikanische Team gab es 1988 in Calgary wirklich.', { no: ['Rodeln', 'Schlittenfahren'] })),
];
