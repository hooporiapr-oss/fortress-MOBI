(python3 film.py land en 0 460 seg/land-a.mp4 && python3 film.py land en 460 884 seg/land-b.mp4 && python3 film.py land en 884 1098 seg/land-en.mp4 && python3 film.py land es 884 1098 seg/land-es.mp4) > r1.log 2>&1 &
(python3 film.py port en 0 460 seg/port-a.mp4 && python3 film.py port en 460 884 seg/port-b.mp4 && python3 film.py port en 884 1098 seg/port-en.mp4 && python3 film.py port es 884 1098 seg/port-es.mp4) > r2.log 2>&1 &
wait
