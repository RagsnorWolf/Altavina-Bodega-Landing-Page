@echo off
setlocal
cd /d "%~dp0\..\.."
if not exist "_qa\render\final" mkdir "_qa\render\final"

echo [batch-v6] start %DATE% %TIME%
call tools\blender\run.bat --mode hero --wine cima-1210 --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/cima-1210-hero.png
echo [batch-v6] cima-1210 hero done %TIME%
call tools\blender\run.bat --mode hero --wine pedernal --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/pedernal-hero.png
echo [batch-v6] pedernal hero done %TIME%
call tools\blender\run.bat --mode hero --wine noche-alta --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/noche-alta-hero.png
echo [batch-v6] noche-alta hero done %TIME%

call tools\blender\run.bat --mode beauty --set campo --wine cima-1210 --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/cima-1210-beauty.png
echo [batch-v6] cima-1210 beauty done %TIME%
call tools\blender\run.bat --mode beauty --set campo --wine hormiga-negra --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/hormiga-negra-beauty.png
echo [batch-v6] hormiga-negra beauty done %TIME%
call tools\blender\run.bat --mode beauty --set campo --wine pedernal --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/pedernal-beauty.png
echo [batch-v6] pedernal beauty done %TIME%
call tools\blender\run.bat --mode beauty --set campo --wine noche-alta --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/noche-alta-beauty.png
echo [batch-v6] noche-alta beauty done %TIME%
call tools\blender\run.bat --mode beauty --set campo --wine cota-1180 --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/cota-1180-beauty.png
echo [batch-v6] cota-1180 beauty done %TIME%
call tools\blender\run.bat --mode beauty --set campo --wine altavina-malbec --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/altavina-malbec-beauty.png
echo [batch-v6] altavina-malbec beauty done %TIME%
echo [batch-v6] all done %DATE% %TIME%
