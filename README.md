# Afval & Kracht Journey Tracker (Google Antigravity)

Dit project bevat een zelfstandige web-app (`index.html`) om je afvaljourney, krachttrainingen (met schouderherstel-modus), rusttimer en weekplanning bij te houden.

## Snel starten in Google Antigravity
1. Pak deze map uit op je computer (bijv. in `~/projects/afval-kracht-tracker`).
2. Open **Google Antigravity** en kies **File → Open Folder** om de projectmap te laden.
3. Open `index.html` in je browser of start een lokale server (bijv. via de Antigravity Run/Preview-optie of `python3 -m http.server 8080`).

## Functies
- **Schouder-Herstel Schakelaar:** Schakelt tussen *Herstel (0% Belasting)* en *Volledig Schema* voor maandag en woensdag.
- **Gewichts- & Macro-dashboard:** Log je gewicht en dagelijkse calorieën/eiwitten (`localStorage` in de browser).
- **Workout Player & Rusttimer:** Vink oefeningen af (start automatisch de bijbehorende rusttimer) en zoek vormvideo's op YouTube.
- **7-Daags Schema:** Inclusief Zone 2 zwemmen op vrijdag en maximaal 1x per week Zone 2 hardlopen op zondag.
