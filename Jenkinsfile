// Jenkinsfile.windows
// Declarative Jenkins pipeline for Windows build agents


/*
Pipeline Stages:
1. Checkout: Checks out the source code from the repository.
2. Install Dependencies: Installs project dependencies using npm ci.
3. Install Playwright Browsers & Dependencies: Installs the WebKit browser and its system dependencies.
4. Verify Test Configuration: Fails fast if a required build parameter is empty. Parameters reach the tests as environment variables; no .env file is written.
5. Run Playwright Tests: Executes the selected Playwright test suite in the selected mode (headless or headed). 'all' runs test:e2e, which covers every test.
6. Post Actions: Archives Playwright HTML and Allure results, publishes both reports, and cleans up allure-results on success.
7. Email Notification: Sends an email notification with the build status and links to the reports.(Note: Currently, the email notification is not configured, infuture it will be implemented to send emails to the specified recipients.)
8. Parameters: Allows users to select the test suite and mode (headless or headed). Tests run on WebKit, the only project defined in playwright.config.ts.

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
      choices: ['all', 'test:e2e', 'test:api', 'test:ui'],
      description: 'Select the test suite to run'
    )
    string(
      name: 'WEB_APP_URL',
      defaultValue: 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login',
      description: 'OrangeHRM login URL'
    )
    string(
      name: 'ADMIN_USERNAME',
      defaultValue: 'Admin',
      description: 'OrangeHRM username'
    )
    password(
      name: 'ADMIN_PASSWORD',
      defaultValue: 'admin123',
      description: 'OrangeHRM password'
    )
    string(
      name: 'FAKESTORE_USERNAME',
      defaultValue: 'mor_2314',
      description: 'FakeStore username for mock login tests'
    )
    password(
      name: 'FAKESTORE_PASSWORD',
      defaultValue: '83r5^_',
      description: 'FakeStore password for mock login tests'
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
    FAKESTORE_USE_MOCK = 'true'
    FAKESTORE_BASE_URL = 'https://fakestoreapi.com'
    APP_ENV = 'qa'
    // Copy the build parameters into environment variables explicitly. Jenkins
    // only exports parameters as environment variables once the job knows them,
    // so on the first build of a new job they are missing, while params already
    // holds the defaults. Playwright reads these from process.env.
    WEB_APP_URL = "${params.WEB_APP_URL}"
    ADMIN_USERNAME = "${params.ADMIN_USERNAME}"
    ADMIN_PASSWORD = "${params.ADMIN_PASSWORD}"
    FAKESTORE_USERNAME = "${params.FAKESTORE_USERNAME}"
    FAKESTORE_PASSWORD = "${params.FAKESTORE_PASSWORD}"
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
        powershell 'npx playwright install --with-deps webkit'
      }
    }

    // The environment block above copies the build parameters into environment
    // variables, and Playwright reads process.env directly, so no .env file is
    // written. (An earlier version wrote "${params.X}" inside a PowerShell
    // script; PowerShell reads that as a variable literally named "params.X",
    // so every value in .env was empty and all UI tests failed.)
    // This stage fails fast, naming any empty variable, without printing values.
    stage('🔐 Verify Test Configuration') {
      steps {
        powershell '''
          $required = @('WEB_APP_URL', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'FAKESTORE_USERNAME', 'FAKESTORE_PASSWORD')
          $missing = $required | Where-Object { [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($_)) }
          if ($missing) {
            throw "Missing build parameters: $($missing -join ', ')"
          }
          if ($env:WEB_APP_URL -notlike '*/auth/login') {
            throw 'WEB_APP_URL must be the OrangeHRM login URL ending in /auth/login'
          }
          # A .env left by an older build must not supply values; dotenv never
          # overrides variables that are already set, but remove it to be safe.
          if (Test-Path .env) { Remove-Item -Force .env }
          Write-Output "Configuration OK: $($required -join ', ') are set."
        '''
      }
    }
    
    stage('▶️ Run Playwright Tests') {
      steps {
        script {
          // 'all' runs test:e2e once: every test is tagged @e2e. Running test:ui,
          // test:api and test:e2e in turn executed every test twice, and a failure
          // in the first script stopped the others from running at all.
          def suites = params.TEST_SUITE == 'all'
            ? ['test:e2e']
            : [params.TEST_SUITE]

          suites.each { suite ->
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
      powershell '''
        if (Test-Path .env) { Remove-Item -Force .env }
        if (Test-Path .auth) { Remove-Item -Recurse -Force .auth }
      '''
    }
    success {
      script {
        powershell 'Remove-Item -Recurse -Force allure-results'
      }
    }
  }
}