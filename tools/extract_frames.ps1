New-Item -ItemType Directory -Force scratch/footage, scratch/frames/v1, scratch/frames/v2 | Out-Null
yt-dlp -o "scratch/footage/v1.mp4" "https://x.com/Hemi137/status/2078213556382703924"
yt-dlp -o "scratch/footage/v2.mp4" "https://x.com/Hemi137/status/2076968421179146593"
ffmpeg -i scratch/footage/v1.mp4 -vsync 0 "scratch/frames/v1/f_%04d.png"
ffmpeg -i scratch/footage/v2.mp4 -vsync 0 "scratch/frames/v2/f_%04d.png"
