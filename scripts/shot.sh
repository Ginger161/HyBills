#!/bin/sh
# usage: shot.sh <name> <query> [w] [h] [wait-ms]
OUT=${SHOTS:-/tmp/hybills-shots}; mkdir -p $OUT
W=${3:-390}; H=${4:-844}; WAIT=${5:-3500}
google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=$W,$H --virtual-time-budget=$WAIT --screenshot=$OUT/$1.png "http://localhost:5179/HyBills/?$2" >/dev/null 2>&1
echo $OUT/$1.png
