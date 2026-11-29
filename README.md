# Quo Vadis – Online-Reservierung

Reservierungsseite für **Quo Vadis Würzburg**, Domstraße 24, 97070 Würzburg.

> Nutzt dasselbe Firebase-Projekt wie Le Candele (`le-candele`), aber eine eigene
> Sammlung `reservations_quovadis`. Admin-Login ist derselbe.
> Firebase ist bereits eingerichtet – die Schritte 1–5 unten sind nur noch Referenz.
> Wichtig: Die Regeln aus `firestore.rules` müssen in Firebase eingefügt sein
> (sie enthalten beide Restaurants).

- `index.html` – öffentliche Website mit Reservierungsformular
- `admin.html` – **Ihre Seite für eingehende Reservierungen** (Login, live, bestätigen/absagen)
- `impressum.html`, `datenschutz.html` – Vorlagen, gelb markierte Stellen bitte ergänzen

Alles läuft **kostenlos**: die Website auf **Vercel**, die Reservierungen in **Google Firebase** (Spark-Tarif, ohne Kreditkarte).

---

## Einrichtung (einmalig, ca. 15 Minuten)

### 1. Firebase-Projekt anlegen
1. <https://console.firebase.google.com> öffnen, mit einem Google-Konto anmelden.
2. **Projekt hinzufügen** → Name z. B. `le-candele` → Google Analytics kann ausgeschaltet werden.

### 2. Datenbank aktivieren
1. Links **Build → Firestore Database** → **Datenbank erstellen**.
2. Standort: **europe-west3 (Frankfurt)** wählen (wichtig für den Datenschutz).
3. „Im Produktionsmodus starten“ wählen.
4. Reiter **Regeln**: den kompletten Inhalt der Datei [`firestore.rules`](firestore.rules) einfügen → **Veröffentlichen**.

### 3. Login für das Restaurant anlegen
1. Links **Build → Authentication** → **Jetzt starten** → Anbieter **E-Mail/Passwort** aktivieren.
2. Reiter **Nutzer** → **Nutzer hinzufügen** → E-Mail + sicheres Passwort für das Restaurant.
3. In der Liste die **Nutzer-UID** dieses Kontos kopieren.

### 4. Konto als Admin freischalten
1. Zurück zu **Firestore Database → Daten** → **Sammlung starten**.
2. Sammlungs-ID: `admins`
3. Dokument-ID: **die kopierte Nutzer-UID** einfügen. Ein Feld anlegen, z. B. `name` = `Restaurant` → Speichern.

(Weitere Mitarbeiter: Schritt 3 + 4 einfach wiederholen.)

### 5. Website mit Firebase verbinden
1. In Firebase: Zahnrad → **Projekteinstellungen** → unten **Meine Apps** → Web-Symbol `</>` → App-Name eingeben → registrieren.
2. Die angezeigten Werte (`apiKey`, `authDomain`, `projectId` …) in [`js/firebase-config.js`](js/firebase-config.js) eintragen.
   Diese Werte sind öffentlich und dürfen im Code stehen – geschützt werden die Daten durch die Regeln aus Schritt 2.
3. Dort können Sie auch die **reservierbaren Uhrzeiten** pro Wochentag und die maximale Personenzahl anpassen.

### 6. Website veröffentlichen (Vercel, kostenlos)
1. <https://vercel.com> öffnen → **Sign Up** → Plan **Hobby** → **Continue with GitHub**.
2. **Add New… → Project** → beim Repository `quovadis` auf **Import** tippen
   (falls es fehlt: „Adjust GitHub App Permissions“ und das Repo freigeben).
3. Projektname: `quovadis` · Framework Preset: **Other** · Build- und Output-Einstellungen leer lassen → **Deploy**.
4. Nach ca. 1 Minute ist die Seite online:
   - Reservieren: `https://quovadis.vercel.app`
   - Reservierungen ansehen: `https://quovadis.vercel.app/admin.html`
5. In Firebase unter **Sicherheit → Authentication → Einstellungen → Autorisierte Domains**
   die Adresse `quovadis.vercel.app` (bzw. eure eigene Domain) hinzufügen – sonst klappt der Admin-Login nicht.

Vercel veröffentlicht automatisch jede Änderung im Branch `main`.
Eigene Domain: in Vercel unter **Settings → Domains** hinzufügen und den angezeigten DNS-Eintrag beim Domain-Anbieter setzen.

---

## Die Admin-Seite im Alltag
- `admin.html` auf dem Restaurant-PC oder Tablet geöffnet lassen – neue Reservierungen erscheinen **sofort** (mit Ton, Zähler im Tab-Titel).
- **Bestätigen / Absagen** setzt den Status; mit 📞 bzw. ✉️ den Gast direkt anrufen oder anschreiben.
- Interne Notiz (z. B. „Tisch 5“) wird automatisch gespeichert.
- Filter: Neu · Heute · Kommende · Vergangene (letzte 60 Tage) · Alle.

## Eigene Fotos
Fotos in den Ordner `img/` legen (z. B. `img/restaurant.jpg`) und in `index.html` an der kommentierten Stelle im Abschnitt „Über uns“ einbinden.
Für ein Foto im Startbild: beim `<section class="hero">` die Klasse `has-photo` und `style="--hero-img:url(img/hero.jpg)"` ergänzen.

## Lokal ansehen
```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

