#!/bin/sh
# Molipedia schedule switch.  sh upload/schedule.sh on | off | pause | resume | status
# on/off install or remove the user timers: long video 05:00 WIB, Shorts 08:00 and 23:00 WIB.
# pause/resume keep the timers but make every slot upload nothing (file upload/PAUSE).
set -e
D="$(cd "$(dirname "$0")" && pwd)"
U="$HOME/.config/systemd/user"
T="molipedia-long.timer molipedia-short.timer"
case "$1" in
  on)  mkdir -p "$U"; cp "$D"/systemd/molipedia-upload@.service "$D"/systemd/molipedia-long.timer "$D"/systemd/molipedia-short.timer "$U/"
       systemctl --user daemon-reload; systemctl --user enable --now $T
       systemctl --user list-timers $T --no-pager ;;
  off) systemctl --user disable --now $T molipedia-upload.timer 2>/dev/null || true
       rm -f "$U"/molipedia-upload@.service "$U"/molipedia-long.timer "$U"/molipedia-short.timer \
             "$U"/molipedia-upload.service "$U"/molipedia-upload.timer
       systemctl --user daemon-reload; echo off ;;
  pause)  touch "$D/PAUSE"; echo paused ;;
  resume) rm -f "$D/PAUSE"; echo resumed ;;
  status) systemctl --user list-timers $T --no-pager 2>/dev/null || echo "timers not installed"
          python3 "$D/molipedia_upload.py" status ;;
  *) echo "usage: $0 on|off|pause|resume|status"; exit 2 ;;
esac
