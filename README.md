# Sanchit Sanas – Personal Portfolio

Plain HTML, CSS and JavaScript. No framework and nothing to install.

## Open it
Unzip and double-click `index.html`.

## Update your content
- Easy way: open `admin.html`, edit, **Preview draft**, **Download content.js**, replace `content/content.js`.
- Direct way: edit `content/content.js`.

The website, resume PDF and SANCHIT AI all read that one file. If you have Node.js, run
`node build.js` afterwards so search engines also see the new text in `index.html`.

## To fill in
| Item | Where in the editor |
|---|---|
| Profile photo | Profile > Photo |
| Email, phone | Contact |
| Contact form delivery | Contact > Form Endpoint |
| GitHub, LinkedIn | Socials |
| College name | Education > Institution |
| Certificates, experience | Certificates, Experience |
| Real ER diagrams, project links | Projects |
| Your website address (SEO) | Site > Url |

When you are done, untick **Site > Show Placeholders** to hide any remaining empty boxes.

## Contact form
Until configured, the form cannot deliver messages and tells the visitor so.
Create a form at a service such as Formspree, paste its `https://` endpoint into
**Form Endpoint**, and send yourself a test message. With only an email set, the form
opens the visitor's email app instead.

## Publish
Upload the folder to Netlify, Vercel, GitHub Pages or any static host.
`admin.html` only edits drafts in the visitor's own browser and cannot change your live
site. You can leave it off the server if you prefer.
Anything in `content.js` is public, including a phone number.

## SANCHIT AI
By default it is a built-in assistant that matches questions to your profile. It needs no
key, costs nothing and cannot make up facts, but it only understands common phrasings.
For free-form AI answers, see the instructions at the top of `api/chat.js`
(needs an Anthropic API key, which is paid by usage).

## Files
    content/content.js     your information
    src/template.html      page shell
    assets/js/render.js    page sections
    assets/js/main.js      interactions
    assets/js/assistant.js SANCHIT AI
    assets/js/resume.js    PDF resume
    assets/js/admin.js     content manager
    assets/css/            styles
    api/chat.js            optional AI server
    build.js               pre-renders index.html
