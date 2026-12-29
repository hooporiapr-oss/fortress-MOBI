cd /home/claude/ceremony; S=HOOPORIA-GRAND-OPENING; D=/home/claude/fortress-mobi/development/dominoes/film
C="-c:v libx264 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709"
P=$S-PORTRAIT-MASTER.mp4
ffmpeg -v error -y -framerate 24 -i f/%04d.png -i master.mp4 -map 0:v -map 1:a $C -crf 12 -vf "scale=out_color_matrix=bt709" -c:a copy -movflags +faststart $P
ffmpeg -v error -y -i $P -c:v libx264 -b:v 6500k -maxrate 10M -bufsize 14M -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart /tmp/P.mp4 && mv /tmp/P.mp4 $D/OPENING-PORTRAIT.mp4
echo PORTRAIT; python3 land.py all; sh fin.sh
