# ZENITH hosts

Who may host and who is VIP in the VRChat world ZENITH. The world reads [hosts.txt](hosts.txt) when you join and again every few minutes, so nothing has to be uploaded for a new name.

## Add somebody

Open `hosts.txt`, click the pencil, add a line, click **Commit changes**. It can take around ten minutes until the world sees it.

```
group: Name of the group
host: Their VRChat name
host: Second host

vip: VRChat name
tier2: VRChat name
tier3: VRChat name
```

- `group:` starts a group. Every `host:` below it may run a night for that group.
- `vip:` lounge, effects and halo.
- `tier2:` everything a VIP has, plus the pens, a halo colour and the name on the wall.
- `tier3:` everything from tier 2, plus the penthouse key, the frozen rain and a star.
- Use the exact VRChat display name. Capital letters do not matter.

Everybody can read this file, so only write names in it.

## VIPs from Ko-fi, by themselves

Someone joins a tier on Ko-fi and writes their VRChat name in the message. Ko-fi tells a private Google Sheet, and every ten minutes or so GitHub copies the names into `hosts.txt`, between the two `ko-fi` marker lines. When a monthly payment is more than four days late, the name leaves the list again. Emails and payments stay in the sheet. Only VRChat names and tiers come here.

Setup, once:

1. Make a new Google Sheet, then Extensions > Apps Script. Paste [kofi/Code.gs](kofi/Code.gs). In Project Settings tick "Show appsscript.json" and paste [kofi/appsscript.json](kofi/appsscript.json).
2. Project Settings > Script properties: add `KOFI_TOKEN` with the verification token from Ko-fi (More > API > Webhooks > Advanced). Keep it secret, never put it in this repository.
3. Run `setup` once and allow what it asks for.
4. Deploy > New deployment > Web app, run as you, access for anyone. Copy the address that ends in `/exec`.
5. Paste that address into Ko-fi's webhook field, and into [kofi/address.txt](kofi/address.txt).

Wrote no name, or a long letter? You get an email. Type the name into the first column of the sheet. You can also change "Paid until" by hand.
