// ============================================================
//  Firebase-Konfiguration
//  Diese Werte finden Sie in der Firebase-Konsole unter
//  Projekteinstellungen → Allgemein → "Meine Apps" → Web-App.
//  (Diese Angaben sind öffentlich und kein Geheimnis – der Schutz
//   der Daten erfolgt über die Regeln in firestore.rules.)
//  Anleitung: siehe README.md
// ============================================================
export const firebaseConfig = {
  apiKey: "AIzaSyAKBJPbwBcaj1LjDe6eZpLhGaEg1RSTbS8",
  authDomain: "le-candele.firebaseapp.com",
  projectId: "le-candele",
  storageBucket: "le-candele.firebasestorage.app",
  messagingSenderId: "522535320057",
  appId: "1:522535320057:web:5d6801d4c0099808cee528"
};

// Öffnungszeiten für die Uhrzeit-Auswahl im Reservierungsformular
// (Index 0 = Sonntag … 6 = Samstag). null = Ruhetag.
export const reservationHours = {
  0: ["11:30", "22:00"],
  1: ["11:30", "22:00"],
  2: ["11:30", "22:00"],
  3: ["11:30", "22:00"],
  4: ["11:30", "22:00"],
  5: ["11:30", "22:00"],
  6: ["11:30", "22:00"]
};

// Eigene Sammlung in Firestore, getrennt von Le Candele
export const COLLECTION = "reservations_quovadis";

// Push-Benachrichtigung aufs Handy bei neuer Reservierung (App „ntfy“).
// Diesen Kanal in der ntfy-App abonnieren. Leer lassen = keine Benachrichtigung.
export const NTFY_TOPIC = "quovadis-res-0131359d5c6e18c3";
export const RESTAURANT_NAME = "Quo Vadis";

export const maxGuestsOnline = 15;   // größere Gruppen bitte telefonisch
export const maxDaysAhead = 90;      // wie weit im Voraus online reserviert werden kann

export const isConfigured = !firebaseConfig.apiKey.includes("HIER_EINTRAGEN");
