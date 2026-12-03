# Admin Panel Controls & Buttons Inventory (`BUTTONS.md`)

Every static button, input, select, and modal control in `xk92m-manage/index.html` uses delegated `data-action` dispatch or delegated framework listeners with zero inline `onclick`/`onchange`/`onerror` handlers.

| Tab / Context | Control | Element ID | Handler / Action | Purpose | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `global/header` | button: Diagnostics විවෘත කරන්න | `diag-alert-open-btn` | `open-diagnostics` | Opens Diagnostics & Automated Self-Test modal | **fixed** |
| `global/header` | button: 🔓 Set Vault Passphrase | `btn-vault-status` | `open-vault-modal` | Opens Web Crypto AES-GCM Passphrase Vault modal | **works** |
| `global/header` | button: 🔒 Lock | `btn-vault-lock-now` | `vault-lock` | Immediately locks Passphrase Vault and clears in-memory token | **works** |
| `global/header` | button: 📖 වදන් මාලාව (Glossary) | `btn-glossary-top` | `glossary-open` | Opens trilingual Admin Glossary modal | **works** |
| `global/header` | button: ඉවත් වන්න (ටෝකනය මකන්න) | `btn-logout` | `logout` | Clears session token and repository credentials | **works** |
| `global/header` | button: සිංහල | `-` | `si` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: English | `-` | `en` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: தமிழ் | `-` | `ta` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🔓 Unlock Vault | `-` | `open-vault-modal` | Opens Web Crypto AES-GCM Passphrase Vault modal | **works** |
| `global/header` | button: සම්බන්ධ වන්න | `btn-connect` | `connect` | Connects browser session to GitHub Contents API | **works** |
| `global/header` | button: 👁️ Browse Offline (Read-Only Demo) | `btn-browse-offline` | `browse-offline` | Opens admin editor in read-only offline demo mode | **fixed** |
| `global/header` | button: 🟢 ආපසු සරල ප්‍රකාරයට | `btn-toggle-mode` | `toggle-mode` | Toggles between Simple Mode and Advanced Mode | **works** |
| `global/header` | button: 🚀 🚀 ආරම්භක පියවර (Dashboard) | `-` | `dashboard` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📰 📰 පුවත් සහ සිදුවීම් (News) | `-` | `news` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📌 📌 නිවේදන (Notices) | `-` | `notices` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📅 📅 දින දර්ශනය (Events) | `-` | `events` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🖼️ 🖼️ ඡායාරූප (Gallery) | `-` | `gallery` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📥 📥 ලේඛන බාගැනීම් (PDFs) | `-` | `downloads` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📄 📄 අභිරුචි පිටු (Pages) | `-` | `custom-pages` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: ⚙️ ⚙️ පාසල් තොරතුරු (Settings) | `-` | `settings` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🧠 🧠 පාසල් දැනුම සහ AI සහයක (Knowledge) | `-` | `knowledge` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📋 📋 අවශ්‍ය තොරතුරු (Information Needed) | `-` | `info-needs` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📋 📋 අයදුම්පත් (Applications) | `-` | `applications` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 👁️ 👁️ වෙබ් අඩවි පෙරදසුන (Preview) | `-` | `preview` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📖 📖 ගුරු අත්පොත (User Guide) | `-` | `guide` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📝 📝 පිටු පෙළ (Page Text) | `-` | `pages` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🧭 🧭 ප්‍රධාන මෙනුව (Menu) | `-` | `menu` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📜 📜 වෙනස්කම් ඉතිහාසය (History) | `-` | `history` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 💻 💻 කේත සකසනය (Code) | `-` | `code` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🎨 🎨 තේමාව (Theme) | `-` | `theme` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 📦 📦 ආනයනය (Import) | `-` | `import` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🤖 🤖 සහයක පැතිකඩ (Assistant Profile) | `-` | `asst-profile` | Switches active panel or language or triggers header action | **works** |
| `global/header` | button: 🕒 🕒 ක්‍රියාකාරකම් සහ Undo (Activity) | `-` | `activity` | Switches active panel or language or triggers header action | **works** |
| `dashboard` | button: 🔄 නැවත පරීක්ෂා කරන්න | `db-refresh-btn` | `dash-refresh` | Re-evaluates 10-point Start Here setup checklist | **works** |
| `dashboard` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `dashboard` | button: Set Vault Passphrase → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Fill Details → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Upload Crest → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Provide Message → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Edit Contacts → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Add Links → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: ✓ Manage News → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: ✓ View Photos → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: ✓ Form Linked → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `dashboard` | button: Translate Content → | `-` | `dash-item-jump` | Triggers dash-item-jump in dashboard | **works** |
| `news` | button: + Add news item | `news-add` | `news-add` | Adds a new trilingual news item draft | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | button: Delete this item | `-` | `news-del` | Triggers news-del in news | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | button: Delete this item | `-` | `news-del` | Triggers news-del in news | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `news` | button: Delete this item | `-` | `news-del` | Triggers news-del in news | **works** |
| `news` | button: Save all changes to website | `news-save` | `news-save` | Uploads pending compressed images and saves content/news-items.json | **works** |
| `gallery` | button: + Add photo | `gallery-add` | `gallery-add` | Adds a new gallery photo entry | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | button: Delete this photo | `-` | `gallery-del` | Triggers gallery-del in gallery | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | button: Delete this photo | `-` | `gallery-del` | Triggers gallery-del in gallery | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | button: Delete this photo | `-` | `gallery-del` | Triggers gallery-del in gallery | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | button: Delete this photo | `-` | `gallery-del` | Triggers gallery-del in gallery | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `gallery` | button: Delete this photo | `-` | `gallery-del` | Triggers gallery-del in gallery | **works** |
| `gallery` | button: Save all changes to website | `gallery-save` | `gallery-save` | Compresses and uploads gallery photos + content/gallery-items.json | **works** |
| `downloads` | input: pdf-file | `pdf-file` | listener:`#pdf-file` | File/checkbox input (pdf-file) | **works** |
| `downloads` | button: Upload & Add to Academic page | `pdf-upload` | `pdf-upload` | Uploads PDF binary and updates content/downloads/index.json and academic.json | **works** |
| `downloads` | button: Remove Link | `-` | `downloads-remove` | Triggers downloads-remove in downloads | **works** |
| `downloads` | button: Remove Link | `-` | `downloads-remove` | Triggers downloads-remove in downloads | **works** |
| `downloads` | button: Remove Link | `-` | `downloads-remove` | Triggers downloads-remove in downloads | **works** |
| `downloads` | button: Remove Link | `-` | `downloads-remove` | Triggers downloads-remove in downloads | **works** |
| `downloads` | button: Remove Link | `-` | `downloads-remove` | Triggers downloads-remove in downloads | **works** |
| `notices` | button: + Add notice | `notices-add` | `notices-add` | Adds a new trilingual notice draft | **works** |
| `notices` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `notices` | button: Delete this notice | `-` | `notices-del` | Triggers notices-del in notices | **works** |
| `notices` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `notices` | button: Delete this notice | `-` | `notices-del` | Triggers notices-del in notices | **works** |
| `notices` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `notices` | button: Delete this notice | `-` | `notices-del` | Triggers notices-del in notices | **works** |
| `notices` | input: - | `-` | listener:`#-` | File/checkbox input (-) | **works** |
| `notices` | button: Delete this notice | `-` | `notices-del` | Triggers notices-del in notices | **works** |
| `notices` | button: Save all changes to website | `notices-save` | `notices-save` | Saves content/notices.json with confirmation | **works** |
| `events` | button: + Add event | `events-add` | `events-add` | Adds a new trilingual school event draft | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Delete this event | `-` | `events-del` | Triggers events-del in events | **works** |
| `events` | button: Save all changes to website | `events-save` | `events-save` | Saves content/events.json with confirmation | **works** |
| `custom-pages` | button: 🔄 Refresh | `cpages-refresh` | `cpages-refresh` | Reloads custom pages index | **works** |
| `custom-pages` | button: + New Page | `cpages-new-btn` | `cpages-new-open` | Opens New Custom Page drawer | **works** |
| `custom-pages` | input: cpages-new-published | `cpages-new-published` | listener:`#cpages-new-published` | File/checkbox input (cpages-new-published) | **works** |
| `custom-pages` | button: Create Page & Open Editor | `cpages-create-confirm` | `cpages-create-confirm` | Validates slug and creates new custom page JSON | **works** |
| `custom-pages` | button: Cancel | `cpages-create-cancel` | `cpages-create-cancel` | Closes New Custom Page drawer | **works** |
| `custom-pages` | button: ✏️ Edit Blocks | `-` | `cpages-edit-page` | Triggers cpages-edit-page in custom-pages | **works** |
| `custom-pages` | button: 👁️ Preview | `-` | `cpages-preview-page` | Triggers cpages-preview-page in custom-pages | **works** |
| `custom-pages` | button: Publish | `-` | `cpages-toggle-page` | Triggers cpages-toggle-page in custom-pages | **works** |
| `custom-pages` | button: 🗑️ Delete | `-` | `cpages-delete-page` | Triggers cpages-delete-page in custom-pages | **works** |
| `custom-pages` | button: ← Back to Pages | `cpages-back-btn` | `cpages-back` | Returns from block editor to custom pages list | **works** |
| `custom-pages` | button: 👁️ Preview (Draft) | `cpages-preview-btn` | `cpages-editor-preview` | Saves draft and previews custom page in new tab | **works** |
| `custom-pages` | button: Status: Draft | `cpages-pub-toggle-btn` | `cpages-editor-pub-toggle` | Toggles draft vs published status | **works** |
| `custom-pages` | button: 💾 Save & Publish | `cpages-save-btn` | `cpages-save` | Commits custom page JSON and updates index | **works** |
| `custom-pages` | button: Heading | `-` | `heading` | Triggers heading in custom-pages | **works** |
| `custom-pages` | button: Text (Paragraphs) | `-` | `text` | Triggers text in custom-pages | **works** |
| `custom-pages` | button: Image | `-` | `image` | Triggers image in custom-pages | **works** |
| `custom-pages` | button: Gallery (Photos) | `-` | `gallery` | Triggers gallery in custom-pages | **works** |
| `custom-pages` | button: Cards (Grid) | `-` | `cards` | Triggers cards in custom-pages | **works** |
| `custom-pages` | button: Table | `-` | `table` | Triggers table in custom-pages | **works** |
| `custom-pages` | button: Links / Downloads | `-` | `links` | Triggers links in custom-pages | **works** |
| `custom-pages` | button: Embed (Video/Map) | `-` | `embed` | Triggers embed in custom-pages | **works** |
| `menu` | button: 🔄 Refresh | `menu-refresh-btn` | `menu-refresh` | Reloads navigation items from content/menu.json | **works** |
| `menu` | button: + Add Top Link | `menu-add-link-btn` | `menu-add-link` | Opens modal to add top-level navigation link | **works** |
| `menu` | button: + Add Dropdown Group | `menu-add-group-btn` | `menu-add-group` | Opens modal to add dropdown navigation group | **works** |
| `menu` | button: 💾 Save Menu | `menu-save-btn` | `menu-save` | Validates mandatory Home link and commits content/menu.json | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide Group | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit Group | `-` | `menu-group-edit` | Triggers menu-group-edit in menu | **works** |
| `menu` | button: 🗑️ Delete Group | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: ▼ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-child-toggle` | Triggers menu-child-toggle in menu | **works** |
| `menu` | button: ✏️ | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-child-del` | Triggers menu-child-del in menu | **works** |
| `menu` | button: ▲ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: ▼ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-child-toggle` | Triggers menu-child-toggle in menu | **works** |
| `menu` | button: ✏️ | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-child-del` | Triggers menu-child-del in menu | **works** |
| `menu` | button: ▲ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: ▼ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-child-toggle` | Triggers menu-child-toggle in menu | **works** |
| `menu` | button: ✏️ | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-child-del` | Triggers menu-child-del in menu | **works** |
| `menu` | button: + Add Link to this Group | `-` | `menu-child-add` | Triggers menu-child-add in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ Up | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: ▼ Down | `-` | `menu-top-move` | Triggers menu-top-move in menu | **works** |
| `menu` | button: Hide Group | `-` | `menu-top-toggle` | Triggers menu-top-toggle in menu | **works** |
| `menu` | button: ✏️ Edit Group | `-` | `menu-group-edit` | Triggers menu-group-edit in menu | **works** |
| `menu` | button: 🗑️ Delete Group | `-` | `menu-top-del` | Triggers menu-top-del in menu | **works** |
| `menu` | button: ▲ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: ▼ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-child-toggle` | Triggers menu-child-toggle in menu | **works** |
| `menu` | button: ✏️ | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-child-del` | Triggers menu-child-del in menu | **works** |
| `menu` | button: ▲ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: ▼ | `-` | `menu-child-move` | Triggers menu-child-move in menu | **works** |
| `menu` | button: Hide | `-` | `menu-child-toggle` | Triggers menu-child-toggle in menu | **works** |
| `menu` | button: ✏️ | `-` | `menu-item-edit` | Triggers menu-item-edit in menu | **works** |
| `menu` | button: 🗑️ | `-` | `menu-child-del` | Triggers menu-child-del in menu | **works** |
| `menu` | button: + Add Link to this Group | `-` | `menu-child-add` | Triggers menu-child-add in menu | **works** |
| `settings` | button: 🔄 Refresh | `settings-refresh-btn` | `settings-refresh` | Reloads content/settings.json and populates form | **works** |
| `settings` | button: 💾 Save Settings | `settings-save-btn` | `settings-save` | Validates URLs, Admissions Form & entry IDs, saves content/settings.json | **works** |
| `settings` | button: 🗺️ Regenerate sitemap.xml | `set-sitemap-regen-btn` | `settings-regen-sitemap` | Generates sitemap.xml from siteBaseUrl & published custom pages and commits | **fixed** |
| `settings` | button: 💾 Save Site Settings | `settings-save-bottom-btn` | `settings-save` | Validates URLs, Admissions Form & entry IDs, saves content/settings.json | **works** |
| `pages` | select: Shared (menu, footer, header) Home page About Us p | `pages-select` | listener:`#pages-select` | Selection input (pages-select) | **works** |
| `pages` | button: Save changes to website | `pages-save` | `pages-save` | Commits edited static page JSON file | **works** |
| `applications` | button: 🔄 Refresh Data | `apps-refresh` | `apps-refresh` | Fetches and parses read-only applications CSV | **works** |
| `applications` | button: Save Link | `apps-save-url` | `apps-save-url` | Saves Google Sheet CSV publish URL to localStorage | **works** |
| `code` | button: + New File | `code-new-btn` | `code-new-toggle` | Toggles New File creation drawer | **works** |
| `code` | button: 🔄 Refresh File List | `code-refresh-tree` | `code-refresh-tree` | Reloads repository file tree from GitHub | **works** |
| `code` | select: Standard HTML Page JSON Data Object CSS Stylesheet | `code-new-template` | listener:`#code-new-template` | Selection input (code-new-template) | **works** |
| `code` | button: Create & Open in Editor | `code-new-confirm` | `code-new-confirm` | Opens newly created template file in code editor | **works** |
| `code` | button: Cancel | `code-new-cancel` | `code-new-cancel` | Hides New File creation drawer | **works** |
| `code` | button: htmladmissions.html14.6 KB | `-` | `code-open-file` | Triggers code-open-file in code | **works** |
| `code` | button: jsoncontent/settings.json1.8 KB | `-` | `code-open-file` | Triggers code-open-file in code | **works** |
| `code` | button: csscss/style.css17.6 KB | `-` | `code-open-file` | Triggers code-open-file in code | **works** |
| `code` | button: htmlindex.html11.7 KB | `-` | `code-open-file` | Triggers code-open-file in code | **works** |
| `code` | button: htmlxk92m-manage/index.html39.1 KB | `-` | `code-open-file` | Triggers code-open-file in code | **works** |
| `code` | button: 🔄 Reload | `code-reload` | `code-reload` | Reloads selected repository file from GitHub | **works** |
| `code` | button: 💾 Commit & Save File | `code-save-btn` | `code-save` | Validates path safety and commits file to GitHub | **works** |
| `theme` | button: 🔄 Reset / Reload from CSS | `theme-reload` | `theme-reload` | Loads :root CSS variables from css/style.css | **works** |
| `theme` | button: 💾 Save & Publish Theme Colors | `theme-save-btn` | `theme-save` | Writes updated :root CSS variables back to css/style.css | **works** |
| `import` | button: ⬇️ Export / Offline copy (Download ZIP) | `btn-export-zip` | `import-export-zip` | Triggers browser download of repository archive ZIP | **works** |
| `import` | input: import-folder-input | `import-folder-input` | listener:`#import-folder-input` | File/checkbox input (import-folder-input) | **works** |
| `import` | input: import-files-input | `import-files-input` | listener:`#import-files-input` | File/checkbox input (import-files-input) | **works** |
| `import` | button: Clear Selection | `import-clear-btn` | `import-clear` | Clears staged import files | **works** |
| `import` | input: import-delete-missing | `import-delete-missing` | listener:`#import-delete-missing` | File/checkbox input (import-delete-missing) | **works** |
| `import` | button: 🚀 Review & Commit Import to GitHub | `import-commit-btn` | `import-commit` | Opens Import confirmation modal | **works** |
| `import` | button: 🔄 Refresh Backups | `backup-refresh-btn` | `backup-refresh` | Reloads backup-* branches list | **works** |
| `history` | select: Main Stylesheet & Theme (css/style.css) Home Page  | `history-select` | listener:`#history-select` | Selection input (history-select) | **works** |
| `history` | button: Load history | `history-load` | `history-load` | Loads commit history for selected file | **works** |
| `history` | button: Restore this version | `-` | `history-restore` | Triggers history-restore in history | **works** |
| `history` | button: 🔄 Refresh Backups | `history-backup-refresh` | `backup-refresh` | Reloads backup-* branches list | **works** |
| `knowledge` | button: ⚙️ සහයක සැකසුම් | `know-asst-config-btn` | `know-asst-config-open` | Opens Assistant config modal | **works** |
| `knowledge` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `knowledge` | button: 📝 පියවරෙන් පියවර ප්‍රශ්න (Guided Mode) | `know-tab-guided` | `know-tab-guided` | Switches Knowledge tab to Guided Stepper mode | **works** |
| `knowledge` | button: 🤖 AI සහයක සම්මුඛ සාකච්ඡාව (Interview Mode) | `know-tab-interview` | `know-tab-interview` | Switches Knowledge tab to AI Interview mode | **works** |
| `knowledge` | button: 📚 සියලුම අංශ (All Sections) | `know-tab-all` | `know-tab-all` | Switches Knowledge tab to All Sections view | **works** |
| `knowledge` | button: 💡 අත්හදා බලන්න (Try It) | `know-tab-try` | `know-tab-try` | Switches Knowledge tab to Try-It prompt previews | **works** |
| `knowledge` | button: ← පෙර | `guided-prev-btn` | `guided-prev` | Moves to previous guided knowledge section | **works** |
| `knowledge` | button: මඟහරින්න (Skip) | `guided-skip-btn` | `guided-skip` | Advances past current guided section without saving | **works** |
| `knowledge` | button: 💾 පිළිතුර සුරකින්න | `guided-save-btn` | `guided-save` | Saves guided knowledge entry to content/ai-knowledge.json | **works** |
| `knowledge` | button: ඊළඟ → | `guided-next-btn` | `guided-next` | Moves to next guided knowledge section | **works** |
| `knowledge` | button: 🔑 API Key සැකසුම | `interview-apikey-btn` | `interview-apikey` | Opens Gemini API key modal | **works** |
| `knowledge` | button: යවන්න | `interview-send-btn` | `interview-send` | Sends interview response to update knowledge draft | **works** |
| `knowledge` | button: වසන්න | `try-dismiss-btn` | `know-try-dismiss` | Closes Try-It draft preview box | **works** |
| `knowledge` | button: 🔍 Review Proposed Diff | `ai-propose-btn` | `ai-propose-diff` | Validates path against xk92m-manage/.. rules and opens Diff Review modal | **fixed** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `knowledge` | button: ✏️ සංස්කරණය | `-` | `know-edit-sec` | Triggers know-edit-sec in knowledge | **works** |
| `activity` | button: 🔄 නැවත පූරණය | `act-refresh-btn` | `act-refresh` | Loads recent repository commits from GitHub | **fixed** |
| `activity` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `activity` | button: ↺ පෙර තත්ත්වයට ගන්න (Undo) | `-` | listener:`#-` | Triggers - in activity | **works** |
| `preview` | select: මුල් පිටුව (Home - index.html) පාසල ගැන (About Us  | `preview-page-select` | listener:`#preview-page-select` | Selection input (preview-page-select) | **works** |
| `preview` | button: 🔄 නැවුම් කරන්න | `preview-reload-btn` | `preview-reload` | Reloads preview iframe | **fixed** |
| `preview` | button: ↗️ නව ටැබයකින් | `preview-newtab-btn` | `preview-newtab` | Opens selected public page in a new tab via anchor | **fixed** |
| `preview` | button: 📱 දුරකථන (375px) | `-` | `preview-width` | Switches responsive preview frame width (375px / 768px / 100%) | **fixed** |
| `preview` | button: 📱 ටැබ්ලට් (768px) | `-` | `preview-width` | Switches responsive preview frame width (375px / 768px / 100%) | **fixed** |
| `preview` | button: 💻 පරිගණක (Desktop) | `-` | `preview-width` | Switches responsive preview frame width (375px / 768px / 100%) | **fixed** |
| `guide` | button: 🖨️ මුද්‍රණය කරන්න (Print Guide) | `guide-print-btn` | `guide-print` | Opens browser print dialog for Teacher User Guide | **fixed** |
| `guide` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `info-needs` | button: 🖨️ මුද්‍රණ පත්‍රිකාව (Print Sheet) | `btn-print-info-sheet` | `info-print` | Formats and prints department collection sheets | **works** |
| `info-needs` | button: 📥 CSV බාගන්න | `btn-download-info-csv` | `info-csv` | Exports missing/complete items checklist as UTF-8 CSV | **works** |
| `info-needs` | button: 🔄 පරීක්ෂා කරන්න | `btn-refresh-info-needs` | `info-refresh` | Re-scans content JSON files to update Information Needed progress | **works** |
| `info-needs` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `info-needs` | button: සියල්ල (All) | `-` | `info-filter` | Filters items by All / Missing / Complete | **fixed** |
| `info-needs` | button: ⚠️ අඩුපාඩු (Missing) | `-` | `info-filter` | Filters items by All / Missing / Complete | **fixed** |
| `info-needs` | button: ✅ සම්පූර්ණයි (Complete) | `-` | `info-filter` | Filters items by All / Missing / Complete | **fixed** |
| `info-needs` | select: සියලුම අංශ (All Departments) විදුහල්පති කාර්යාලය ( | `info-owner-select` | listener:`#info-owner-select` | Selection input (info-owner-select) | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✏️ Edit Answer | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✏️ Edit Answer | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✏️ Edit Answer | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✏️ Edit Answer | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `info-needs` | button: ✍️ තොරතුරු ඇතුළත් කරන්න | `-` | `info-provide-open` | Triggers info-provide-open in info-needs | **works** |
| `asst-profile` | button: 💾 සුරකින්න (Save Profile) | `btn-save-asst-profile` | `asst-save-profile` | Validates & commits content/ai-assistant.json | **works** |
| `asst-profile` | button: 🔄 Reset to Default | `btn-reset-asst-profile` | `asst-reset-profile` | Resets assistant profile form to factory defaults | **works** |
| `asst-profile` | button: ❓ උපකාර සහ උපදෙස් | `-` | `help-toggle` | Toggles contextual trilingual help drawer | **works** |
| `asst-profile` | input: task-pages | `task-pages` | listener:`#task-pages` | File/checkbox input (task-pages) | **works** |
| `asst-profile` | input: task-news | `task-news` | listener:`#task-news` | File/checkbox input (task-news) | **works** |
| `asst-profile` | input: task-translate | `task-translate` | listener:`#task-translate` | File/checkbox input (task-translate) | **works** |
| `asst-profile` | input: task-audit | `task-audit` | listener:`#task-audit` | File/checkbox input (task-audit) | **works** |
| `asst-profile` | input: task-styling | `task-styling` | listener:`#task-styling` | File/checkbox input (task-styling) | **works** |
| `asst-profile` | select: ගෞරවනීය හා විද්‍යාත්මක (Formal Educational)අධ්‍යාප | `asst-input-tone` | listener:`#asst-input-tone` | Selection input (asst-input-tone) | **works** |
| `asst-profile` | button: + Add Prompt Template | `btn-add-saved-prompt` | `asst-add-prompt` | Opens Saved Instruction modal | **works** |
| `asst-profile` | button: ▶️ Test | `-` | `asst-use-prompt` | Triggers asst-use-prompt in asst-profile | **works** |
| `asst-profile` | button: ✏️ Edit | `-` | `asst-edit-prompt` | Triggers asst-edit-prompt in asst-profile | **works** |
| `asst-profile` | button: 🗑️ | `-` | `asst-del-prompt` | Triggers asst-del-prompt in asst-profile | **works** |
| `asst-profile` | button: ▶️ Test | `-` | `asst-use-prompt` | Triggers asst-use-prompt in asst-profile | **works** |
| `asst-profile` | button: ✏️ Edit | `-` | `asst-edit-prompt` | Triggers asst-edit-prompt in asst-profile | **works** |
| `asst-profile` | button: 🗑️ | `-` | `asst-del-prompt` | Triggers asst-del-prompt in asst-profile | **works** |
| `asst-profile` | button: ▶️ Test | `-` | `asst-use-prompt` | Triggers asst-use-prompt in asst-profile | **works** |
| `asst-profile` | button: ✏️ Edit | `-` | `asst-edit-prompt` | Triggers asst-edit-prompt in asst-profile | **works** |
| `asst-profile` | button: 🗑️ | `-` | `asst-del-prompt` | Triggers asst-del-prompt in asst-profile | **works** |
| `asst-profile` | button: ▶️ Test | `-` | `asst-use-prompt` | Triggers asst-use-prompt in asst-profile | **works** |
| `asst-profile` | button: ✏️ Edit | `-` | `asst-edit-prompt` | Triggers asst-edit-prompt in asst-profile | **works** |
| `asst-profile` | button: 🗑️ | `-` | `asst-del-prompt` | Triggers asst-del-prompt in asst-profile | **works** |
| `asst-profile` | button: ▶️ Test | `-` | `asst-use-prompt` | Triggers asst-use-prompt in asst-profile | **works** |
| `asst-profile` | button: ✏️ Edit | `-` | `asst-edit-prompt` | Triggers asst-edit-prompt in asst-profile | **works** |
| `asst-profile` | button: 🗑️ | `-` | `asst-del-prompt` | Triggers asst-del-prompt in asst-profile | **works** |
| `asst-profile` | button: Run Test (Dry Run) | `btn-asst-run-test` | `asst-run-test` | Simulates AI response in safe dry-run mode verifying locked safety rules | **works** |
| `global/header` | button: 🐛 Diagnostics & Self-Test | `diagnostics-floating-btn` | `open-diagnostics` | Opens Diagnostics & Automated Self-Test modal | **fixed** |
| `modal:advanced-mode-modal` | button: අවලංගු කරන්න | `adv-modal-cancel` | `adv-modal-cancel` | Cancels switch to Advanced Mode | **works** |
| `modal:advanced-mode-modal` | button: ඔව්, උසස් ප්‍රකාරය අගුළු හරින්න | `adv-modal-confirm` | `adv-modal-confirm` | Confirms Advanced Mode (verifies vault passphrase if set) | **works** |
| `modal:vault-modal` | button: ✕ | `-` | `vault-close` | Closes Passphrase Vault modal | **works** |
| `modal:vault-modal` | button: Cancel | `-` | `vault-close` | Closes Passphrase Vault modal | **works** |
| `modal:vault-modal` | button: 🔐 Create Vault | `vault-create-btn` | `vault-create` | Creates encrypted AES-GCM token vault | **works** |
| `modal:vault-modal` | button: Cancel | `-` | `vault-close` | Closes Passphrase Vault modal | **works** |
| `modal:vault-modal` | button: 🔓 Unlock Vault | `vault-unlock-btn` | `vault-unlock` | Decrypts token vault using user passphrase | **works** |
| `modal:vault-modal` | select: 5 minutes 15 minutes 30 minutes 60 minutes | `vault-autolock-mins` | listener:`#vault-autolock-mins` | Selection input (vault-autolock-mins) | **works** |
| `modal:vault-modal` | button: Save Timeout | `vault-autolock-save-btn` | `vault-autolock-save` | Saves idle auto-lock timeout minutes | **works** |
| `modal:vault-modal` | button: Remove Vault | `vault-remove-btn` | `vault-remove` | Removes vault after confirmation | **works** |
| `modal:vault-modal` | button: 🔒 Lock Now | `vault-lock-modal-btn` | `vault-lock` | Immediately locks Passphrase Vault and clears in-memory token | **works** |
| `modal:vault-modal` | button: Done | `-` | `vault-close` | Closes Passphrase Vault modal | **works** |
| `modal:generic-confirm-modal` | button: Cancel | `generic-confirm-cancel` | `generic-confirm-cancel` | Cancels generic confirmation dialog | **fixed** |
| `modal:generic-confirm-modal` | button: Confirm | `generic-confirm-ok` | `generic-confirm-ok` | Confirms generic dialog action | **fixed** |
| `modal:info-answer-modal` | button: අවලංගු කරන්න | `info-modal-cancel` | `info-modal-cancel` | Closes Information Needed answer modal | **works** |
| `modal:info-answer-modal` | button: 💾 තහවුරු කර සුරකින්න | `info-modal-save` | `info-modal-save` | Saves provided answer or consented photo to GitHub | **works** |
| `modal:asst-saved-prompt-modal` | button: අවලංගු කරන්න | `asst-prompt-modal-cancel` | `asst-prompt-cancel` | Closes Saved Instruction modal | **works** |
| `modal:asst-saved-prompt-modal` | button: සුරකින්න | `asst-prompt-modal-save` | `asst-prompt-save` | Saves prompt template in assistant profile | **works** |
| `modal:ai-diff-modal` | button: Cancel | `ai-diff-cancel-btn` | `ai-diff-cancel` | Closes AI Diff Review modal | **fixed** |
| `modal:ai-diff-modal` | button: ✅ Apply with Backup | `ai-diff-apply-btn` | `ai-diff-apply` | Creates backup-* branch and commits approved diff after typing APPLY | **fixed** |
| `modal:import-confirm-modal` | button: Cancel | `import-modal-cancel` | `import-modal-cancel` | Closes Import confirmation modal | **works** |
| `modal:import-confirm-modal` | button: 🚀 Confirm & Commit | `import-modal-submit` | `import-modal-submit` | Validates IMPORT and commits atomic Git Data API tree with backup branch | **works** |
| `modal:restore-confirm-modal` | button: Cancel | `restore-modal-cancel` | `restore-modal-cancel` | Closes Restore confirmation modal | **works** |
| `modal:restore-confirm-modal` | button: 🔄 Confirm & Restore | `restore-modal-submit` | `restore-modal-submit` | Validates RESTORE and commits forward restore commit | **works** |
| `modal:safety-confirm-modal` | button: අවලංගු කරන්න | `safety-modal-cancel` | `safety-modal-cancel` | Cancels safety confirmation dialog | **fixed** |
| `modal:safety-confirm-modal` | button: ඔව්, තහවුරු කර සුරකින්න | `safety-modal-confirm` | `safety-modal-confirm` | Confirms and executes save operation | **fixed** |
| `modal:glossary-modal` | button: ✕ | `glossary-modal-close` | `glossary-close` | Closes Admin Glossary modal | **works** |
| `modal:passphrase-modal` | button: අවලංගු කරන්න | `passphrase-cancel` | `passphrase-cancel` | Closes legacy passphrase modal | **works** |
| `modal:passphrase-modal` | button: සුරකින්න | `passphrase-save` | `passphrase-save` | Creates vault with entered passphrase | **works** |
| `modal:ai-key-modal` | button: අවලංගු කරන්න | `ai-key-cancel` | `ai-key-cancel` | Closes Gemini API key modal | **works** |
| `modal:ai-key-modal` | button: සුරකින්න | `ai-key-save` | `ai-key-save` | Stores Gemini API key in browser localStorage only | **works** |
| `modal:asst-config-modal` | select: සිංහල (Sinhala)Englishதமிழ் (Tamil) | `asst-lang-select` | listener:`#asst-lang-select` | Selection input (asst-lang-select) | **works** |
| `modal:asst-config-modal` | select: Formal SchoolFriendlyAcademic | `asst-tone-select` | listener:`#asst-tone-select` | Selection input (asst-tone-select) | **works** |
| `modal:asst-config-modal` | button: අවලංගු කරන්න | `asst-config-cancel` | `asst-config-cancel` | Closes assistant config modal | **works** |
| `modal:asst-config-modal` | button: සුරකින්න | `asst-config-save` | `asst-config-save` | Saves content/assistant-config.json | **works** |
| `modal:diagnostics-modal` | button: ✕ Close | `diag-modal-close` | `close-diagnostics` | Closes Diagnostics modal | **fixed** |
| `modal:diagnostics-modal` | button: ▶️ Run Automated Self-Test | `btn-run-selftest` | `run-selftest` | Runs automated dry-run audit across all 21 tabs, DOM, schemas, and security rules | **fixed** |
| `modal:diagnostics-modal` | button: 📋 Copy Report | `btn-copy-diag-report` | `copy-diag-report` | Copies redacted diagnostics & self-test report to clipboard | **fixed** |
| `modal:diagnostics-modal` | button: 🧹 Clear | `btn-clear-diag-log` | `clear-diag-log` | Clears recorded diagnostics errors and dismisses banner | **fixed** |

## Dynamic Item Buttons (Generated via `core.el`)

| Module | Dynamic Action (`data-action`) | Handler | Purpose | Status |
| :--- | :--- | :--- | :--- | :---: |
| `dashboard.js` | `dash-item-jump` | `AdminTabs.dashboard` | Jumps to checklist item target tab or modal | **works** |
| `news.js` | `news-del` | `AdminTabs.news` | Deletes news item draft after `confirmDialog` | **fixed** |
| `notices.js` | `notices-del` | `AdminTabs.notices` | Deletes notice draft after `confirmDialog` | **fixed** |
| `events.js` | `events-del` | `AdminTabs.events` | Deletes event draft after `confirmDialog` | **fixed** |
| `gallery.js` | `gallery-del` | `AdminTabs.gallery` | Deletes gallery photo after `confirmDialog` | **fixed** |
| `downloads.js` | `pdf-del` | `AdminTabs.downloads` | Removes PDF download entry after safety confirmation | **fixed** |
| `custom-pages.js` | `cpages-edit-page`, `cpages-preview-page`, `cpages-toggle-page`, `cpages-delete-page`, `cpages-block-*`, `cpages-gallery-*`, `cpages-card-*`, `cpages-table-*`, `cpages-link-*` | `AdminTabs['custom-pages']` | Block page creation, block ordering, inline tables/cards/links editing | **fixed** |
| `menu.js` | `menu-top-move`, `menu-child-move`, `menu-top-toggle`, `menu-child-toggle`, `menu-top-del`, `menu-child-del`, `menu-item-edit`, `menu-group-edit`, `menu-child-add` | `AdminTabs.menu` | Reorders, toggles visibility, edits, and deletes menu links/groups | **fixed** |
| `applications.js` | `apps-sort` | `AdminTabs.applications` | Sorts read-only applications CSV table column | **fixed** |
| `knowledge.js` | `know-edit-sec`, `know-try-run` | `AdminTabs.knowledge` | Edits knowledge section in stepper or runs sample prompt preview | **fixed** |
| `info-needs.js` | `info-provide-open` | `AdminTabs['info-needs']` | Opens answer/upload modal for missing school item | **fixed** |
| `asst-profile.js` | `asst-use-prompt`, `asst-edit-prompt`, `asst-del-prompt` | `AdminTabs['asst-profile']` | Tests, edits, or deletes saved prompt template | **fixed** |
| `code.js` | `code-open-file` | `AdminTabs.code` | Loads selected file into code editor | **fixed** |
| `import.js` | `backup-restore-open` | `AdminTabs.import` | Opens RESTORE confirmation modal for `backup-*` branch | **fixed** |
| `history.js` | `history-restore` | `AdminTabs.history` | Restores historical file commit after `confirmDialog` | **fixed** |
| `activity.js` | `act-undo` | `AdminTabs.activity` | Creates backup branch and commits safe forward Undo | **fixed** |
