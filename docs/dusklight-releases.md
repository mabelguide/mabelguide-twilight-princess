# Taking in a new Dusklight release

Each release needs a row in `plugin/twilight-princess/dusklight/builds.ts`. Until it has one it isn't read.
Between 2.0.3 and 2.0.4 every global moved and no struct offset did.

1. Download the Linux and Windows archives from the project's own releases, each into a new empty
   folder, and compare their sha256 with the ones GitHub lists. Run nothing from them.
2. **Build ids and globals.** Both programs carry a symbol table of their own (`SYMGEN`). Look up four names:
   `g_dComIfG_gameInfo`, `dStage_roomControl_c::mStayNo`, `g_GameModeManager` and `g_Counter`, and take
   the ELF's GNU build id or the PE's CodeView GUID. The app knows a Windows program by the 16 bytes as they lie
   in its file, where the GUID's first three numbers are little-endian: `93cdde89-62e8-4e84-…` is `89decd93e862844e…`.
   Read it with the core's own PE reader, never from the printed GUID. Save the output as `fixtures/symbols-<version>-<os>.txt`.
3. **Linux offsets.** Compile the probe against the headers at the release's tag, with the release's own
   compiler settings, and print `offsetof` of every field `builds.ts` names: `fixtures/offsets-<version>-linux.txt`.
4. **Windows offsets.** They need the debug file (PDB) of the project's CI run for the tag: take it while the
   run keeps its files (three months). Check its GUID is the release's, then dump the structs' layouts:
   `fixtures/layouts-<version>-windows.txt`. With no PDB, leave the Windows build out.
5. Add the rows to `builds.ts` and to `plugin/manifest.json`. `builds.test.ts` fails until every number
   agrees with the files above.
6. Run it once on Linux: the title reads as the title, and a chest opened in a dungeon ticks its pin.

The scripts for 2 to 4 (`symdb.py`, `probe_dusk3.cpp`, `pdb_layout.py`) are the maintainer's, outside the repo for now.
