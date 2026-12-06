# Share Sunday Letter on GitHub

## Publish the repository from Windows

1. Download the repository ZIP supplied with the app. Right-click it and choose **Extract All**.
2. Open the extracted **sunday-letter** folder. It contains **README.md**, **web**, **src**, and a hidden Git folder. Double-click **web/index.html** to try the app.
3. Install [GitHub Desktop](https://desktop.github.com/) and sign in to your GitHub account.
4. Choose **File → Add local repository**, select the **sunday-letter** folder, and click **Add repository**. You can also drag the folder onto GitHub Desktop.
5. Click **Publish repository**. Use **sunday-letter** as the name. Keep it private for invited collaborators, or clear **Keep this code private** if you want anyone to see your portfolio project. Click **Publish repository**.
6. Choose **View on GitHub**. Copy that page’s address to share the source code.

The prepared ZIP includes the local commit history. If you later download a source-only ZIP from GitHub itself, use GitHub Desktop’s **Clone repository** option to get a working Git checkout.

## Give visitors a clickable demo

1. Open the repo on GitHub. Go to **Settings → Pages** and select **GitHub Actions** as the publishing source. GitHub Free supports Pages on public repos.
2. Open **Actions → Publish browser demo → Run workflow**. Choose the **main** branch.
3. When the job turns green, open its deployment link. Add that URL to the repository’s **About → Website** field. Visitors can open the sample magazine, make local drafts and try the copy-and-paste AI workflow.
4. Run the workflow again after publishing changes you want to show in the demo.

The Pages site is a static browser app. Each visitor has their own browser storage. Private invitations, shared reading links, device sync and direct model generation use a separately hosted family server. See [the setup guide](SETUP.md).

Official instructions: [Add a local repository](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-a-repository-from-your-local-computer-to-github-desktop) · [Configure a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
