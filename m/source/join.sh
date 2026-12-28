set -e
for e in land port; do n=$([ $e = land ] && echo LANDSCAPE || echo PORTRAIT)
ls seg/$e-?-*.mp4 | sed "s#^#file '/home/claude/htrail/#;s#\$#'#" > $e.txt
ffmpeg -v error -y -f concat -safe 0 -i $e.txt -i master.mp4 -map 0:v -map 1:a -c copy -movflags +faststart HOOPORIA-TRAILER-$n-MASTER.mp4
ffmpeg -v error -y -i HOOPORIA-TRAILER-$n-MASTER.mp4 -map 0:v -map 0:a -c:v libx264 -preset slow -crf 22 -maxrate 4M -bufsize 8M -profile:v high -pix_fmt yuv420p -g 60 -c:a copy -movflags +faststart HOOPORIA-TRAILER-$n.mp4
done
