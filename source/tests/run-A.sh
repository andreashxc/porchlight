#!/usr/bin/env bash
set -eu
A="$PWD"
B="$A/porchlight-0.5.3-rc1.fwsc"
O="$A/rollback/porchlight-0.5.2-rc1.fwsc"
export A B O TIMING=1
mkdir -p reports/{base,lcd}
cd reports
testone(){
 local tag=$1;shift
 if test -f "$A/reports/$tag.fail";then mv "$A/reports/$tag.fail" "$A/reports/$tag.previous"; fi
 if "$@" >"$A/reports/$tag.log" 2>&1; then echo "ok $tag";else echo "FAILED $tag";tail -12 "$A/reports/$tag.log";touch "$A/reports/$tag.fail";fi
}
export -f testone
export N="$A/tests"
( cd lcd; testone motion env MOVIE=1 node "$N/motion.cjs" "$B"; testone view node "$N/view.cjs" "$B" ) &
( testone load240 node "$N/load.cjs" "$B" 240; testone load360 node "$N/load.cjs" "$B" 360; testone puya node "$N/load.cjs" "$B" 240 p25q80 ) &
( testone keys node "$N/keys.cjs" "$B";testone pairs node "$N/pairs.cjs" "$O" "$B";testone power node "$N/power.cjs" "$O" "$B" ) &
( for offset in 0 41 83 167; do testone stress$offset env OFFSET=$offset node "$N/pressure-A.cjs" "$B" 240;done ) &
( testone art node "$N/styles-A.cjs" "$B";testone audio node "$N/audio.cjs" "$B" 240 ) &
( testone stable node "$N/cover-A.cjs" "$B" 240; testone oldstress node "$N/pressure.cjs" "$O" 240; ) &
( cd lcd; testone focus node "$N/focus.cjs" "$B" ) &
wait
if compgen -G '*.fail' >/dev/null;then exit 1;fi
