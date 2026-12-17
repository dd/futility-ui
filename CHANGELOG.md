# v0.11.0 (Thu Dec 17 2026)

#### 🚀 Enhancement

- Dev [#81](https://github.com/dd/futility-ui/pull/81) ([@github-actions[bot]](https://github.com/github-actions[bot]) [@dd](https://github.com/dd))

#### Authors: 2

- [@github-actions[bot]](https://github.com/github-actions[bot])
- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.10.1 (Thu Dec 17 2026)

#### 🐛 Bug Fix

- Dev [#80](https://github.com/dd/futility-ui/pull/80) ([@github-actions[bot]](https://github.com/github-actions[bot]) [@dd](https://github.com/dd))

#### Authors: 2

- [@github-actions[bot]](https://github.com/github-actions[bot])
- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.10.0 (Wed Dec 16 2026)

#### 🚀 Enhancement

- Dev [#76](https://github.com/dd/futility-ui/pull/76) ([@dd](https://github.com/dd))
- Dev [#74](https://github.com/dd/futility-ui/pull/74) ([@dd](https://github.com/dd))
- Dev [#72](https://github.com/dd/futility-ui/pull/72) ([@dd](https://github.com/dd))

#### 🐛 Bug Fix

- Dev [#78](https://github.com/dd/futility-ui/pull/78) ([@dd](https://github.com/dd))
- Dev [#77](https://github.com/dd/futility-ui/pull/77) ([@dd](https://github.com/dd))
- Dev [#75](https://github.com/dd/futility-ui/pull/75) ([@github-actions[bot]](https://github.com/github-actions[bot]) [@dd](https://github.com/dd))

#### Authors: 2

- [@github-actions[bot]](https://github.com/github-actions[bot])
- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.9.0 (Sun Dec 13 2026)

#### 🚀 Enhancement

- Release: tree editor, custom tags, and modal imports [#73](https://github.com/dd/futility-ui/pull/73) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.8.0 (Thu Dec 10 2026)

### Release Notes

#### ✨ (select-kit): Add select kit, related widgets, FDropdown improvements and more ([#67](https://github.com/dd/futility-ui/pull/67))

### ⚠️ Breaking

- `FDropdown`, `FTooltip`: prop `trigger` renamed to `openOn`

### Select kit

- New `select-kit`: building blocks for custom selects — `FSelectDropdown`, `FSelectOptions`, `FSelectOption`, `FSelectLabel`, `FSelectArrow`, `FSelectClear` and the `useSelectionModel` / `useListboxNavigation` composables
- New `FSelectCustom` built on top of the kit
- `FSelect` styles moved to the shared kit styles

### FDropdown

- Panel width can match the trigger (`matchTriggerWidth`)
- Configurable closing on outside click
- Panel is limited to the viewport

### Other

- `FInputAutocomplete`: `createLocalHandlers` helper for filtering local options
- Build: CommonJS files now use the `.cjs` extension instead of `.cjs.js`
- Storybook: fixed overlays and iframe theming, added light/dark previews
- CI: npm publishing switched to trusted publishing (OIDC)

---

#### 🚀 Enhancement

- ✨ (select-kit): Add select kit, related widgets, FDropdown improvements and more [#67](https://github.com/dd/futility-ui/pull/67) ([@dd](https://github.com/dd))

#### 🐛 Bug Fix

- 💚 (ci): Pin Playwright tests to Ubuntu 24.04 [#70](https://github.com/dd/futility-ui/pull/70) ([@dd](https://github.com/dd))
- Dev [#69](https://github.com/dd/futility-ui/pull/69) ([@dd](https://github.com/dd))
- Dev [#68](https://github.com/dd/futility-ui/pull/68) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.7.2 (Sun Jul 26 2026)

#### 🐛 Bug Fix

- ✨ (FHeader): Add FHeader component [#66](https://github.com/dd/futility-ui/pull/66) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.7.1 (Sat May 09 2026)

#### 🐛 Bug Fix

- ✨ (FBooleanFlag): Add FBooleanFlag [#65](https://github.com/dd/futility-ui/pull/65) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.7.0 (Sat May 09 2026)

#### 🚀 Enhancement

- ✨ (FFormRow): Add FFormRow component [#43](https://github.com/dd/futility-ui/pull/43) ([@dd](https://github.com/dd))
- ✨ (FSelect): Add FSelect component [#42](https://github.com/dd/futility-ui/pull/42) ([@dd](https://github.com/dd))
- ✨ (FInputAutocomplete): Add FInputAutocomplete component [#40](https://github.com/dd/futility-ui/pull/40) ([@dd](https://github.com/dd))

#### 🐛 Bug Fix

- Dev [#63](https://github.com/dd/futility-ui/pull/63) ([@dd](https://github.com/dd))
- 🩹 (FGenericForm): Update storybook utils [#62](https://github.com/dd/futility-ui/pull/62) ([@dd](https://github.com/dd))
- 🩹 (FGenericForm): Update storybook utils [#61](https://github.com/dd/futility-ui/pull/61) ([@dd](https://github.com/dd))
- 🧑‍💻 (storybook): Add storybook stuff to build [#60](https://github.com/dd/futility-ui/pull/60) ([@dd](https://github.com/dd))
- Dev [#59](https://github.com/dd/futility-ui/pull/59) ([@dd](https://github.com/dd))
- 🩹 (FFormRow): Add FFormRow to index [#58](https://github.com/dd/futility-ui/pull/58) ([@dd](https://github.com/dd))
- ✨ (Styles): Update base styles [#57](https://github.com/dd/futility-ui/pull/57) ([@dd](https://github.com/dd))
- ♻️ (FTabs): Rename FTabContainer -> FTabsContainer [#56](https://github.com/dd/futility-ui/pull/56) ([@dd](https://github.com/dd))
- 🧑‍💻 (FModal): Make pros reactive in useFModal [#55](https://github.com/dd/futility-ui/pull/55) ([@dd](https://github.com/dd))
- ✨ (FTabs): Add tabs components [#54](https://github.com/dd/futility-ui/pull/54) ([@dd](https://github.com/dd))
- ✨ (FModal) Add FModal [#53](https://github.com/dd/futility-ui/pull/53) ([@dd](https://github.com/dd))
- ✨ (FTextarea): Add FTextarea [#52](https://github.com/dd/futility-ui/pull/52) ([@dd](https://github.com/dd))
- ✨ (FInputAutocomplete): Add dd class [#51](https://github.com/dd/futility-ui/pull/51) ([@dd](https://github.com/dd))
- Fixes and updates [#50](https://github.com/dd/futility-ui/pull/50) ([@dd](https://github.com/dd))
- 🩹 (build): Change target browser to fix polyfill for light-dark() [#49](https://github.com/dd/futility-ui/pull/49) ([@dd](https://github.com/dd))
- ✨ Add FDropdown [#48](https://github.com/dd/futility-ui/pull/48) ([@dd](https://github.com/dd))
- Feat/tailwind [#47](https://github.com/dd/futility-ui/pull/47) ([@dd](https://github.com/dd))
- ✨ (FGenericForm): Add FAutocompleteWidget [#46](https://github.com/dd/futility-ui/pull/46) ([@dd](https://github.com/dd))
- 💚 (CI): Fix pnpm versions [#45](https://github.com/dd/futility-ui/pull/45) ([@dd](https://github.com/dd))
- Improve FGenericForm [#44](https://github.com/dd/futility-ui/pull/44) ([@dd](https://github.com/dd))
- 🩹 (build): Fix build with new component [#41](https://github.com/dd/futility-ui/pull/41) ([@dd](https://github.com/dd))
- 🩹 (styles): Fix styles [#39](https://github.com/dd/futility-ui/pull/39) ([@dd](https://github.com/dd))
- Feat/tailwind [#38](https://github.com/dd/futility-ui/pull/38) ([@dd](https://github.com/dd))
- Add usage docs [#37](https://github.com/dd/futility-ui/pull/37) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.6 (Wed Jul 09 2025)

#### 🐛 Bug Fix

- 💄 (FIcon): Added icons and fix styles [#36](https://github.com/dd/futility-ui/pull/36) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.5 (Wed Jul 09 2025)

#### 🐛 Bug Fix

- 💄 (FButton): Update button styles for text + icon [#35](https://github.com/dd/futility-ui/pull/35) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.4 (Wed Jul 09 2025)

#### 🐛 Bug Fix

- ✨ (FIcon): Added more icons [#34](https://github.com/dd/futility-ui/pull/34) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.3 (Wed Jul 09 2025)

#### 🐛 Bug Fix

- ✨ (FIcon): Added more icons [#33](https://github.com/dd/futility-ui/pull/33) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.2 (Tue Jul 08 2025)

#### 🐛 Bug Fix

- 🩹 (FInput): Fix FInput styles [#32](https://github.com/dd/futility-ui/pull/32) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.1 (Tue Jul 08 2025)

#### 🐛 Bug Fix

- 🩹 (FInput): Added ClearButton and ShowPasswordButton to build [#31](https://github.com/dd/futility-ui/pull/31) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.6.0 (Tue Jul 08 2025)

#### 🚀 Enhancement

- Added FControlLabel component [#30](https://github.com/dd/futility-ui/pull/30) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.5.1 (Mon Jul 07 2025)

#### 🐛 Bug Fix

- Fix build and update FStack styles [#29](https://github.com/dd/futility-ui/pull/29) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.5.0 (Mon Jul 07 2025)

#### 🚀 Enhancement

- Added FRadioButton, FStack and more icons [#28](https://github.com/dd/futility-ui/pull/28) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.4.2 (Mon Jul 07 2025)

#### 🐛 Bug Fix

- Added FInput, FSwitch, FCheckbox and more icons [#27](https://github.com/dd/futility-ui/pull/27) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.4.1 (Mon Apr 21 2025)

#### 🐛 Bug Fix

- ✨ (FIcon): Added new icons [#26](https://github.com/dd/futility-ui/pull/26) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.4.0 (Mon Apr 21 2025)

#### 🚀 Enhancement

- Update Button colors [#25](https://github.com/dd/futility-ui/pull/25) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.8 (Fri Apr 18 2025)

#### 🐛 Bug Fix

- Added text button component [#24](https://github.com/dd/futility-ui/pull/24) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.7 (Wed Apr 16 2025)

#### 🐛 Bug Fix

- Add more colors and design to button [#23](https://github.com/dd/futility-ui/pull/23) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.6 (Wed Apr 16 2025)

#### 🐛 Bug Fix

- ♻️ (FButton): Refactor FButton sizes and icon state [#22](https://github.com/dd/futility-ui/pull/22) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.5 (Wed Apr 16 2025)

#### 🐛 Bug Fix

- ⚰️ (styles): Remove using of :where [#21](https://github.com/dd/futility-ui/pull/21) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.4 (Wed Apr 16 2025)

#### 🐛 Bug Fix

- Refactor FButton and docs [#20](https://github.com/dd/futility-ui/pull/20) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.3 (Mon Apr 14 2025)

#### 🐛 Bug Fix

- Update FIcons [#19](https://github.com/dd/futility-ui/pull/19) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.2 (Fri Mar 21 2025)

#### 🐛 Bug Fix

- Deploy 0.3.2 [#18](https://github.com/dd/futility-ui/pull/18) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.1 (Thu Mar 20 2025)

#### 🐛 Bug Fix

- 📄 (license): Change license LGPLv3 -> MPL-2 [#17](https://github.com/dd/futility-ui/pull/17) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.3.0 (Thu Mar 20 2025)

#### 🚀 Enhancement


#### 🐛 Bug Fix

- Dev [#15](https://github.com/dd/futility-ui/pull/15) ([@dd](https://github.com/dd))
- 🔧 (package): Added links to styles [#9](https://github.com/dd/futility-ui/pull/9) ([@dd](https://github.com/dd))
- Dev [#8](https://github.com/dd/futility-ui/pull/8) ([@dd](https://github.com/dd))
- Dev [#6](https://github.com/dd/futility-ui/pull/6) ([@dd](https://github.com/dd))
- 👷 (release): Fix release config [#5](https://github.com/dd/futility-ui/pull/5) ([@dd](https://github.com/dd))
- 👷 (release): Try to change version in next brunch [#4](https://github.com/dd/futility-ui/pull/4) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.5 (Fri Mar 14 2025)

#### 🐛 Bug Fix

- 🐛 (storybook): Fix build storybook [#14](https://github.com/dd/futility-ui/pull/14) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.4 (Fri Mar 14 2025)

#### 🐛 Bug Fix

- 🐛 (storybook): Build? wtf? [#13](https://github.com/dd/futility-ui/pull/13) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.3 (Fri Mar 14 2025)

#### 🐛 Bug Fix

- 🐛 (storybook): Fix again? [#12](https://github.com/dd/futility-ui/pull/12) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.2 (Fri Mar 14 2025)

#### 🐛 Bug Fix

- 🐛 (storybook): Fix storybook build [#11](https://github.com/dd/futility-ui/pull/11) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.1 (Thu Mar 13 2025)

#### 🐛 Bug Fix

- Fix build sprite.svg and usage in FIcon component [#10](https://github.com/dd/futility-ui/pull/10) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.2.0 (Sun Feb 23 2025)

#### 🚀 Enhancement

- Dev [#7](https://github.com/dd/futility-ui/pull/7) ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.1.4 (Sun Feb 23 2025)

#### 🐛 Bug Fix


#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))

---

# v0.1.3 (Mon Feb 17 2025)

#### 🐛 Bug Fix

- first release [#2](https://github.com/dd/futility-ui/pull/2) ([@dd](https://github.com/dd))
- Dev [#1](https://github.com/dd/futility-ui/pull/1) ([@dd](https://github.com/dd))

#### ⚠️ Pushed to `master`

- 🎉 (project): Begin a project ([@dd](https://github.com/dd))

#### Authors: 1

- Dmitry Dobrynin ([@dd](https://github.com/dd))
