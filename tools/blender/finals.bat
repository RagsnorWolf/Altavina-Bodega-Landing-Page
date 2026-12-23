@echo off
setlocal
cd /d "%~dp0\..\.."
if not exist "_qa\render\final" mkdir "_qa\render\final"

echo [batch] start %DATE% %TIME%
call tools\blender\run.bat --mode hero --wine hormiga-negra --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/hormiga-negra-hero.png
echo [batch] hormiga-negra hero done %TIME%

call tools\blender\run.bat --mode hero --wine cota-1180 --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/cota-1180-hero.png
echo [batch] cota-1180 hero done %TIME%

call tools\blender\run.bat --mode hero --wine altavina-malbec --width 420 --height 1260 --samples 22 --threshold 0.06 --yaw 0 --view-height 0.43 --fstop 4.0 --exposure 0.12 --out _qa/render/final/altavina-malbec-hero.png
echo [batch] altavina-malbec hero done %TIME%

call tools\blender\run.bat --mode beauty --set campo --wine hormiga-negra --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/hormiga-negra-beauty.png
echo [batch] hormiga-negra beauty done %TIME%

call tools\blender\run.bat --mode beauty --set campo --wine cota-1180 --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/cota-1180-beauty.png
echo [batch] cota-1180 beauty done %TIME%

call tools\blender\run.bat --mode beauty --set campo --wine altavina-malbec --width 780 --height 1040 --samples 22 --threshold 0.06 --yaw 8 --view-height 0.42 --fstop 2.8 --exposure -0.8 --out _qa/render/final/altavina-malbec-beauty.png
echo [batch] altavina-malbec beauty done %TIME%

call tools\blender\run.bat --mode turntable --wine cota-1180 --width 330 --height 990 --samples 12 --threshold 0.08 --yaw 0 --view-height 0.42 --fstop 4.0 --exposure 0.12 --turntable-frames 11 --turntable-from -30 --turntable-to 31 --turntable-dir _qa/render/final/turntable
echo [batch] turntable done %TIME%
echo [batch] all done %DATE% %TIME%
