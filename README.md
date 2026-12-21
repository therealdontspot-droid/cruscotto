# Cruscotto

Un cruscotto da auto per iPhone e Android, in orizzontale, che si apre come un'app. È gratis, non serve installare niente e non serve un account.

![Anteprima](anteprima.png)

**👉 Aprilo qui: https://therealdontspot-droid.github.io/cruscotto/**

## Cosa mostra

| Riquadro | Contenuto |
|---|---|
| Grande | Mappa scura che ti segue, con una freccia nella direzione di marcia e lo zoom che si adatta alla velocità |
| Piccolo in alto | Velocità GPS in km/h, direzione (N, NE…), comune attuale e temperatura |
| Piccolo in basso | Orologio, data e tre tasti per aprire **Apple Music**, **Spotify** e **YouTube Music** |

Due tasti aprono il navigatore: **Apple Maps** e **Google Maps** su iPhone, **Google Maps** e **Waze** su Android.

## Come installarlo su iPhone

1. Apri il link qui sopra in **Safari**.
2. Premi Condividi e poi **Aggiungi alla schermata Home**.
3. Aprilo dall'icona, gira il telefono in orizzontale e premi **Avvia**.
4. Consenti la posizione e la bussola.

Aperto dall'icona va a schermo intero, senza barre di Safari, e lo schermo resta acceso.

## Come installarlo su Android

1. Apri il link qui sopra in **Chrome**.
2. Premi ⋮ e poi **Installa app** (o "Aggiungi a schermata Home").
3. Aprilo dall'icona e premi **Avvia**.

Su Android il cruscotto si blocca da solo in orizzontale.

## Spotify: brano in corso e comandi (facoltativo)

Con **Spotify Premium** il riquadro musica mostra copertina, titolo e artista, e ha i tasti ⏮ ⏯ ⏭. Funziona su iPhone e Android.

**Da fare una volta sola (5 minuti):**
1. Vai su [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) e accedi con il tuo account Spotify.
2. Premi **Create app** e compila i campi:
   - Nome e descrizione: quello che vuoi, per esempio "Cruscotto".
   - **Redirect URI**: `https://therealdontspot-droid.github.io/cruscotto/` (copialo esatto, con la `/` finale), poi premi **Add**.
   - In "Which API/SDKs" spunta **Web API**.
3. Salva, apri l'app che hai creato, vai in **Settings** e copia il **Client ID**.
4. Nel cruscotto premi **Collega Spotify**, incolla il Client ID e accetta.

Il Client ID resta salvato solo sul tuo telefono.

## Limiti

- Apple Music e YouTube Music si possono solo aprire: né iOS né Android permettono a una pagina web di comandarli. Con Spotify Premium invece funzionano anche i comandi.
- Non dà le indicazioni svolta per svolta: per quelle si usano i tasti del navigatore.
- La mappa ha il Nord in alto, ma la freccia gira con te.

## Privacy

Non c'è nessun server e nessun tracciamento. Se colleghi Spotify, l'accesso resta salvato solo sul tuo telefono e la pagina parla direttamente con Spotify. La posizione resta sul telefono. Per meteo e comune vengono inviate solo le coordinate arrotondate a circa 1 km, a [Open-Meteo](https://open-meteo.com) e [BigDataCloud](https://www.bigdatacloud.com).

## Crediti

Mappa © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, © [CARTO](https://carto.com). Libreria [Leaflet](https://leafletjs.com).

⚠️ Fissa il telefono a un supporto e non toccarlo mentre guidi.
