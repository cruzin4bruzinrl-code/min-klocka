# Officiella Triacle-urtavlor (fångade via Bluetooth-logg 2026-12-20)

Galleriformatet (dial.py, `Dial`). Post 54 byte:
- byte 0: sort (0 = huvud, 1 = bild/bildserie, 2 = siffror)
- byte 19-22: x, y (LE16)
- byte 28: första resursen
- byte 37: datatyp
- byte 40: antal bilder i serien (förlopp), 0 = en bild

Datatyper (byte 37):
- 02 veckodag, 03 timme, 04 minut, 06 datum
- 09 steg, 0a kcal, 0c puls, 0e batteri
- 11 visare, 12 förhandsbild, ff fast bild

Förlopp = sort 1 + datatyp + N bilder. Exempel: pulsbåge 5 bilder (typ 0c), kcal-båge 5 bilder (typ 0a), batteri 7 bilder (typ 0e).
OBS: `bagar_digital` har bågarna inritade i bakgrunden (de rör sig inte). `ringar_puls_kcal` har riktiga förloppsbågar.
