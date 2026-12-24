#!/usr/bin/env python3
"""Print wall-clock elapsed time between timezone-aware ISO-8601 timestamps."""
import argparse
from datetime import datetime, timezone

def instant(value):
    try:
        dt = datetime.fromisoformat(value[:-1] + "+00:00" if value.endswith("Z") else value)
    except ValueError as e:
        raise argparse.ArgumentTypeError("Use ISO date and time with timezone offset.") from e
    if dt.utcoffset() is None:
        raise argparse.ArgumentTypeError("Timezone offset required (e.g. +08:00 or Z).")
    return dt.astimezone(timezone.utc)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("start", type=instant)
    p.add_argument("end", type=instant)
    args = p.parse_args()
    delta = args.end - args.start
    if delta.days < 0:
        p.error("End precedes start.")
    elapsed = delta.days * 86400 + delta.seconds
    h, rem = divmod(elapsed, 3600)
    m, s = divmod(rem, 60)
    suffix = (".%06d" % delta.microseconds).rstrip("0") if delta.microseconds else ""
    print(f"{h:02d}:{m:02d}:{s:02d}{suffix} ({elapsed}{suffix} s)")

if __name__ == "__main__":
    main()
