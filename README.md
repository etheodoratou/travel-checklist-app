# Travel checklist: app

A small packing checklist website. The list is saved in your browser, so there is no login or database.
The AWS resources it runs on are defined in [travel-checklist-infra](https://github.com/etheodoratou/travel-checklist-infra).

## Run it locally

```
npm install
npm run dev
```

Run the tests with `npm test`.

## How a change goes live

1. Create a branch, make the change and open a pull request.
2. GitHub Actions runs the tests and builds the site.
3. Merge the pull request.
4. The pipeline tests and builds again, uploads the site to S3, clears the CloudFront cache and checks that the new version is live.

The deploy job uses the `github-app-deploy` AWS role with temporary credentials. No AWS keys are stored in GitHub.

To roll back, revert the pull request on GitHub and merge the revert.
