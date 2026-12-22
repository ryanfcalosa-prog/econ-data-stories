#!/bin/sh
# Molipedia schedule switch.  sh upload/schedule.sh on | off | pause | resume | status
# on/off install or remove the user timer (2 slots/day: 05:00 and 19:00 WIB).
# pause/resume keep the timer but make every slot upload nothing (file upload/PAUSE).
set -e
D="$(cd "$(dirname "$0")" && pwd)"
U="$HOME/.config/systemd/user"
case "$1" in
  on)  mkdir -p "$U"; cp "$D/systemd/molipedia-upload.service" "$D/systemd/molipedia-upload.timer" "$U/"
       systemctl --user daemon-reload; systemctl --user enable --now molipedia-upload.timer
       systemctl --user list-timers molipedia-upload.timer --no-pager ;;
  off) systemctl --user disable --now molipedia-upload.timer 2>/dev/null || true
       rm -f "$U/molipedia-upload.service" "$U/molipedia-upload.timer"; systemctl --user daemon-reload; echo off ;;
  pause)  touch "$D/PAUSE"; echo paused ;;
  resume) rm -f "$D/PAUSE"; echo resumed ;;
  status) systemctl --user list-timers molipedia-upload.timer --no-pager 2>/dev/null || echo "timer not installed"
          python3 "$D/molipedia_upload.py" status ;;
  *) echo "usage: $0 on|off|pause|resume|status"; exit 2 ;;
esac
