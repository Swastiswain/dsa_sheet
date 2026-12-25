# DSA Practice Tracker

A small static website for tracking 73 LeetCode problems across Hashing, Arrays, Strings, Linked Lists, Stacks, Queues and Graphs.

No build step and no server code: plain HTML, CSS and JavaScript.

## Folder structure

```
dsa-tracker/
├── index.html          page layout
├── css/styles.css      styling (light and dark mode)
├── js/app.js           tracking logic
├── data/problems.js    the problem list (edit this to add problems)
└── README.md
```

## Run it locally

Double-click `index.html`. It opens in your browser and works straight away.

## Deploy (pick one, all free)

### Netlify (easiest, no account setup with Git)
1. Go to https://app.netlify.com/drop
2. Drag the whole `dsa-tracker` folder onto the page.
3. You get a live link in a few seconds.

### GitHub Pages
1. Create a new repository on GitHub, e.g. `dsa-tracker`.
2. Upload all the files in this folder (keep the folder structure).
3. Go to Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.
4. Your site will be at `https://<your-username>.github.io/dsa-tracker/` after a minute or two.

### Vercel
1. Push the folder to a GitHub repository.
2. On https://vercel.com, choose "Add New Project", import the repo, keep the defaults and deploy.

## How tracking works

- Set each problem's **Status**: Not started, In progress, Solved or Revise.
- Picking **Solved** fills in today's date automatically (you can change it).
- Write your approach or mistakes in **Notes**. Everything saves as you type.
- Click a topic card to filter by that topic; click it again to clear.

### Where progress is stored

Progress is saved in your browser (localStorage), per device and per browser.

- **Export backup** downloads a `.json` file of your progress.
- **Import backup** restores it, e.g. on another laptop or after clearing browser data.
- **Download CSV** gives a spreadsheet version you can open in Excel.

Export a backup every week or so.

## Adding problems

Open `data/problems.js` and add a line in this format:

```js
["Trees", 104, "Maximum Depth of Binary Tree", "Easy", "maximum-depth-of-binary-tree"],
```

The last value is the part of the LeetCode URL after `/problems/`. A new topic name creates a new topic card automatically.
