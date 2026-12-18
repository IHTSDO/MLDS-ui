import UserDashboardPage from '../../pages/UserDashboardPage';

const dashboardPage = new UserDashboardPage();

describe('Module 2: User Dashboard', () => {
  const uniqueEmail = `cypress.dash.${Date.now()}@example.com`;
  const password = 'TestPassword@123';

  it('displays welcome, applications table, and affiliate details for a registered user', () => {
    cy.registerAndActivateUser(uniqueEmail, password);

    dashboardPage.visit();
    dashboardPage.getApplicationsTable().should('be.visible');
    dashboardPage.getAffiliateNoItem().should('be.visible');
    dashboardPage.getEditApplicationButtons().should('have.length.greaterThan', 0);

    dashboardPage.clickViewAllReleases();
    cy.url().should('include', '/viewReleases');
  });

  it('displays standing badge and approved details for an existing Affiliate account', function () {
    const username = Cypress.env('AFFILIATE_USERNAME');
    const affPassword = Cypress.env('AFFILIATE_PASSWORD');

    if (!username || !affPassword) {
      this.skip();
    }

    cy.loginAs('AFFILIATE');
    dashboardPage.visit();
    dashboardPage.getStandingBadge().should('be.visible');
    dashboardPage.getApplicationsTable().should('be.visible');
  });
});

