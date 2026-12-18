class UserDashboardPage {
  visit() {
    cy.visit('/#/userDashboard');
    return this.getWelcomeHeading().should('be.visible');
  }

  getWelcomeHeading() {
    return cy.get('[data-cy="dashboard-welcome"]', { timeout: 10000 });
  }

  getApplicationsTable() {
    return cy.get('[data-cy="dashboard-applications-table"]');
  }

  getEditApplicationButtons() {
    return cy.get('[data-cy="dashboard-edit-app-btn"]');
  }

  getViewApplicationButtons() {
    return cy.get('[data-cy="dashboard-view-app-btn"]');
  }

  getAffiliateNoItem() {
    return cy.get('[data-cy="dashboard-affiliate-no"]');
  }

  getStandingBadge() {
    return cy.get('[data-cy="dashboard-standing-badge"]');
  }

  getDeclinedAlert() {
    return cy.get('[data-cy="dashboard-declined-alert"]');
  }

  clickViewAllReleases() {
    cy.get('[data-cy="dashboard-view-all-releases-link"]').click();
  }
}

export default UserDashboardPage;

