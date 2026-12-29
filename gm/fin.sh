cd /home/claude/ceremony; S=HOOPORIA-GRAND-OPENING; D=/home/claude/fortress-mobi/development/dominoes/film
ffmpeg -v error -y -framerate 24 -i o/%04d.png -i master.mp4 -map 0:v -map 1:a -c:v libx264 -crf 13 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709" -c:a copy -movflags +faststart $S-LANDSCAPE-MASTER.mp4
ffmpeg -v error -y -i $S-LANDSCAPE-MASTER.mp4 -c:v libx264 -b:v 6500k -maxrate 10M -bufsize 14M -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart /tmp/L.mp4 && mv /tmp/L.mp4 $D/OPENING-LANDSCAPE.mp4; ffmpeg -v error -y -ss 1.4 -i $D/OPENING-LANDSCAPE.mp4 -frames:v 1 -vf scale=iw/2:-1 -q:v 4 $D/OPENING-LANDSCAPE.jpg
ffmpeg -v error -i $S-LANDSCAPE-MASTER.mp4 -map 0:a -c copy -f md5 -; sha256sum $S*; echo FIN
