#!/bin/bash
# Gemini-stilen: alla flikar
set -u
P=se.minklocka.app; A=$P/.MainActivity; OUT=stress-out; mkdir -p $OUT/shots
adb install -r -g app/build/outputs/apk/debug/app-debug.apk
adb logcat -c; adb logcat -v time > $OUT/logcat.txt 2>&1 & LC=$!
start(){ adb shell am start -n $A "$@" >/dev/null 2>&1; }
shot(){ adb exec-out screencap -p > $OUT/shots/$1.png; }
dump(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml $OUT/u_$1.xml >/dev/null 2>&1
  echo "$1: knappar=$(grep -o 'class="android.widget.Button"' $OUT/u_$1.xml | wc -l) flikar=$(grep -o 'class="android.widget.Tab"' $OUT/u_$1.xml | wc -l) valda=$(grep -o 'selected="true"' $OUT/u_$1.xml | wc -l)" >> $OUT/steg.txt; }
start; sleep 30; start --ez demo true --ez notour true; sleep 2
for k in 1 2 3; do start --es jsb64 Zm9yKGxldCBrPTA7azw2O2srKyl7Y29uc3QgYj1bLi4uZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnYnV0dG9uJyldLmZpbmQoeD0+L0hvcHBhIMO2dmVyfFNlbmFyZXxTdMOkbmcvLnRlc3QoeC50ZXh0Q29udGVudCkmJngub2Zmc2V0UGFyZW50KTtpZihiKWIuY2xpY2soKTt9; sleep 2; done
shot g_start
for t in 0 1 2 3 4; do
  start --es stil GEMINI --ei tab $t --ez demo true; sleep 7; shot GEMINI_$t; dump GEMINI_$t
  echo "GEMINI $t lever: $(adb shell pidof $P)" >> $OUT/steg.txt
done
start --es stil GEMINI --ei tab 2; sleep 2; shot GEMINI_moln1; sleep 2; shot GEMINI_moln2; sleep 5; shot GEMINI_moln3
start --es stil GEMINI --ei tab 1 --ez demo true; sleep 1; adb shell input tap 540 330; sleep 1; shot GEMINI_puls; sleep 2; adb shell input tap 900 330; sleep 2; shot GEMINI_vecka
kill $LC 2>/dev/null; grep -A14 "FATAL EXCEPTION" $OUT/logcat.txt > $OUT/krascher.txt; true
