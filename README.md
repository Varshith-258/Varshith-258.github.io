# Sai Varshith Sabbella — Portfolio

An animated, dark, responsive professional portfolio built with semantic HTML, CSS and JavaScript. The site includes ten curated projects, a live public GitHub repository explorer, experience, education, expanded technical skills, certifications and professional contact links. Motion respects the browser’s reduced-motion preference.

## Deploy with GitHub Pages

1. Sign in to GitHub as `Varshith-258`.
2. Create a **public** repository named `Varshith-258.github.io` (or use the existing repository with that name, backing up its contents first).
3. Extract the delivered ZIP. Upload the files directly to the repository root, not inside a nested ZIP or folder. The root must contain `index.html`, `styles.css`, `script.js`, `favicon.svg`, `Sai_Varshith_Resume_Public.pdf`, `README.md`, and optionally `.nojekyll`.
4. Commit the files to the `main` branch.
5. Under repository Settings > Pages, select **Deploy from a branch**, choose **main** and **/(root)**, then Save.
6. When GitHub reports a successful deployment, open https://varshith-258.github.io/.
7. Add that URL to your GitHub profile, LinkedIn and résumé.

## Run locally

Open `index.html` in a browser, or run `python -m http.server 8000` in the extracted folder and open http://localhost:8000.

## Update personal details

- `index.html`: profile, projects, experience, skills and links.
- `styles.css`: layout, colors and responsive design.
- `script.js`: project filters, mobile menu, active navigation, scroll reveal effects, reading progress and public GitHub repository retrieval.
- `Sai_Varshith_Resume_Public.pdf`: the supplied résumé, with the phone number restored as requested. Review its contents before publishing, including the contact email and experience claims.

The direct repository links for Linear-PBFT and Multi-Paxos come from the provided résumé. Other projects have technical descriptions, not invented repository links. You can add repository URLs when ready. No package installation or build process is required.

## Optional custom domain

The free GitHub Pages URL is based on your username. To use a name-only domain such as saivarshithsabbella.com, first register and verify ownership of that domain, then add it under Settings > Pages > Custom domain and configure DNS as directed by GitHub. Do not publish a CNAME file until you own the domain.

The automatically populated public repository section uses GitHub’s public API, with no credentials or private repositories. If GitHub rate-limits or is unavailable, the curated project cards, last verified public repository snapshot, and profile link continue to work.
