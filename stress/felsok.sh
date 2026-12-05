#!/bin/bash
# Granskning: knappar och flikar för skärmläsare, större tryckytor, ritade ikoner i hälsoguiden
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
for s in MATERIAL COCKPIT NORRSKEN LCD KLADD RADAR; do
  start --es stil $s --ei tab 1 --ez demo true; sleep 6; shot ${s}_1; dump ${s}_1
  start --ei tab 2; sleep 6; shot ${s}_2
  start --ei tab 10; sleep 4; shot ${s}_g10
  adb shell input keyevent 4; sleep 2
  echo "$s lever: $(adb shell pidof $P)" >> $OUT/steg.txt
done
kill $LC 2>/dev/null; grep -A14 "FATAL EXCEPTION" $OUT/logcat.txt > $OUT/krascher.txt; true
