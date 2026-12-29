mkdir -p web master; O=../fortress-mobi/legends/film
one(){ f=$1; l=$2; n=$3; printf "file '$PWD/seg/$f-a.mp4'\nfile '$PWD/seg/$f-b.mp4'\nfile '$PWD/seg/$f-$l.mp4'\n" > $f-$l.txt
 ffmpeg -v error -y -f concat -safe 0 -i $f-$l.txt -i m1.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart master/HOOPORIA-LEGENDS-INTRODUCTION-$n-${l^^}-MASTER.mp4
 for p in 1 2; do ffmpeg -v error -y -i master/HOOPORIA-LEGENDS-INTRODUCTION-$n-${l^^}-MASTER.mp4 -c:v libx264 -preset slow -b:v 3000k -maxrate 6500k -bufsize 9000k -profile:v high -pix_fmt yuv420p -g 48 -pass $p -passlogfile pl-$f-$l $([ $p = 1 ] && echo "-an -f null /dev/null" || echo "-c:a aac -b:a 160k -movflags +faststart $O/legends-${n,,}-$l.mp4"); done; }
(one port en PORTRAIT)& (one port es PORTRAIT)& wait
