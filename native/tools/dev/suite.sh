#!/bin/sh
# Every rule test, one file after another (10 to 20 minutes):  sh native/tools/dev/suite.sh > suite.txt
cd "$(dirname "$0")/../../.."; for t in tests/*.test.mjs; do echo "== $t"; node --test "$t" 2>&1 | grep -E "^not ok|^# (pass|fail)|error:" | head -40; done; echo finished
