// Jenkinsfile.windows
// Declarative Jenkins pipeline for Windows build agents


/*
Pipeline Stages:
1. Checkout: Checks out the source code from the repository.
2. Install Dependencies: Installs project dependencies using npm ci.
3. Install Playwright Browsers & Dependencies: Installs Playwright browsers and copies the .env.example file to .env if it doesn't exist.
4. Run Playwright Tests: Executes the selected Playwright test suite with the specified browser and mode (headless or headed).
5. Post Actions: Archives Playwright HTML and Allure results, publishes both reports, and cleans up allure-results on success.
6. Email Notification: Sends an email notification with the build status and links to the reports.(Note: Currently, the email notification is not configured, infuture it will be implemented to send emails to the specified recipients.)
7. Parameters: Allows users to select the test suite and mode (headless or headed). Tests run on WebKit, the only project defined in playwright.config.ts.

*/

pipeline {
  agent any
  tools {
    git 'Default'
  }
  options { timestamps() }
  parameters {
    choice(
      name: 'TEST_SUITE',
      choices: ['test:e2e', 'test:api', 'test:ui'],
      description: 'Select the test suite to run'
    )
    // No BROWSER parameter: playwright.config.ts defines only the 'webkit'
    // project and every npm script pins --project=webkit. Passing any other
    // project name makes Playwright exit with "Project(s) ... not found".
    // Add browser projects to playwright.config.ts before reintroducing it.
    choice(
      name: 'MODE',
      choices: ['headless', 'headed'],
      description: 'Run tests in headless or headed mode'
    )
  }
  environment {
    NODE_ENV = 'test'
    CI = '1'
  }
  stages {
    stage('🔄 Checkout') {
      steps {
        checkout scm
      }
    }
    stage('📦 Install Dependencies') {
      steps {
         powershell 'npm ci'
      }
    }
    stage('🤖 Install Playwright Browsers & Dependencies') {
      steps {
        powershell 'npx playwright install'
        powershell '''
          $envLines = @(
            "APP_ENV=$($env:APP_ENV)",
            "WEB_APP_URL=$($env:WEB_APP_URL)",
            "ADMIN_USERNAME=$($env:ADMIN_USERNAME)",
            "ADMIN_PASSWORD=$($env:ADMIN_PASSWORD)",
            "FAKESTORE_BASE_URL=$($env:FAKESTORE_BASE_URL)",
            "FAKESTORE_USERNAME=$($env:FAKESTORE_USERNAME)",
            "FAKESTORE_PASSWORD=$($env:FAKESTORE_PASSWORD)"
          )
          Set-Content -Path .env -Value $envLines
        '''
      }
    }
    
    stage('▶️ Run Playwright Tests') {
      steps {
        script {
          def suite = params.TEST_SUITE
          def testArgs = []
          // The npm scripts already select the webkit project; only add the mode flag.
          // API tests have no browser, so headed mode does not apply to them.
          if (suite != 'test:api' && params.MODE == 'headed') {
            testArgs << '--headed'
          }
          def command = "npm run ${suite}"
          if (testArgs) {
            command += " -- ${testArgs.join(' ')}"
          }
          powershell command
        }
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: 'playwright-report/**,allure-results/**', allowEmptyArchive: true
      allure includeProperties: false, results: [[path: 'allure-results']]
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'playwright-report',
        reportFiles: 'index.html',
        reportName: 'Playwright HTML Report'
      ])
      }
    success {
      script {
        powershell 'Remove-Item -Recurse -Force allure-results'
      }
    }
  }
}