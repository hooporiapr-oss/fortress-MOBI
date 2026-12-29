ffmpeg -v error -y -i mix.wav -af "highpass=f=28,acompressor=threshold=-18dB:ratio=1.7:attack=30:release=250,volume=${1:-5}dB,aresample=192000,alimiter=limit=0.82:level=false:attack=4:release=90,aresample=48000" -c:a pcm_s24le m1.wav
ffmpeg -nostats -i m1.wav -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E " I:| LRA:| Peak:"
