"""Puts the names from the Ko-fi sheet into hosts.txt, between two marker lines. Everything else in the file stays as it is."""
import json, pathlib, sys, urllib.request
START, END = "# from ko-fi, changes by itself, do not edit", "# end of ko-fi"
KEY = {1: "vip", 2: "tier2", 3: "tier3"}

def merge(text, vips):
    lines = text.replace("\r\n", "\n").rstrip("\n").split("\n")
    if START in lines and END in lines and lines.index(START) < lines.index(END):
        lines = lines[:lines.index(START)] + lines[lines.index(END) + 1:]
    while lines and not lines[-1].strip(): lines.pop()
    new = []
    for v in vips:
        name = " ".join(str(v["name"]).split())[:32]
        if name and v["tier"] in KEY: new.append(f"{KEY[v['tier']]}: {name}")
    return "\n".join(lines + (["", START] + new + [END] if new else [])) + "\n"

if __name__ == "__main__":
    here = pathlib.Path(__file__).parent; address = (here / "address.txt").read_text().strip()
    if not address: sys.exit("no address yet, nothing to do") if "--strict" in sys.argv else sys.exit(0)
    with urllib.request.urlopen(address, timeout=60) as r: data = json.load(r)
    if data.get("zenith") != 1: sys.exit("this is not the VIP sheet, leaving the list alone")
    f = here.parent / "hosts.txt"; old = f.read_text(encoding="utf8"); new = merge(old, data["vips"])
    if new != old: f.write_text(new, encoding="utf8"); print("changed")
