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
still 14-outro outro.png 10
ls sc/*.mp4 | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.tmp.mp4 && mv video.tmp.mp4 video.mp4
V=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
ffmpeg -v error -y -i video.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -af "afade=t=out:st=$(echo "$V-2.5"|bc):d=2.5" -t $V -movflags +faststart hooporia-promo.tmp.mp4 && mv hooporia-promo.tmp.mp4 hooporia-promo.mp4
echo done $V
