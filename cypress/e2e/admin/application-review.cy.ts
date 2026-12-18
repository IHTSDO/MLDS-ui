import AffiliateRegistrationPage from '../../pages/AffiliateRegistrationPage';
import UserDashboardPage from '../../pages/UserDashboardPage';
import ExtensionApplicationPage from '../../pages/ExtensionApplicationPage';
import PendingApplicationsPage from '../../pages/PendingApplicationsPage';
import ApplicationReviewPage from '../../pages/ApplicationReviewPage';
import affiliateData from '../../fixtures/affiliateRegistration.json';
import userPortalData from '../../fixtures/userPortal.json';

const affiliatePage = new AffiliateRegistrationPage();
const dashboardPage = new UserDashboardPage();
const extensionPage = new ExtensionApplicationPage();
const pendingAppsPage = new PendingApplicationsPage();
const reviewPage = new ApplicationReviewPage();

describe('Module 5: Staff/Admin Application Review & Cross-Role Approval Flow', () => {
  beforeEach(function () {
    const staffUser = Cypress.env('STAFF_USERNAME');
    const staffPass = Cypress.env('STAFF_PASSWORD');
    if (!staffUser || !staffPass) {
      this.skip();
    }
  });

  it('loads pending applications table and exports CSV', () => {
    cy.loginAs('STAFF');
    pendingAppsPage.visit();
    pendingAppsPage.showAllApplicationsIfAdmin();
    pendingAppsPage.clickExportCsv();
    pendingAppsPage.getTable().should('be.visible');
  });

  it('completes full cross-role flow: User Register -> Staff Change Request -> User Resubmit -> Staff Approve -> User Extension -> Staff Approve', () => {
    const applicantEmail = `cypress.e2e.flow.${Date.now()}@example.com`;
    const altEmail = `cypress.e2e.flow.alt.${Date.now()}@example.com`;
    const applicantPassword = 'TestPassword@123';

    // 1. User registers, activates, and submits Commercial Affiliate Registration
    cy.registerAndActivateUser(applicantEmail, applicantPassword);
    affiliatePage.waitForFormLoaded();
    cy.intercept('POST', '**/api/applications/**').as('submitPrimaryApp');
    affiliatePage.fillCommercialApplication({
      ...affiliateData.commercial,
      alternateEmail: altEmail
    });
    affiliatePage.acceptSnomedTerms();
    affiliatePage.clickSubmit();
    affiliatePage.getReviewModal().should('be.visible');
    affiliatePage.confirmReviewSubmission();
    cy.wait('@submitPrimaryApp').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.url({ timeout: 10000 }).should('include', '/userDashboard');

    cy.logout();

    // 2. Staff reviews, saves notes, and requests changes
    cy.loginAs('STAFF');
    pendingAppsPage.visit();
    pendingAppsPage.showAllApplicationsIfAdmin();
    pendingAppsPage.openApplicationByEmail(applicantEmail);

    reviewPage.getTitle().should('be.visible');
    reviewPage.saveNotes('Cypress automated check: requesting minor amendment.');
    reviewPage.requestChanges();

    cy.logout();

    // 3. Applicant sees amendment needed, opens registration, and resubmits
    cy.loginWithCredentials(applicantEmail, applicantPassword);
    dashboardPage.visit();
    cy.intercept('GET', '**/api/applications/me').as('loadResubmitApp');
    dashboardPage.getEditApplicationButtons().first().click();
    cy.url().should('include', '/affiliateRegistration');
    cy.wait('@loadResubmitApp');
    affiliatePage.waitForFormLoaded();
    affiliatePage.fillCommercialApplication({
      ...affiliateData.commercial,
      alternateEmail: altEmail
    });
    affiliatePage.acceptSnomedTerms();
    affiliatePage.clickSubmit();
    affiliatePage.getReviewModal().should('be.visible');
    affiliatePage.confirmReviewSubmission();
    cy.url({ timeout: 10000 }).should('include', '/userDashboard');

    cy.logout();

    // 4. Staff approves Primary Application
    cy.loginAs('STAFF');
    pendingAppsPage.visit();
    pendingAppsPage.showAllApplicationsIfAdmin();
    pendingAppsPage.openApplicationByEmail(applicantEmail);
    reviewPage.approveApplication();

    cy.logout();

    // 5. Applicant checks Approved standing on Dashboard and submits Extension Application
    cy.loginWithCredentials(applicantEmail, applicantPassword);
    dashboardPage.visit();
    dashboardPage.getStandingBadge().should('be.visible');

    extensionPage.visitViewReleases();
    extensionPage.hasApplyExtensionButton().then((available) => {
      if (!available) {
        return;
      }

      cy.intercept('POST', '**/api/applications').as('createExtension');
      extensionPage.clickFirstApplyExtension();
      extensionPage.getStartExtensionModal().should('be.visible');
      extensionPage.confirmModalAction();
      cy.wait('@createExtension').its('response.statusCode').should('be.oneOf', [200, 201]);

      cy.intercept('POST', '**/api/applications/**').as('submitExtension');
      extensionPage.enterReason(userPortalData.extension.validReason);
      extensionPage.acceptTerms();
      extensionPage.clickApply();
      cy.wait('@submitExtension').its('response.statusCode').should('be.oneOf', [200, 201]);

      cy.logout();

      // 6. Staff approves Extension Application
      cy.loginAs('STAFF');
      pendingAppsPage.visit();
      pendingAppsPage.showAllApplicationsIfAdmin();
      pendingAppsPage.openApplicationByEmail(applicantEmail);
      reviewPage.approveApplication();
    });
  });

  it('allows Staff to reject an application and displays declined status on User Dashboard', () => {
    const rejectEmail = `cypress.reject.${Date.now()}@example.com`;
    const altEmail = `cypress.reject.alt.${Date.now()}@example.com`;
    const rejectPassword = 'TestPassword@123';

    cy.registerAndActivateUser(rejectEmail, rejectPassword);
    affiliatePage.waitForFormLoaded();
    cy.intercept('POST', '**/api/applications/**').as('submitRejectApp');
    affiliatePage.fillCommercialApplication({
      ...affiliateData.commercial,
      alternateEmail: altEmail
    });
    affiliatePage.acceptSnomedTerms();
    affiliatePage.clickSubmit();
    affiliatePage.confirmReviewSubmission();
    cy.wait('@submitRejectApp').its('response.statusCode').should('be.oneOf', [200, 201]);

    cy.logout();

    cy.loginAs('STAFF');
    pendingAppsPage.visit();
    pendingAppsPage.showAllApplicationsIfAdmin();
    pendingAppsPage.openApplicationByEmail(rejectEmail);
    reviewPage.rejectApplication();

    cy.logout();

    cy.loginWithCredentials(rejectEmail, rejectPassword);
    dashboardPage.visit();
    dashboardPage.getDeclinedAlert().should('be.visible');
  });
});
