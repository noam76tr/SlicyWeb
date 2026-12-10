# SlicyWeb SMART SLICER

# DEVELOPER MANUAL

Version: 1.0.0

Status: Approved

Priority: High

---

# Purpose

Tasks that the developer of SlicyWeb does by hand on his own PC, outside the code of the application.

The users of SlicyWeb never do any of these tasks.

Related documents:

- SECURITY_SPEC.md (Profile Repository Signature)
- DATA_SCHEMA.md (Profile Repository Index Signature Schema, Profile Signing Key File)
- DECISIONS.md (ADR-046, decision 156 of PASSATION.md)

---

# Profile Signing Key

Every index.json of the repository slicyweb-profiles is signed (index.json.sig). SlicyWeb checks the signature at each download, automatically and always; the users do nothing (lot 148, ADR-046; one key since decision 156, Q9 A).

## One Key

```text
One key pair only, no backup key
Private key: <user folder>/slicyweb-keys/slicyweb-profiles.key (Windows: C:\Users\<name>\slicyweb-keys\)
Public key: src/constants/ProfileSigningKey.ts, sent to GitHub with the code
The key file is encrypted by its password (scrypt, then AES-256-GCM): without the password it is useless
```

## Backup Copy

```text
After npm run profiles:keygen, copy slicyweb-profiles.key into:
  a folder of your cloud (OneDrive, Google Drive, Dropbox...), or
  your password manager (as an attached file)
Keep the password apart from the copy: never in the same file, folder or note
If the copy is in the password manager, keep the password somewhere else (paper at home, for example)
```

Never:

```text
put the key file or the password into the project folder
send the key file or the password to GitHub
give the key file or the password to anyone, Claude included
```

## Password

```text
12 characters at least; best: 4 or 5 unrelated words, for example "lampe-orange-velo-pluie-42"
Not used anywhere else
Typed at each signature; nothing is shown while typing (one * per character)
Without accents (it may have to be typed on another keyboard)
Written down in one place only, apart from the key file
```

## Make The Key (Once)

```text
npm run profiles:keygen
```

The command asks the password twice, writes the key file and the public key, signs the four index.json of data/ and prepares the folder to publish (Publish below). It refuses to run when the key file already exists or when the application already has a public key.

## Sign A New Version Of The Profiles

```text
npm run profiles:sign
```

The command asks the password, signs data/printers, data/materials, data/filaments and data/templates (index.json.sig next to each index.json) and prepares the folder to publish. It refuses a key that is not the one of the application. Another key file can be given: npm run profiles:sign -- <path of the key file>.

## Publish

```text
Folder: <user folder>/slicyweb-publish/slicyweb-profiles (emptied and filled again by each command)
Drag everything inside this folder to the root of slicyweb-profiles on GitHub (main)
Create the release named by the command (the tag written exactly as in index.json)
```

The folder holds the four index.json.sig, and the index.json and files of each list that differs from main of slicyweb-profiles.

## Lost Key Or Lost Password

```text
1. Take the copy from the cloud or the password manager into <user folder>/slicyweb-keys/
   (with the password, nothing else is needed)
2. If the copy or the password is lost too:
   move the old key file out of <user folder>/slicyweb-keys/ (if it is still there)
   npm run profiles:keygen -- --replace
   send src/constants/ProfileSigningKey.ts to GitHub; the next version of SlicyWeb carries the new key
   publish the folder of the command
```

Until the users install that next version, their SlicyWeb refuses the profiles signed with the new key and keeps the profiles in use (SYNC_004). The users do nothing else: the check stays automatic and always on.

## Stolen Key File

The key file alone is useless without the password. If the password may be known too, do as for a lost password (--replace).
