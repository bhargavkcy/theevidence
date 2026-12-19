#!/usr/bin/env bash
# Installs mira.apk on the running emulator, opens it twice and fails if it crashes.
# Findings are printed as annotations so they can be read from the run page.
set -u
PKG=app.mira.journal
say() { printf '::%s title=%s::%s\n' "$1" "$2" "$(printf '%s' "$3" | head -c 3500 | sed 's/%/%25/g' | sed ':a;N;$!ba;s/\r//g;s/\n/%0A/g')"; }
adb install -r mira.apk || { say error install "APK did not install"; exit 1; }
bad=0
for round in 1 2; do
  adb logcat -c; adb logcat -b crash -c
  adb shell am force-stop $PKG
  adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 >/dev/null
  sleep 25
  pid=$(adb shell pidof $PKG | tr -d '\r')
  crash=$(adb logcat -b crash -d -v brief | head -60)
  js=$(adb logcat -d -v brief | grep -E 'ReactNativeJS|AndroidRuntime|FATAL|SoLoader|ExpoModules|libc  ' | head -50)
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  ui=$(adb shell cat /sdcard/ui.xml | grep -oE '(text|content-desc)="[^"]+"' | sort -u | head -40)
  adb exec-out screencap -p > "screen-$round.png"
  say notice "open $round: process" "pid=${pid:-NONE}"
  say notice "open $round: on screen" "$ui"
  [ -n "$js" ] && say warning "open $round: log" "$js"
  if [ -z "$pid" ] || [ -n "$crash" ]; then say error "open $round: CRASH" "${crash:-process gone}"; bad=1; fi
done
exit $bad
