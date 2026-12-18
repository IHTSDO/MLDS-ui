import ExtensionApplicationPage from '../../pages/ExtensionApplicationPage';
import userPortalData from '../../fixtures/userPortal.json';

const extensionPage = new ExtensionApplicationPage();

describe('Module 2: Extension Application', () => {
  it('starts an extension application, validates fields, and cancels draft cleanly', function () {
    const username = Cypress.env('AFFILIATE_USERNAME');
    const affPassword = Cypress.env('AFFILIATE_PASSWORD');

    if (!username || !affPassword) {
      this.skip();
    }

    cy.loginAs('AFFILIATE');
    extensionPage.visitViewReleases();

    extensionPage.hasApplyExtensionButton().then((available) => {
      if (!available) {
        this.skip();
      }
    });

    cy.intercept('POST', '**/api/applications').as('createExtension');
    extensionPage.clickFirstApplyExtension();
    extensionPage.getStartExtensionModal().should('be.visible');
    extensionPage.confirmModalAction();

    cy.wait('@createExtension').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.url({ timeout: 10000 }).should('include', '/extensionApplication/');

    extensionPage.getReasonInput().should('be.visible');
    extensionPage.enterReason(userPortalData.extension.shortReason);
    extensionPage.clickApply();
    extensionPage.getReasonError().should('be.visible');
    extensionPage.getTermsError().should('be.visible');

    extensionPage.enterReason(userPortalData.extension.validReason);
    extensionPage.acceptTerms();

    cy.intercept('DELETE', '**/api/applications/*').as('deleteExtension');
    extensionPage.clickCancelApplication();
    extensionPage.confirmModalAction();
    cy.wait('@deleteExtension').its('response.statusCode').should('be.oneOf', [200, 204]);
    cy.url({ timeout: 10000 }).should('include', '/userDashboard');
  });
});
