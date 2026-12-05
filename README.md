# Portfolio and write-ups

Files:
- index.html   the public site (About and Blog)
- admin.html   your private editor (open it yourself, visitors never see a link to it)
- common.js, style.css   shared code and design
- data.json    all your content (profile, certificates, skills, links, write-ups)

## Put it online with GitHub Pages
1. Create a new repository on GitHub and upload these files to the main branch.
2. In the repository go to Settings, then Pages, choose "Deploy from a branch", branch main, folder / (root), and save.
3. After a minute GitHub shows your site address.

## Use the admin
1. Create an access token: GitHub, Settings, Developer settings, Personal access tokens, Fine-grained tokens.
   Give it access to this one repository only, with Contents set to Read and write.
2. Open yourname.github.io/repo-name/admin.html
3. Fill in your GitHub username, repository name, branch (main) and the token. They stay in your browser only.
4. Edit anything, then press Save and publish. The change is saved into data.json and appears on the public site in about a minute.

Keep the token private. Anyone who knows admin.html can open it, but they cannot save anything without the token.
