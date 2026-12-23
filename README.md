# Min klocka – källkod

Här ligger källkoden till sidan som finns på grenen `gh-pages`.

- `ui/template.html` är sidans skal. `ui/build.py` sätter ihop skalet med skripten i `ui/` och de färdiga analoga urtavlorna till `dist/index.html`.
- `ui/engine.js` ritar och bygger urtavlor, `ui/presets.js` innehåller de färdiga, `ui/toons.js` och `ui/extras.js` teckningarna.
- `ui/gallery.js`, `ui/editor.js` och `ui/features.js` är galleriet, redigeraren och verktygen.
- `ui/e2e*.js` kör sidan mot en låtsasklocka. `ui/verify.py` läser tillbaka de skickade filerna och kontrollerar dem.
- `faces.py` ritar de analoga urtavlorna, `jkdz.py` läser och skriver urtavlefiler.

Bygg: `PYTHONPATH=. python3 ui/build.py`. Prov: `node ui/e2e4.js`.

Nyckeln som klockan känner igen finns inte här. Den sparas i webbläsaren första gången sidan öppnas med den personliga länken.

## Säkerhet: läs före ändringar

2026-12-20 dog en klocka direkt efter en provurtavla i galleriformatet (`gfaces.py`, `gtest.py`). Därför gäller:

- `ui/vakt.js` kontrollerar och simulerar varje fil innan den skickas. Det finns inget sätt att hoppa över den.
- Skicka aldrig något i galleriformatet, och lägg inte till nya typer eller kommandon i vakten utan bevis från en riktig klocka.
- Nya klockor är låsta för urtavlor tills användaren låser upp dem.
- Kör `node ui/vakt_test.js` och `node ui/e2e_vakt.js` före varje publicering.
