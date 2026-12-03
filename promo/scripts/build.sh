set -e
A=/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf; D=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
ENC="-c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -r 30 -an"
still(){ # name png secs
  ffmpeg -v error -y -framerate 30 -i cards/$2 -vf "format=yuv420p,loop=-1:1,trim=duration=$3,fade=t=in:st=0:d=0.35,fade=t=out:st=$(echo "$3-0.35"|bc):d=0.35,setpts=PTS-STARTPTS" $ENC sc/$1.tmp.mp4 && mv sc/$1.tmp.mp4 sc/$1.mp4; }
clip(){ # name src start secs title es en
  printf '%s' "$5" > txt/$1-t.txt; printf '%s' "$6" > txt/$1-es.txt; printf '%s' "$7" > txt/$1-en.txt
  ffmpeg -v error -y -ss $3 -t $4 -i full/$2.mp4 -vf "drawbox=x=0:y=1530:w=1080:h=390:color=black@0.78:t=fill,drawbox=x=0:y=1530:w=1080:h=6:color=0xFFC233@1:t=fill,\
drawtext=fontfile=$A:textfile=txt/$1-t.txt:fontsize=92:fontcolor=0xFFE27A:x=(w-tw)/2:y=1575,\
drawtext=fontfile=$D:textfile=txt/$1-es.txt:fontsize=46:fontcolor=white:x=(w-tw)/2:y=1705,\
drawtext=fontfile=$D:textfile=txt/$1-en.txt:fontsize=36:fontcolor=0xBFAE8C:x=(w-tw)/2:y=1785,\
fade=t=in:st=0:d=0.3,fade=t=out:st=$(echo "$4-0.3"|bc):d=0.3,setpts=PTS-STARTPTS" $ENC sc/$1.tmp.mp4 && mv sc/$1.tmp.mp4 sc/$1.mp4; }
still 01-intro intro.png 6
still 02-games games.png 3.5
clip 03-lobby lobby 0.4 8 "LOS JUEGOS" "Elige tu juego y dale PLAY" "Pick your game and hit PLAY"
clip 04-recall recall 4 8 "THE RECALL" "Mira el patrón. Tócalo en orden." "See the pattern. Tap it back in order."
clip 05-recognition recognition 7 9 "THE RECOGNITION" "Mira la jugada. Encuentra qué cambió." "Watch the play. Spot what changed."
clip 06-replay replay 3.5 6 "THE REPLAY" "La cadena crece. No falles ni una." "The chain grows. Don't miss one."
clip 07-fortress fortress 4.5 7 "THE FORTRESS" "Sigue la secuencia. Una más cada ronda." "Follow the sequence. One more every round."
clip 08-reset reset 11.9 8 "THE RESET" "Momentos clutch. Mente fría, ¡adentro!" "Clutch moments. Stay cool, make the shot."
still 09-four four.png 12
still 10-ranks ranks.png 9
still 11-safe safe.png 8
still 12-plans plans.png 13
still 13-event event.png 12
still 14-outro outro.png 10
ls sc/*.mp4 | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.tmp.mp4 && mv video.tmp.mp4 video.mp4
V=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
ffmpeg -v error -y -i video.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af "afade=t=out:st=$(echo "$V-2.5"|bc):d=2.5" -t $V -movflags +faststart hooporia-promo.tmp.mp4 && mv hooporia-promo.tmp.mp4 hooporia-promo.mp4
echo done $V
