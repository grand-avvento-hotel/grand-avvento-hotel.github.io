// ============================================================
//  LE CANZONI DEL CALENDARIO — l'unico file da modificare
// ============================================================
//
// Per ogni giorno:
//   tipo:   "youtube" oppure "spotify"
//   id:     l'identificativo del brano (vedi sotto come trovarlo)
//   titolo, artista: mostrati dopo la rivelazione
//   indizio (facoltativo): frase mostrata PRIMA di svelare la canzone
//   nota    (facoltativo): messaggio personale mostrato con la canzone
//
// Come trovare l'id:
//   YouTube  → https://www.youtube.com/watch?v=dQw4w9WgXcQ   → id: "dQw4w9WgXcQ"
//              https://youtu.be/dQw4w9WgXcQ                  → id: "dQw4w9WgXcQ"
//   Spotify  → Condividi > Copia link al brano
//              https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=... → id: "4uLU6hMCjMI75M1A2tKUQC"
//
// Se un giorno ha ancora id vuoto, la casella mostra "canzone in arrivo".

const CANZONI = [
  { giorno: 1, tipo: "youtube", id: "AVKnGBPA934", titolo: "Ti penso sempre", artista: "Chiello",
    indizio: "Si comincia con una voce roca, salita sul palco dell'Ariston quest'anno.",
    nota: "" },
  { giorno: 2, tipo: "youtube", id: "I9biKJD2rX4", titolo: "Why Won't You Make Up Your Mind?", artista: "Tame Impala",
    indizio: "Psichedelia australiana, dal primo album. Il titolo è una domanda.",
    nota: "" },
  { giorno: 3, tipo: "youtube", id: "7KIHvuMl4Kk", titolo: "Golden Brown", artista: "The Stranglers",
    indizio: "Un clavicembalo che quasi balla un valzer. Inghilterra, 1981.",
    nota: "" },
  { giorno: 4, tipo: "youtube", id: "8mn-FFjIbo8", titolo: "My Blood", artista: "Twenty One Pilots",
    indizio: "Una promessa tra fratelli, cantata in falsetto. Dall'album Trench.",
    nota: "" },
  { giorno: 5, tipo: "youtube", id: "_g_tuOS-iZ4", titolo: "Light My Fire", artista: "The Doors",
    indizio: "1967: un assolo d'organo lunghissimo e un frontman leggendario.",
    nota: "" },
  { giorno: 6, tipo: "youtube", id: "f0UdjVDqWMc", titolo: "desire machine", artista: "spirit blue",
    indizio: "Londra, 2024. Un sogno elettronico scritto tutto in minuscolo.",
    nota: "" },
  { giorno: 7, tipo: "youtube", id: "NV2AVNk-3ks", titolo: "TEMPESTA", artista: "Tredici Pietro, Lil Busso, PSICOLOGI",
    indizio: "Un rapper figlio d'arte, due amici al seguito e un meteo in burrasca.",
    nota: "" },
  { giorno: 8, tipo: "youtube", id: "w3LJ2bDvDJs", titolo: "Kitchen", artista: "Kid Cudi",
    indizio: "Dall'uomo sulla luna, una stanza della casa.",
    nota: "" },
  { giorno: 9, tipo: "youtube", id: "wF3Nl0lD5B4", titolo: "AYAHUASCA", artista: "MACE, Colapesce, chiello",
    indizio: "Un producer, un cantautore siciliano e una voce che in questo calendario tornerà spesso.",
    nota: "" },
  { giorno: 10, tipo: "youtube", id: "pFptt7Cargc", titolo: "Let It Happen", artista: "Tame Impala",
    indizio: "Quasi otto minuti. A metà sembrerà che il disco si sia inceppato: non è così.",
    nota: "" },
  { giorno: 11, tipo: "youtube", id: "cE6wxDqdOV0", titolo: "Video Games", artista: "Lana Del Rey",
    indizio: "Il debutto di una diva malinconica, 2011.",
    nota: "" },
  { giorno: 12, tipo: "youtube", id: "cx2BmU8Z_NY", titolo: "Sesso e architettura", artista: "Colapesce, Dimartino",
    indizio: "Due siciliani che lavorano in coppia. Il titolo unisce due cose che non ti aspetti.",
    nota: "" },
  { giorno: 13, tipo: "youtube", id: "hcvdflpTZDU", titolo: "Acqua salata", artista: "chiello",
    indizio: "Torna la voce roca del primo giorno, agli inizi della sua carriera.",
    nota: "" },
  { giorno: 14, tipo: "youtube", id: "ZpUYjpKg9KY", titolo: "Break Stuff", artista: "Limp Bizkit",
    indizio: "Oggi è una di quelle giornate. Nu metal, 1999, cappellino rosso al contrario.",
    nota: "" },
  { giorno: 15, tipo: "youtube", id: "fc8-lG6Wnus", titolo: "Praise God", artista: "Kanye West",
    indizio: "Da un album che porta il nome della madre dell'artista, 2021.",
    nota: "" },
  { giorno: 16, tipo: "youtube", id: "Oio6kIbi-Xw", titolo: "Giro con te", artista: "Calcutta",
    indizio: "Da un disco che si chiama come quello che ti meriti oggi: relax.",
    nota: "" },
  { giorno: 17, tipo: "youtube", id: "3sO-Y1Zbft4", titolo: "Shy Away", artista: "Twenty One Pilots",
    indizio: "Synth luminosi e un consiglio al fratello minore.",
    nota: "" },
  { giorno: 18, tipo: "youtube", id: "uMULnhBWYPM", titolo: "Polifemo", artista: "Marco Castello",
    indizio: "Un cantautore siciliano con la chitarra e un gigante con un occhio solo.",
    nota: "" },
  { giorno: 19, tipo: "youtube", id: "lNi0ycWFRcI", titolo: "Jealous", artista: "Eyedress",
    indizio: "Neanche due minuti, dalle Filippine, e il mondo intero l'ha ascoltata sui social.",
    nota: "" },
  { giorno: 20, tipo: "youtube", id: "9Fwlda1-Dn4", titolo: "Fiori rosa, fiori di pesco", artista: "Lucio Battisti",
    indizio: "Un classico italiano del 1970, con un fiore nel titolo.",
    nota: "" },
  { giorno: 21, tipo: "youtube", id: "s3a4OQR-10M", titolo: "Loser", artista: "Tame Impala",
    indizio: "Terzo appuntamento con l'australiano, stavolta dal suo disco più recente.",
    nota: "" },
  { giorno: 22, tipo: "youtube", id: "TMuql0tz5zQ", titolo: "STIMOLI", artista: "TonyPitony",
    indizio: "Il fenomeno più chiacchierato dei social di quest'anno.",
    nota: "" },
  { giorno: 23, tipo: "youtube", id: "JuSsvM8B4Jc", titolo: "Cornfield Chase", artista: "Hans Zimmer",
    indizio: "Niente parole: un organo, un campo di grano e lo sguardo verso le stelle.",
    nota: "" },
  { giorno: 24, tipo: "youtube", id: "GLtPxsnDnuQ", titolo: "LA STREGA DEL FRUTTETO", artista: "Sick Luke, chiello, Madame",
    indizio: "È la vigilia: un'ultima fiaba, con una strega in un frutteto incantato e una voce che ormai conosci bene.",
    nota: "" },
];

// Canzoni di riserva (non usate): per inserirne una, copia la riga al posto di un giorno
// { giorno: ?, tipo: "youtube", id: "xMtuVP8Mj4o", titolo: "Feliz Navidad", artista: "José Feliciano", indizio: "L'unica canzone davvero natalizia del calendario.", nota: "" },
// { giorno: ?, tipo: "youtube", id: "UOUBW8bkjQ4", titolo: "Jumpsuit", artista: "Twenty One Pilots", indizio: "Il duo di Columbus torna con un basso che ti travolge.", nota: "" },

// Anno del calendario (le caselle si aprono dal 1 dicembre di quest'anno)
const ANNO = 2026;

// L'insegna sopra l'hotel (tre righe, quella centrale è ad arco)
const INSEGNA = { sopra: "GRAND", arco: "AVVENTO", sotto: "HOTEL" };

// Nome dell'hotel (carta intestata e schermata iniziale)
const NOME_HOTEL = "Grand Avvento Hotel";

// La sigla che suona in sottofondo nell'hotel (id del video YouTube).
// Ora: "Mr. Moustafa" di Alexandre Desplat, dalla colonna sonora di The Grand Budapest Hotel.
const SIGLA = "duPMC7IEcFE";

// Iniziali sul sigillo di ceralacca della lettera
const INIZIALI_SIGILLO = "TN";

// Dedica nella schermata iniziale (lascia "" per non mostrarla)
const DEDICA = "";

// ---- La sorpresa di Natale (dal 25 dicembre) ----
// Il nome scritto sulla scatola del dolce
const PASTICCERIA = "Pâtisserie";
// Il biglietto d'auguri che esce dalla scatola
const AUGURIO = {
  titolo: "Buon Natale",
  testo: "Ventiquattro notti, ventiquattro canzoni. Grazie per aver soggiornato da noi: la Direzione ti augura un Natale dolce come questa torta.",
  firma: "La Direzione",
};
